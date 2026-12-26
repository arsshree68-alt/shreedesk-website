/**
 * Extract original audio track from a video File into a downloadable PCM16 WAV Blob.
 * 100% browser-local via AudioContext.decodeAudioData.
 */
export async function extractAudioWav(file, trimStart = 0, trimEnd = null) {
  if (!file) throw new Error('No audio source file available for this clip.');
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) throw new Error('AudioContext is not supported in this browser.');
  const ctx = new AudioCtx();
  try {
    const ab = await file.arrayBuffer();
    const audioBuf = await ctx.decodeAudioData(ab);
    const sr = audioBuf.sampleRate;
    const ch = Math.min(2, audioBuf.numberOfChannels);
    const s0 = Math.max(0, Math.floor((trimStart || 0) * sr));
    const s1 = trimEnd != null ? Math.min(audioBuf.length, Math.floor(trimEnd * sr)) : audioBuf.length;
    const len = s1 - s0;
    if (len <= 0) throw new Error('Selected clip range has no audio samples.');

    const bytesPerSample = 2;
    const dataBytes = len * ch * bytesPerSample;
    const wav = new ArrayBuffer(44 + dataBytes);
    const view = new DataView(wav);
    const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + dataBytes, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, ch, true);
    view.setUint32(24, sr, true);
    view.setUint32(28, sr * ch * bytesPerSample, true);
    view.setUint16(32, ch * bytesPerSample, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, dataBytes, true);

    const channels = [];
    for (let c = 0; c < ch; c++) channels.push(audioBuf.getChannelData(c));
    let off = 44;
    for (let i = 0; i < len; i++) {
      for (let c = 0; c < ch; c++) {
        let sample = channels[c][s0 + i];
        sample = sample < -1 ? -1 : sample > 1 ? 1 : sample;
        view.setInt16(off, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
        off += 2;
      }
    }
    return new Blob([wav], { type: 'audio/wav' });
  } finally {
    ctx.close().catch(() => {});
  }
}
