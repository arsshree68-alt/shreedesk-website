/**
 * ShreeDesk Studio — High-Quality Video & Batch ZIP Export Engine
 * 1. Primary Video Export: WebCodecs VideoEncoder (H.264) + vendored local mp4-muxer.mjs
 *    with AudioEncoder (AAC) trimmed original audio muxing, explicit frame.close() in try/finally.
 * 2. Automatic Fallback: HTMLVideoElement + Canvas.captureStream() + MediaRecorder (MP4 else WebM).
 * 3. Zero-dependency IEEE 802.3 CRC32 STORE-mode ZIP builder for batch image export.
 */

// Lazy load local vendored mp4-muxer (strict 'self' CSP safe)
let mp4MuxerMod = null;
async function loadMuxer() {
  if (!mp4MuxerMod) mp4MuxerMod = await import('../vendor/mp4-muxer.mjs');
  return mp4MuxerMod;
}

function chooseH264Codec(w, h) {
  const px = w * h;
  if (px > 1920 * 1080) return 'avc1.640033'; // High 5.1
  if (px > 1280 * 720) return 'avc1.640028';  // High 4.0
  return 'avc1.42001f';                        // Baseline 3.1 (broadest mobile/desktop support)
}

export async function canUseWebCodecsH264(width, height, bitrate = 8_000_000) {
  if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') return false;
  try {
    const codec = chooseH264Codec(width, height);
    const res = await VideoEncoder.isConfigSupported({
      codec,
      width: Math.max(2, width - (width % 2)),
      height: Math.max(2, height - (height % 2)),
      bitrate,
      framerate: 30,
    });
    return Boolean(res && res.supported);
  } catch {
    return false;
  }
}

async function decodeAndMuxAudio(sourceFile, trimStart, trimEnd, muxer, AudioEncoderCls, AudioDataCls, onCancel) {
  if (!sourceFile || typeof AudioEncoderCls === 'undefined' || typeof AudioDataCls === 'undefined') return false;
  let audioCtx;
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const buf = await sourceFile.arrayBuffer();
    const decoded = await audioCtx.decodeAudioData(buf);
    const sr = decoded.sampleRate;
    const ch = Math.min(2, decoded.numberOfChannels);
    const s0 = Math.max(0, Math.floor(trimStart * sr));
    const s1 = Math.min(decoded.length, Math.floor(trimEnd * sr));
    const total = s1 - s0;
    if (total <= 0) return false;

    const cfg = await AudioEncoderCls.isConfigSupported({
      codec: 'mp4a.40.2',
      numberOfChannels: ch,
      sampleRate: sr,
      bitrate: 128_000,
    });
    if (!cfg.supported) return false;

    const enc = new AudioEncoderCls({
      output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
      error: (e) => console.warn('AudioEncoder warning:', e),
    });
    enc.configure({ codec: 'mp4a.40.2', numberOfChannels: ch, sampleRate: sr, bitrate: 128_000 });

    const block = 1024 * 4;
    for (let pos = 0; pos < total; pos += block) {
      if (onCancel && onCancel()) break;
      const n = Math.min(block, total - pos);
      const planar = new Float32Array(n * ch);
      for (let c = 0; c < ch; c++) {
        const srcCh = decoded.getChannelData(c);
        planar.set(srcCh.subarray(s0 + pos, s0 + pos + n), c * n);
      }
      const ad = new AudioDataCls({
        format: 'f32-planar',
        sampleRate: sr,
        numberOfFrames: n,
        numberOfChannels: ch,
        timestamp: Math.round((pos / sr) * 1_000_000),
        data: planar,
      });
      try {
        enc.encode(ad);
      } finally {
        ad.close();
      }
    }
    await enc.flush();
    enc.close();
    return true;
  } catch {
    return false;
  } finally {
    if (audioCtx) audioCtx.close().catch(() => {});
  }
}

/**
 * Exports video using WebCodecs + mp4-muxer (H.264 MP4) with safe MediaRecorder fallback.
 */
export async function exportVideo({
  width,
  height,
  fps = 30,
  bitrate = 8_000_000,
  trimStart = 0,
  trimEnd,
  keepAudio = true,
  sourceFile = null,
  videoEl = null,
  isDemo = false,
  renderFrameAt,
  onProgress,
  isCancelled,
}) {
  const evenW = Math.max(2, width - (width % 2));
  const evenH = Math.max(2, height - (height % 2));
  const duration = Math.max(0.2, trimEnd - trimStart);
  const totalFrames = Math.max(1, Math.round(duration * fps));
  const tStartWall = performance.now();

  const useWebCodecs = await canUseWebCodecsH264(evenW, evenH, bitrate);

  if (useWebCodecs) {
    try {
      const { Muxer, ArrayBufferTarget } = await loadMuxer();
      const target = new ArrayBufferTarget();
      const includeAudio = Boolean(keepAudio && !isDemo && sourceFile && typeof AudioEncoder !== 'undefined');

      let audioMeta = null;
      if (includeAudio) {
        try {
          const ac = new (window.AudioContext || window.webkitAudioContext)();
          const decodedProbe = await ac.decodeAudioData(await sourceFile.slice().arrayBuffer());
          audioMeta = {
            codec: 'aac',
            numberOfChannels: Math.min(2, decodedProbe.numberOfChannels),
            sampleRate: decodedProbe.sampleRate,
          };
          ac.close().catch(() => {});
        } catch {
          audioMeta = null;
        }
      }

      const muxer = new Muxer({
        target,
        video: { codec: 'avc', width: evenW, height: evenH },
        ...(audioMeta ? { audio: audioMeta } : {}),
        fastStart: 'in-memory',
      });

      const codec = chooseH264Codec(evenW, evenH);
      const encoder = new VideoEncoder({
        output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
        error: (err) => { throw err; },
      });
      encoder.configure({
        codec,
        width: evenW,
        height: evenH,
        bitrate,
        framerate: fps,
      });

      const workCanvas = document.createElement('canvas');
      workCanvas.width = evenW;
      workCanvas.height = evenH;
      const workCtx = workCanvas.getContext('2d', { willReadFrequently: true });

      for (let i = 0; i < totalFrames; i++) {
        if (isCancelled && isCancelled()) {
          encoder.close();
          throw new Error('CANCELLED');
        }
        const t = trimStart + i / fps;
        await renderFrameAt(workCtx, evenW, evenH, t);

        const timestampUs = Math.round((i / fps) * 1_000_000);
        const vf = new VideoFrame(workCanvas, { timestamp: timestampUs, duration: Math.round(1_000_000 / fps) });
        try {
          encoder.encode(vf, { keyFrame: i % (fps * 2) === 0 });
        } finally {
          vf.close(); // Critical GPU memory safety!
        }

        // Gentle backpressure relief on long videos
        if (encoder.encodeQueueSize > 8) {
          await new Promise(r => setTimeout(r, 8));
        }

        const elapsed = (performance.now() - tStartWall) / 1000;
        const rate = (i + 1) / Math.max(0.01, elapsed);
        const eta = (totalFrames - (i + 1)) / Math.max(0.01, rate);
        onProgress && onProgress({
          engine: 'WebCodecs H.264 MP4',
          frame: i + 1,
          total: totalFrames,
          pct: Math.round(((i + 1) / totalFrames) * (audioMeta ? 90 : 100)),
          etaSec: Math.max(0, Math.round(eta)),
        });
      }

      await encoder.flush();
      encoder.close();

      if (audioMeta && (!isCancelled || !isCancelled())) {
        onProgress && onProgress({ engine: 'Muxing original audio…', frame: totalFrames, total: totalFrames, pct: 95, etaSec: 1 });
        await decodeAndMuxAudio(sourceFile, trimStart, trimEnd, muxer, AudioEncoder, AudioData, isCancelled);
      }

      muxer.finalize();
      const blob = new Blob([target.buffer], { type: 'video/mp4' });
      return { blob, ext: 'mp4', engine: 'WebCodecs H.264 MP4', hasAudio: Boolean(audioMeta) };
    } catch (err) {
      if (err && err.message === 'CANCELLED') throw err;
      console.warn('WebCodecs export failed, falling back to MediaRecorder:', err);
    }
  }

  // Fallback Engine: Canvas.captureStream() + MediaRecorder (MP4 if supported else WebM)
  const workCanvas = document.createElement('canvas');
  workCanvas.width = evenW;
  workCanvas.height = evenH;
  const workCtx = workCanvas.getContext('2d', { willReadFrequently: true });

  const stream = workCanvas.captureStream(fps);
  let hasAudio = false;
  if (keepAudio && !isDemo && videoEl && typeof videoEl.captureStream === 'function') {
    try {
      const vStream = videoEl.captureStream();
      for (const tr of vStream.getAudioTracks()) { stream.addTrack(tr); hasAudio = true; }
    } catch {
      hasAudio = false;
    }
  }

  const mimeList = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  const chosenMime = mimeList.find(m => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m)) || '';
  const chunks = [];
  const recorder = new MediaRecorder(stream, chosenMime ? { mimeType: chosenMime, videoBitsPerSecond: bitrate } : { videoBitsPerSecond: bitrate });
  recorder.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };

  const donePromise = new Promise((resolve) => {
    recorder.onstop = resolve;
  });

  recorder.start(250);
  for (let i = 0; i < totalFrames; i++) {
    if (isCancelled && isCancelled()) {
      recorder.stop();
      throw new Error('CANCELLED');
    }
    const t = trimStart + i / fps;
    await renderFrameAt(workCtx, evenW, evenH, t);
    await new Promise(r => setTimeout(r, Math.max(4, Math.round(1000 / fps) - 6)));
    const elapsed = (performance.now() - tStartWall) / 1000;
    const rate = (i + 1) / Math.max(0.01, elapsed);
    const eta = (totalFrames - (i + 1)) / Math.max(0.01, rate);
    onProgress && onProgress({
      engine: `MediaRecorder (${chosenMime.includes('mp4') ? 'MP4' : 'WebM'})`,
      frame: i + 1,
      total: totalFrames,
      pct: Math.round(((i + 1) / totalFrames) * 100),
      etaSec: Math.max(0, Math.round(eta)),
    });
  }
  recorder.stop();
  await donePromise;

  const isMp4 = chosenMime.includes('mp4');
  const blob = new Blob(chunks, { type: isMp4 ? 'video/mp4' : 'video/webm' });
  return { blob, ext: isMp4 ? 'mp4' : 'webm', engine: `MediaRecorder fallback (${isMp4 ? 'MP4' : 'WebM'})`, hasAudio };
}

/**
 * Pure-JS IEEE 802.3 CRC32 + STORE-mode ZIP builder (zero dependencies, CSP safe).
 */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(bytes) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

export function buildZipBlob(entries) {
  const enc = new TextEncoder();
  const parts = [];
  const central = [];
  let offset = 0;

  for (const { name, bytes } of entries) {
    const nb = enc.encode(name);
    const crc = crc32(bytes);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true);
    lh.setUint16(4, 20, true);
    lh.setUint16(6, 0, true);
    lh.setUint16(8, 0, true); // STORE
    lh.setUint32(14, crc, true);
    lh.setUint32(18, bytes.length, true);
    lh.setUint32(22, bytes.length, true);
    lh.setUint16(26, nb.length, true);
    parts.push(new Uint8Array(lh.buffer), nb, bytes);

    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true);
    ch.setUint16(4, 20, true);
    ch.setUint16(6, 20, true);
    ch.setUint32(16, crc, true);
    ch.setUint32(20, bytes.length, true);
    ch.setUint32(24, bytes.length, true);
    ch.setUint16(28, nb.length, true);
    ch.setUint32(42, offset, true);
    central.push(new Uint8Array(ch.buffer), nb);
    offset += 30 + nb.length + bytes.length;
  }

  let cdSize = 0;
  for (const c of central) cdSize += c.length;
  const eocd = new DataView(new ArrayBuffer(22));
  eocd.setUint32(0, 0x06054b50, true);
  eocd.setUint16(8, entries.length, true);
  eocd.setUint16(10, entries.length, true);
  eocd.setUint32(12, cdSize, true);
  eocd.setUint32(16, offset, true);

  return new Blob([...parts, ...central, new Uint8Array(eocd.buffer)], { type: 'application/zip' });
}
