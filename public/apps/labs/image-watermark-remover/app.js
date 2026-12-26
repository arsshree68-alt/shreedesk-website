/* Gemini Image Watermark Remover — 100% Client-Side, Zero-Upload, Strict CSP */
(() => {
  'use strict';

  const MAX_HISTORY = 40;
  const MIN_BOX_SIZE = 10;
  const ACCEPTED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
  const EXT_BY_MIME = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/webp': 'webp',
  };

  const PRESETS = [
    { id: 'br-sparkle', label: 'Gemini BR Sparkle', mode: 'unblend' },
    { id: 'compact-sparkle', label: 'Compact Sparkle (Nano Banana)', mode: 'unblend' },
    { id: 'bl-sparkle', label: 'Bottom-Left', mode: 'unblend' },
    { id: 'tr-sparkle', label: 'Top-Right', mode: 'unblend' },
    { id: 'tl-sparkle', label: 'Top-Left', mode: 'unblend' },
    { id: 'legacy-sparkle', label: 'Legacy / Gemini 3.5', mode: 'unblend' },
  ];

  const MODE_META = {
    unblend: { label: 'Reverse Alpha', full: 'Reverse Alpha Unblending', color: '#1d4ed8' },
    delogo: { label: 'Smart Delogo', full: 'Smart Delogo', color: '#0d9488' },
    blur: { label: 'Feather Blur', full: 'Feather Blur', color: '#7c3aed' },
    clone: { label: 'Clone Patch', full: 'Clone Patch', color: '#d97706' },
  };

  const state = {
    items: [],
    activeId: null,
    viewMode: 'edit', // 'edit' | 'after' | 'split'
    splitPos: 0.5,
    loupeZoom: 4,
    exportFormat: 'image/png',
    exportQuality: 0.92,
    busy: false,
    nextItemId: 1,
    nextBoxId: 1,
  };

  // DOM references
  const workEl = document.getElementById('work');
  const statusEl = document.getElementById('status');
  const confirmDialog = document.getElementById('iwr-confirm-dialog');
  const confirmTitle = document.getElementById('iwr-confirm-title');
  const confirmMsg = document.getElementById('iwr-confirm-msg');
  const confirmOkBtn = document.getElementById('iwr-confirm-ok');
  const confirmCancelBtn = document.getElementById('iwr-confirm-cancel');
  const confirmCloseBtn = document.getElementById('iwr-confirm-x');

  if (!workEl) return;

  // Rendering caches
  let stageCanvas = null;
  let stageCtx = null;
  let loupeOrigCanvas = null;
  let loupeCleanCanvas = null;
  let renderScheduled = false;
  let dragState = null;
  let confirmResolver = null;
  let fileInputEl = null;

  // ---------------------------------------------------------------------------
  // Utilities
  // ---------------------------------------------------------------------------
  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function makeEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function makeSvg(paths, viewBox = '0 0 24 24', strokeWidth = 2) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', viewBox);
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', String(strokeWidth));
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    for (const spec of paths) {
      const node = document.createElementNS(NS, spec.tag || 'path');
      for (const [k, v] of Object.entries(spec)) {
        if (k !== 'tag') node.setAttribute(k, String(v));
      }
      svg.appendChild(node);
    }
    return svg;
  }

  function setStatus(message, isError = false) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.className = isError ? 'error' : '';
  }

  function baseName(filename) {
    const cleaned = String(filename || 'image').replace(/[\\/:*?"<>|]+/g, '_').trim();
    const dot = cleaned.lastIndexOf('.');
    const stem = dot > 0 ? cleaned.slice(0, dot) : cleaned;
    return stem || 'image';
  }

  function sanitizeZipName(name) {
    return String(name || 'image.png').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '_').trim() || 'image.png';
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  function canvasToBlob(canvas, mime, quality) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        blob => (blob ? resolve(blob) : reject(new Error('Could not encode image. Try a smaller resolution or PNG format.'))),
        mime,
        mime === 'image/png' ? undefined : quality
      );
    });
  }

  function getActiveItem() {
    return state.items.find(it => it.id === state.activeId) || null;
  }

  function getSelectedBox(item) {
    if (!item || !item.boxes.length) return null;
    return item.boxes.find(b => b.id === item.selectedBoxId) || item.boxes[0] || null;
  }

  function cloneBoxes(boxes) {
    return boxes.map(b => ({ ...b }));
  }

  function pushHistory(item) {
    if (!item) return;
    item.history.push(cloneBoxes(item.boxes));
    if (item.history.length > MAX_HISTORY) item.history.shift();
  }

  function openConfirm(title, message, okLabel = 'Confirm') {
    if (!confirmDialog || typeof confirmDialog.showModal !== 'function') {
      return Promise.resolve(true);
    }
    confirmTitle.textContent = title;
    confirmMsg.textContent = message;
    confirmOkBtn.textContent = okLabel;
    confirmDialog.showModal();
    confirmCancelBtn.focus();
    return new Promise(resolve => {
      confirmResolver = resolve;
    });
  }

  function closeConfirm(result) {
    if (confirmDialog && confirmDialog.open) confirmDialog.close();
    if (confirmResolver) {
      const fn = confirmResolver;
      confirmResolver = null;
      fn(result);
    }
  }

  if (confirmDialog) {
    confirmOkBtn.addEventListener('click', () => closeConfirm(true));
    confirmCancelBtn.addEventListener('click', () => closeConfirm(false));
    confirmCloseBtn.addEventListener('click', () => closeConfirm(false));
    confirmDialog.addEventListener('click', e => {
      if (e.target === confirmDialog) closeConfirm(false);
    });
    confirmDialog.addEventListener('cancel', e => {
      e.preventDefault();
      closeConfirm(false);
    });
  }

  // ---------------------------------------------------------------------------
  // Zero-dependency Pure-JS STORE-mode ZIP Builder with IEEE 802.3 CRC32
  // ---------------------------------------------------------------------------
  const CRC32_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[i] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function getDosDateTime(date = new Date()) {
    const dosTime =
      ((date.getHours() & 0x1f) << 11) |
      ((date.getMinutes() & 0x3f) << 5) |
      ((Math.floor(date.getSeconds() / 2)) & 0x1f);
    const dosDate =
      (((Math.max(1980, date.getFullYear()) - 1980) & 0x7f) << 9) |
      (((date.getMonth() + 1) & 0x0f) << 5) |
      (date.getDate() & 0x1f);
    return { dosTime, dosDate };
  }

  /**
   * Build a PKZIP 2.0 STORE-mode archive from [{ name: string, data: Uint8Array }].
   * Returns a Uint8Array containing the complete .zip binary.
   */
  function buildZipBytes(entries, now = new Date()) {
    const encoder = new TextEncoder();
    const { dosTime, dosDate } = getDosDateTime(now);
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const entry of entries) {
      const nameBytes = encoder.encode(sanitizeZipName(entry.name));
      const dataBytes = entry.data instanceof Uint8Array ? entry.data : new Uint8Array(entry.data);
      const crc = crc32(dataBytes);
      const size = dataBytes.length;

      // Local File Header (30 bytes + filename)
      const localHeader = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(localHeader.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true); // version needed to extract
      lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
      lv.setUint16(8, 0, true); // compression method: STORE
      lv.setUint16(10, dosTime, true);
      lv.setUint16(12, dosDate, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true); // extra field length
      localHeader.set(nameBytes, 30);

      localParts.push(localHeader, dataBytes);

      // Central Directory Header (46 bytes + filename)
      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(centralHeader.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true); // version made by
      cv.setUint16(6, 20, true); // version needed
      cv.setUint16(8, 0x0800, true); // UTF-8 filename flag
      cv.setUint16(10, 0, true); // STORE
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true); // extra length
      cv.setUint16(32, 0, true); // comment length
      cv.setUint16(34, 0, true); // disk number start
      cv.setUint16(36, 0, true); // internal file attrs
      cv.setUint32(38, 0, true); // external file attrs
      cv.setUint32(42, offset, true); // relative offset of local header
      centralHeader.set(nameBytes, 46);

      centralParts.push(centralHeader);
      offset += localHeader.length + dataBytes.length;
    }

    const cdOffset = offset;
    let cdSize = 0;
    for (const part of centralParts) cdSize += part.length;

    // End of Central Directory Record (22 bytes)
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true); // disk number
    ev.setUint16(6, 0, true); // CD start disk
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, cdOffset, true);
    ev.setUint16(20, 0, true); // comment length

    const totalLen = cdOffset + cdSize + eocd.length;
    const out = new Uint8Array(totalLen);
    let pos = 0;
    for (const p of localParts) { out.set(p, pos); pos += p.length; }
    for (const p of centralParts) { out.set(p, pos); pos += p.length; }
    out.set(eocd, pos);
    return out;
  }

  function makeUniqueName(desired, usedSet) {
    if (!usedSet.has(desired.toLowerCase())) {
      usedSet.add(desired.toLowerCase());
      return desired;
    }
    const dot = desired.lastIndexOf('.');
    const stem = dot > 0 ? desired.slice(0, dot) : desired;
    const ext = dot > 0 ? desired.slice(dot) : '';
    let idx = 2;
    while (usedSet.has(`${stem}-${idx}${ext}`.toLowerCase())) idx++;
    const finalName = `${stem}-${idx}${ext}`;
    usedSet.add(finalName.toLowerCase());
    return finalName;
  }

  // ---------------------------------------------------------------------------
  // Preset & Box Factories
  // ---------------------------------------------------------------------------
  function createDefaultBox(opts, imgW, imgH) {
    const w = clamp(Math.round(opts.w), MIN_BOX_SIZE, imgW);
    const h = clamp(Math.round(opts.h), MIN_BOX_SIZE, imgH);
    const x = clamp(Math.round(opts.x), 0, Math.max(0, imgW - w));
    const y = clamp(Math.round(opts.y), 0, Math.max(0, imgH - h));
    return {
      id: state.nextBoxId++,
      label: opts.label || `Box ${state.nextBoxId - 1}`,
      x,
      y,
      w,
      h,
      enabled: opts.enabled !== false,
      mode: opts.mode || 'unblend',
      unblendMask: opts.unblendMask || 'auto', // 'auto' | 'star' | 'rect'
      strength: opts.strength !== undefined ? opts.strength : 1.0,
      feather: opts.feather !== undefined ? opts.feather : 3,
      blurRadius: opts.blurRadius !== undefined ? opts.blurRadius : 12,
      cloneOffsetX: opts.cloneOffsetX !== undefined ? opts.cloneOffsetX : -Math.round(w * 1.35),
      cloneOffsetY: opts.cloneOffsetY !== undefined ? opts.cloneOffsetY : 0,
    };
  }

  function buildPresetBox(presetId, imgW, imgH) {
    const m = Math.min(imgW, imgH);
    const stdSize = Math.round(clamp(m * 0.095, 48, 132));
    const stdInset = Math.round(clamp(m * 0.028, 14, 48));
    const cmpSize = Math.round(clamp(m * 0.058, 34, 84));
    const cmpInset = Math.round(clamp(m * 0.018, 10, 30));
    const legSize = Math.round(clamp(m * 0.13, 72, 168));
    const legInset = Math.round(clamp(m * 0.032, 18, 56));

    switch (presetId) {
      case 'br-sparkle':
        return createDefaultBox({
          label: 'Gemini BR Sparkle',
          x: imgW - stdSize - stdInset,
          y: imgH - stdSize - stdInset,
          w: stdSize,
          h: stdSize,
          mode: 'unblend',
          unblendMask: 'auto',
          strength: 1.0,
          feather: 2,
        }, imgW, imgH);
      case 'compact-sparkle':
        return createDefaultBox({
          label: 'Compact Sparkle',
          x: imgW - cmpSize - cmpInset,
          y: imgH - cmpSize - cmpInset,
          w: cmpSize,
          h: cmpSize,
          mode: 'unblend',
          unblendMask: 'auto',
          strength: 1.0,
          feather: 2,
        }, imgW, imgH);
      case 'bl-sparkle':
        return createDefaultBox({
          label: 'Bottom-Left',
          x: stdInset,
          y: imgH - stdSize - stdInset,
          w: stdSize,
          h: stdSize,
          mode: 'unblend',
          unblendMask: 'auto',
          strength: 1.0,
          feather: 2,
        }, imgW, imgH);
      case 'tr-sparkle':
        return createDefaultBox({
          label: 'Top-Right',
          x: imgW - stdSize - stdInset,
          y: stdInset,
          w: stdSize,
          h: stdSize,
          mode: 'unblend',
          unblendMask: 'auto',
          strength: 1.0,
          feather: 2,
        }, imgW, imgH);
      case 'tl-sparkle':
        return createDefaultBox({
          label: 'Top-Left',
          x: stdInset,
          y: stdInset,
          w: stdSize,
          h: stdSize,
          mode: 'unblend',
          unblendMask: 'auto',
          strength: 1.0,
          feather: 2,
        }, imgW, imgH);
      case 'legacy-sparkle':
        return createDefaultBox({
          label: 'Legacy / Gemini 3.5',
          x: imgW - legSize - legInset,
          y: imgH - legSize - legInset,
          w: legSize,
          h: legSize,
          mode: 'unblend',
          unblendMask: 'auto',
          strength: 1.0,
          feather: 3,
        }, imgW, imgH);
      default:
        return buildPresetBox('br-sparkle', imgW, imgH);
    }
  }

  // ---------------------------------------------------------------------------
  // Image Processing Engines (Reverse Alpha, Smart Delogo, Feather Blur, Clone)
  // ---------------------------------------------------------------------------
  function edgeFeatherWeight(lx, ly, w, h, feather) {
    if (feather <= 0) return 1;
    const dist = Math.min(lx + 0.5, w - lx - 0.5, ly + 0.5, h - ly - 0.5);
    if (dist >= feather) return 1;
    const t = clamp(dist / feather, 0, 1);
    return t * t * (3 - 2 * t); // smoothstep
  }

  /** Smooth 4-point Gemini-style sparkle mask inside normalized box [-1, 1]^2 */
  function geminiStarMask(nx, ny) {
    // Superellipse / astroid curve |x|^p + |y|^p <= r^p produces an authentic 4-point sparkle
    const ax = Math.abs(nx);
    const ay = Math.abs(ny);
    const d = Math.pow(ax, 0.55) + Math.pow(ay, 0.55);
    const edge = 0.86;
    const softness = 0.08;
    if (d >= edge + softness) return 0;
    if (d <= edge - softness) return 1;
    const t = 1 - (d - (edge - softness)) / (softness * 2);
    return t * t * (3 - 2 * t);
  }

  /** Sample border pixel color averaged across a thin outer band to reduce JPEG ringing */
  function sampleOuterColor(srcData, imgW, imgH, x, y, band = 2) {
    let r = 0, g = 0, b = 0, count = 0;
    for (let dy = -band; dy <= band; dy++) {
      const sy = clamp(y + dy, 0, imgH - 1);
      for (let dx = -band; dx <= band; dx++) {
        const sx = clamp(x + dx, 0, imgW - 1);
        const i = (sy * imgW + sx) * 4;
        r += srcData[i];
        g += srcData[i + 1];
        b += srcData[i + 2];
        count++;
      }
    }
    return count ? [r / count, g / count, b / count] : [0, 0, 0];
  }

  /** Bilinear border interpolation for a single box */
  function computeBorderEstimate(srcData, imgW, imgH, bx, by, bw, bh) {
    const topR = new Float32Array(bw), topG = new Float32Array(bw), topB = new Float32Array(bw);
    const botR = new Float32Array(bw), botG = new Float32Array(bw), botB = new Float32Array(bw);
    const lftR = new Float32Array(bh), lftG = new Float32Array(bh), lftB = new Float32Array(bh);
    const rgtR = new Float32Array(bh), rgtG = new Float32Array(bh), rgtB = new Float32Array(bh);

    const hasTop = by > 0;
    const hasBot = by + bh < imgH;
    const hasLft = bx > 0;
    const hasRgt = bx + bw < imgW;

    const ty = clamp(by - 2, 0, imgH - 1);
    const byOut = clamp(by + bh + 1, 0, imgH - 1);
    const lxOut = clamp(bx - 2, 0, imgW - 1);
    const rxOut = clamp(bx + bw + 1, 0, imgW - 1);

    for (let lx = 0; lx < bw; lx++) {
      const sx = bx + lx;
      const tc = sampleOuterColor(srcData, imgW, imgH, sx, ty, 1);
      const bc = sampleOuterColor(srcData, imgW, imgH, sx, byOut, 1);
      topR[lx] = tc[0]; topG[lx] = tc[1]; topB[lx] = tc[2];
      botR[lx] = bc[0]; botG[lx] = bc[1]; botB[lx] = bc[2];
    }
    for (let ly = 0; ly < bh; ly++) {
      const sy = by + ly;
      const lc = sampleOuterColor(srcData, imgW, imgH, lxOut, sy, 1);
      const rc = sampleOuterColor(srcData, imgW, imgH, rxOut, sy, 1);
      lftR[ly] = lc[0]; lftG[ly] = lc[1]; lftB[ly] = lc[2];
      rgtR[ly] = rc[0]; rgtG[ly] = rc[1]; rgtB[ly] = rc[2];
    }

    return { topR, topG, topB, botR, botG, botB, lftR, lftG, lftB, rgtR, rgtG, rgtB, hasTop, hasBot, hasLft, hasRgt };
  }

  function interpBorderRGB(est, lx, ly, bw, bh) {
    const u = (lx + 0.5) / bw;
    const v = (ly + 0.5) / bh;
    const wt = est.hasTop ? (1 / Math.max(0.02, v)) : 0;
    const wb = est.hasBot ? (1 / Math.max(0.02, 1 - v)) : 0;
    const wl = est.hasLft ? (1 / Math.max(0.02, u)) : 0;
    const wr = est.hasRgt ? (1 / Math.max(0.02, 1 - u)) : 0;
    const sum = wt + wb + wl + wr;
    if (sum <= 0) return [est.topR[lx], est.topG[lx], est.topB[lx]];
    const r = (wt * est.topR[lx] + wb * est.botR[lx] + wl * est.lftR[ly] + wr * est.rgtR[ly]) / sum;
    const g = (wt * est.topG[lx] + wb * est.botG[lx] + wl * est.lftG[ly] + wr * est.rgtG[ly]) / sum;
    const b = (wt * est.topB[lx] + wb * est.botB[lx] + wl * est.lftB[ly] + wr * est.rgtB[ly]) / sum;
    return [r, g, b];
  }

  function applyUnblend(dstData, srcData, imgW, imgH, box) {
    const bx = clamp(Math.round(box.x), 0, imgW - 1);
    const by = clamp(Math.round(box.y), 0, imgH - 1);
    const bw = clamp(Math.round(box.w), 1, imgW - bx);
    const bh = clamp(Math.round(box.h), 1, imgH - by);
    const strength = clamp(Number(box.strength) || 0.85, 0.05, 1.5);
    const feather = clamp(Number(box.feather) || 0, 0, 24);
    const maskMode = box.unblendMask || 'auto';

    const est = computeBorderEstimate(srcData, imgW, imgH, bx, by, bw, bh);

    for (let ly = 0; ly < bh; ly++) {
      const sy = by + ly;
      const ny = ((ly + 0.5) / bh) * 2 - 1;
      for (let lx = 0; lx < bw; lx++) {
        const sx = bx + lx;
        const nx = ((lx + 0.5) / bw) * 2 - 1;
        const idx = (sy * imgW + sx) * 4;
        const r = srcData[idx];
        const g = srcData[idx + 1];
        const b = srcData[idx + 2];

        const [bgR, bgG, bgB] = interpBorderRGB(est, lx, ly, bw, bh);
        const fWeight = edgeFeatherWeight(lx, ly, bw, bh, feather);

        if (maskMode === 'star') {
          const star = geminiStarMask(nx, ny);
          if (star <= 0.001) continue;
          const alpha = clamp(star * 0.58 * strength, 0, 0.92);
          const denom = Math.max(0.08, 1 - alpha);
          const recR = clamp((r - alpha * 255) / denom, 0, 255);
          const recG = clamp((g - alpha * 255) / denom, 0, 255);
          const recB = clamp((b - alpha * 255) / denom, 0, 255);
          // Smoothly guard against over-darkening on already very bright areas
          const blend = fWeight * clamp(star * 1.15, 0, 1);
          dstData[idx] = Math.round(r + (recR - r) * blend);
          dstData[idx + 1] = Math.round(g + (recG - g) * blend);
          dstData[idx + 2] = Math.round(b + (recB - b) * blend);
        } else if (maskMode === 'rect') {
          const alpha = clamp(0.45 * strength, 0, 0.88);
          const denom = Math.max(0.12, 1 - alpha);
          const recR = clamp((r - alpha * 255) / denom, 0, 255);
          const recG = clamp((g - alpha * 255) / denom, 0, 255);
          const recB = clamp((b - alpha * 255) / denom, 0, 255);
          dstData[idx] = Math.round(r + (recR - r) * fWeight);
          dstData[idx + 1] = Math.round(g + (recG - g) * fWeight);
          dstData[idx + 2] = Math.round(b + (recB - b) * fWeight);
        } else {
          // Auto Luma Matte: exact per-channel white-overlay alpha estimation
          const dr = r - bgR;
          const dg = g - bgG;
          const db = b - bgB;
          const minExcess = Math.min(dr, dg, db);
          const avgExcess = (dr + dg + db) / 3;
          // Ignore non-overlay background/noise pixels and strongly chromatic details
          const whiteScore = Math.max(0, minExcess * 0.68 + avgExcess * 0.32);
          if (whiteScore <= 2.5 || minExcess <= -4) continue;

          // Estimate true alpha from each channel that has enough headroom to white (255)
          let aSum = 0, aCnt = 0, aMin = 1;
          const hr = 255 - bgR, hg = 255 - bgG, hb = 255 - bgB;
          if (hr > 14) { const a = dr / hr; aSum += a; aCnt++; if (a < aMin) aMin = a; }
          if (hg > 14) { const a = dg / hg; aSum += a; aCnt++; if (a < aMin) aMin = a; }
          if (hb > 14) { const a = db / hb; aSum += a; aCnt++; if (a < aMin) aMin = a; }
          const aAvg = aCnt > 0 ? aSum / aCnt : 0;
          const rawAlpha = clamp(aMin * 0.55 + aAvg * 0.45, 0, 0.96);
          if (rawAlpha <= 0.012) continue;

          const effAlpha = clamp(rawAlpha * strength, 0, 0.96);
          const denom = Math.max(0.04, 1 - effAlpha);

          let recR = clamp((r - effAlpha * 255) / denom, 0, 255);
          let recG = clamp((g - effAlpha * 255) / denom, 0, 255);
          let recB = clamp((b - effAlpha * 255) / denom, 0, 255);

          // At >= 80% strength, smoothly blend anti-aliased edge/JPEG ringing toward local background
          if (strength > 0.78) {
            const pull = clamp((strength - 0.78) / 0.45, 0, 1) * clamp(rawAlpha * 1.15, 0, 0.85);
            recR = recR + (bgR - recR) * pull;
            recG = recG + (bgG - recG) * pull;
            recB = recB + (bgB - recB) * pull;
          }

          // Clean gate so background texture & subtle grain stay untouched
          const gate = clamp((whiteScore - 2.5) / 10, 0, 1);
          const blend = fWeight * gate;
          dstData[idx] = Math.round(r + (recR - r) * blend);
          dstData[idx + 1] = Math.round(g + (recG - g) * blend);
          dstData[idx + 2] = Math.round(b + (recB - b) * blend);
        }
      }
    }
  }

  function applyDelogo(dstData, srcData, imgW, imgH, box) {
    const bx = clamp(Math.round(box.x), 0, imgW - 1);
    const by = clamp(Math.round(box.y), 0, imgH - 1);
    const bw = clamp(Math.round(box.w), 1, imgW - bx);
    const bh = clamp(Math.round(box.h), 1, imgH - by);
    const feather = clamp(Number(box.feather) || 0, 0, 28);

    const est = computeBorderEstimate(srcData, imgW, imgH, bx, by, bw, bh);

    for (let ly = 0; ly < bh; ly++) {
      const sy = by + ly;
      for (let lx = 0; lx < bw; lx++) {
        const sx = bx + lx;
        const idx = (sy * imgW + sx) * 4;
        const [ir, ig, ib] = interpBorderRGB(est, lx, ly, bw, bh);
        const fWeight = edgeFeatherWeight(lx, ly, bw, bh, feather);
        // Subtle deterministic grain prevents plastic gradient banding
        const hash = (((sx * 374761393 + sy * 668265263) ^ (sx * sy)) & 255) / 255 - 0.5;
        const dither = hash * 1.4;
        const tr = clamp(ir + dither, 0, 255);
        const tg = clamp(ig + dither, 0, 255);
        const tb = clamp(ib + dither, 0, 255);
        dstData[idx] = Math.round(srcData[idx] + (tr - srcData[idx]) * fWeight);
        dstData[idx + 1] = Math.round(srcData[idx + 1] + (tg - srcData[idx + 1]) * fWeight);
        dstData[idx + 2] = Math.round(srcData[idx + 2] + (tb - srcData[idx + 2]) * fWeight);
      }
    }
  }

  /** Fast separable multi-pass box blur over a padded region */
  function applyFeatherBlur(dstData, srcData, imgW, imgH, box) {
    const bx = clamp(Math.round(box.x), 0, imgW - 1);
    const by = clamp(Math.round(box.y), 0, imgH - 1);
    const bw = clamp(Math.round(box.w), 1, imgW - bx);
    const bh = clamp(Math.round(box.h), 1, imgH - by);
    const radius = clamp(Math.round(Number(box.blurRadius) || 12), 2, 36);
    const feather = clamp(Number(box.feather) || 0, 0, 28);

    const pad = Math.min(radius, 36);
    const rx = Math.max(0, bx - pad);
    const ry = Math.max(0, by - pad);
    const rx2 = Math.min(imgW, bx + bw + pad);
    const ry2 = Math.min(imgH, by + bh + pad);
    const rw = rx2 - rx;
    const rh = ry2 - ry;

    let bufA = new Float32Array(rw * rh * 3);
    let bufB = new Float32Array(rw * rh * 3);

    for (let y = 0; y < rh; y++) {
      for (let x = 0; x < rw; x++) {
        const si = ((ry + y) * imgW + (rx + x)) * 4;
        const di = (y * rw + x) * 3;
        bufA[di] = srcData[si];
        bufA[di + 1] = srcData[si + 1];
        bufA[di + 2] = srcData[si + 2];
      }
    }

    const r = Math.max(1, Math.round(radius * 0.55));
    const win = r * 2 + 1;

    for (let pass = 0; pass < 3; pass++) {
      // Horizontal pass
      for (let y = 0; y < rh; y++) {
        let sumR = 0, sumG = 0, sumB = 0;
        const rowOff = y * rw;
        for (let k = -r; k <= r; k++) {
          const cx = clamp(k, 0, rw - 1);
          const i = (rowOff + cx) * 3;
          sumR += bufA[i];
          sumG += bufA[i + 1];
          sumB += bufA[i + 2];
        }
        for (let x = 0; x < rw; x++) {
          const oi = (rowOff + x) * 3;
          bufB[oi] = sumR / win;
          bufB[oi + 1] = sumG / win;
          bufB[oi + 2] = sumB / win;
          const addX = clamp(x + r + 1, 0, rw - 1);
          const subX = clamp(x - r, 0, rw - 1);
          const ai = (rowOff + addX) * 3;
          const si = (rowOff + subX) * 3;
          sumR += bufA[ai] - bufA[si];
          sumG += bufA[ai + 1] - bufA[si + 1];
          sumB += bufA[ai + 2] - bufA[si + 2];
        }
      }
      // Vertical pass
      for (let x = 0; x < rw; x++) {
        let sumR = 0, sumG = 0, sumB = 0;
        for (let k = -r; k <= r; k++) {
          const cy = clamp(k, 0, rh - 1);
          const i = (cy * rw + x) * 3;
          sumR += bufB[i];
          sumG += bufB[i + 1];
          sumB += bufB[i + 2];
        }
        for (let y = 0; y < rh; y++) {
          const oi = (y * rw + x) * 3;
          bufA[oi] = sumR / win;
          bufA[oi + 1] = sumG / win;
          bufA[oi + 2] = sumB / win;
          const addY = clamp(y + r + 1, 0, rh - 1);
          const subY = clamp(y - r, 0, rh - 1);
          const ai = (addY * rw + x) * 3;
          const si = (subY * rw + x) * 3;
          sumR += bufB[ai] - bufB[si];
          sumG += bufB[ai + 1] - bufB[si + 1];
          sumB += bufB[ai + 2] - bufB[si + 2];
        }
      }
    }

    for (let ly = 0; ly < bh; ly++) {
      const sy = by + ly;
      const py = sy - ry;
      for (let lx = 0; lx < bw; lx++) {
        const sx = bx + lx;
        const px = sx - rx;
        const bi = (py * rw + px) * 3;
        const di = (sy * imgW + sx) * 4;
        const fWeight = edgeFeatherWeight(lx, ly, bw, bh, feather);
        dstData[di] = Math.round(srcData[di] + (bufA[bi] - srcData[di]) * fWeight);
        dstData[di + 1] = Math.round(srcData[di + 1] + (bufA[bi + 1] - srcData[di + 1]) * fWeight);
        dstData[di + 2] = Math.round(srcData[di + 2] + (bufA[bi + 2] - srcData[di + 2]) * fWeight);
      }
    }
  }

  function applyClonePatch(dstData, srcData, imgW, imgH, box) {
    const bx = clamp(Math.round(box.x), 0, imgW - 1);
    const by = clamp(Math.round(box.y), 0, imgH - 1);
    const bw = clamp(Math.round(box.w), 1, imgW - bx);
    const bh = clamp(Math.round(box.h), 1, imgH - by);
    const ox = Math.round(Number(box.cloneOffsetX) || 0);
    const oy = Math.round(Number(box.cloneOffsetY) || 0);
    const feather = clamp(Number(box.feather) || 0, 0, 28);

    for (let ly = 0; ly < bh; ly++) {
      const dy = by + ly;
      const sy = clamp(dy + oy, 0, imgH - 1);
      for (let lx = 0; lx < bw; lx++) {
        const dx = bx + lx;
        const sx = clamp(dx + ox, 0, imgW - 1);
        const si = (sy * imgW + sx) * 4;
        const di = (dy * imgW + dx) * 4;
        const fWeight = edgeFeatherWeight(lx, ly, bw, bh, feather);
        dstData[di] = Math.round(srcData[di] + (srcData[si] - srcData[di]) * fWeight);
        dstData[di + 1] = Math.round(srcData[di + 1] + (srcData[si + 1] - srcData[di + 1]) * fWeight);
        dstData[di + 2] = Math.round(srcData[di + 2] + (srcData[si + 2] - srcData[di + 2]) * fWeight);
      }
    }
  }

  function computeCleanCanvas(item) {
    if (!item.cleanDirty && item.cleanCanvas) return item.cleanCanvas;

    const w = item.width;
    const h = item.height;
    const clean = item.cleanCanvas || document.createElement('canvas');
    clean.width = w;
    clean.height = h;
    const ctx = clean.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(item.origCanvas, 0, 0);

    const activeBoxes = item.boxes.filter(b => b.enabled);
    if (activeBoxes.length) {
      const working = ctx.getImageData(0, 0, w, h);
      for (const box of activeBoxes) {
        const snapshot = new Uint8ClampedArray(working.data);
        if (box.mode === 'unblend') {
          applyUnblend(working.data, snapshot, w, h, box);
        } else if (box.mode === 'delogo') {
          applyDelogo(working.data, snapshot, w, h, box);
        } else if (box.mode === 'blur') {
          applyFeatherBlur(working.data, snapshot, w, h, box);
        } else if (box.mode === 'clone') {
          applyClonePatch(working.data, snapshot, w, h, box);
        }
      }
      ctx.putImageData(working, 0, 0);
    }

    item.cleanCanvas = clean;
    item.cleanDirty = false;
    return clean;
  }

  function invalidateClean(item) {
    if (item) item.cleanDirty = true;
  }

  // ---------------------------------------------------------------------------
  // Built-in Demo Image Generator (Sunset Mountains + Gemini Sparkle + AI Stamp)
  // ---------------------------------------------------------------------------
  function buildDemoItem() {
    const w = 1200;
    const h = 800;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');

    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.68);
    sky.addColorStop(0, '#0f2952');
    sky.addColorStop(0.32, '#2563a8');
    sky.addColorStop(0.66, '#60a5d8');
    sky.addColorStop(0.88, '#f4b384');
    sky.addColorStop(1, '#fbd39d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Warm sun glow
    const sunX = w * 0.68;
    const sunY = h * 0.44;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 260);
    sunGlow.addColorStop(0, 'rgba(255, 250, 232, 0.96)');
    sunGlow.addColorStop(0.22, 'rgba(253, 214, 150, 0.55)');
    sunGlow.addColorStop(1, 'rgba(253, 214, 150, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, w, h);

    // Soft clouds
    ctx.fillStyle = 'rgba(255, 245, 235, 0.22)';
    const clouds = [
      [210, 150, 170, 24],
      [480, 118, 130, 18],
      [940, 180, 160, 22],
      [340, 245, 190, 20],
    ];
    for (const [cx, cy, rx, ry] of clouds) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant mountain range
    ctx.fillStyle = '#36557e';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.66);
    ctx.lineTo(130, h * 0.47);
    ctx.lineTo(290, h * 0.56);
    ctx.lineTo(470, h * 0.39);
    ctx.lineTo(650, h * 0.53);
    ctx.lineTo(830, h * 0.42);
    ctx.lineTo(1010, h * 0.54);
    ctx.lineTo(w, h * 0.45);
    ctx.lineTo(w, h * 0.72);
    ctx.lineTo(0, h * 0.72);
    ctx.closePath();
    ctx.fill();

    // Closer mountain silhouette
    const mtn = ctx.createLinearGradient(0, h * 0.48, 0, h * 0.74);
    mtn.addColorStop(0, '#1e3352');
    mtn.addColorStop(1, '#122036');
    ctx.fillStyle = mtn;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.7);
    ctx.lineTo(190, h * 0.54);
    ctx.lineTo(350, h * 0.64);
    ctx.lineTo(540, h * 0.48);
    ctx.lineTo(740, h * 0.62);
    ctx.lineTo(940, h * 0.5);
    ctx.lineTo(1120, h * 0.61);
    ctx.lineTo(w, h * 0.56);
    ctx.lineTo(w, h * 0.75);
    ctx.lineTo(0, h * 0.75);
    ctx.closePath();
    ctx.fill();

    // Lake reflection
    const lake = ctx.createLinearGradient(0, h * 0.68, 0, h);
    lake.addColorStop(0, '#274368');
    lake.addColorStop(0.45, '#192f4d');
    lake.addColorStop(1, '#0d1a2e');
    ctx.fillStyle = lake;
    ctx.fillRect(0, h * 0.68, w, h * 0.32);

    // Subtle shimmer lines on lake
    ctx.fillStyle = 'rgba(255, 224, 178, 0.24)';
    for (let i = 0; i < 24; i++) {
      const ly = h * 0.695 + i * 9;
      const lw = Math.max(18, 170 - i * 4.5 + Math.sin(i * 1.9) * 28);
      ctx.fillRect(sunX - lw / 2 + Math.cos(i) * 14, ly, lw, 2);
    }

    // Subtle organic grain for realism
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const px = (i / 4) % w;
      const py = Math.floor(i / 4 / w);
      const n = (((px * 73856093) ^ (py * 19349663)) & 15) - 7;
      d[i] = clamp(d[i] + n * 0.35, 0, 255);
      d[i + 1] = clamp(d[i + 1] + n * 0.35, 0, 255);
      d[i + 2] = clamp(d[i + 2] + n * 0.35, 0, 255);
    }
    ctx.putImageData(imgData, 0, 0);

    // Watermark 1: Translucent white 4-point Gemini sparkle (bottom-right)
    const spSize = 84;
    const spCx = w - 34 - spSize / 2;
    const spCy = h - 34 - spSize / 2;
    const rOuter = spSize * 0.42;
    const rInner = rOuter * 0.22;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.beginPath();
    ctx.moveTo(spCx, spCy - rOuter);
    ctx.quadraticCurveTo(spCx + rInner, spCy - rInner, spCx + rOuter, spCy);
    ctx.quadraticCurveTo(spCx + rInner, spCy + rInner, spCx, spCy + rOuter);
    ctx.quadraticCurveTo(spCx - rInner, spCy + rInner, spCx - rOuter, spCy);
    ctx.quadraticCurveTo(spCx - rInner, spCy - rInner, spCx, spCy - rOuter);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Watermark 2: Second opaque "AI STAMP" badge (bottom-left)
    const badgeX = 34;
    const badgeY = h - 76;
    const badgeW = 148;
    const badgeH = 42;
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.font = '700 17px Inter, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('AI STAMP', badgeX + badgeW / 2, badgeY + badgeH / 2 + 0.5);
    ctx.restore();

    const thumbUrl = createThumbnailUrl(c);
    const box1 = createDefaultBox({
      label: 'Gemini BR Sparkle',
      x: Math.round(spCx - spSize / 2),
      y: Math.round(spCy - spSize / 2),
      w: spSize,
      h: spSize,
      mode: 'unblend',
      unblendMask: 'auto',
      strength: 1.0,
      feather: 2,
    }, w, h);

    const box2 = createDefaultBox({
      label: 'AI Stamp Badge',
      x: badgeX - 4,
      y: badgeY - 4,
      w: badgeW + 8,
      h: badgeH + 8,
      mode: 'delogo',
      feather: 5,
    }, w, h);

    return {
      id: state.nextItemId++,
      name: 'demo-gemini-sunset.png',
      width: w,
      height: h,
      origCanvas: c,
      cleanCanvas: null,
      cleanDirty: true,
      thumbUrl,
      boxes: [box1, box2],
      selectedBoxId: box1.id,
      history: [],
    };
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function createThumbnailUrl(srcCanvas) {
    const maxW = 180;
    const scale = Math.min(1, maxW / srcCanvas.width);
    const tc = document.createElement('canvas');
    tc.width = Math.max(1, Math.round(srcCanvas.width * scale));
    tc.height = Math.max(1, Math.round(srcCanvas.height * scale));
    tc.getContext('2d').drawImage(srcCanvas, 0, 0, tc.width, tc.height);
    return tc.toDataURL('image/jpeg', 0.78);
  }

  // ---------------------------------------------------------------------------
  // Image Loading
  // ---------------------------------------------------------------------------
  function loadImageFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        const c = document.createElement('canvas');
        c.width = img.naturalWidth || img.width;
        c.height = img.naturalHeight || img.height;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);
        const defaultBox = buildPresetBox('br-sparkle', c.width, c.height);
        resolve({
          id: state.nextItemId++,
          name: file.name || `pasted-image-${state.nextItemId - 1}.png`,
          width: c.width,
          height: c.height,
          origCanvas: c,
          cleanCanvas: null,
          cleanDirty: true,
          thumbUrl: createThumbnailUrl(c),
          boxes: [defaultBox],
          selectedBoxId: defaultBox.id,
          history: [],
        });
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error(`Could not read "${file.name}". Please upload a valid PNG, JPG, or WebP image.`));
      };
      img.src = url;
    });
  }

  async function addFiles(fileList) {
    const files = [...fileList].filter(f => f && (ACCEPTED_TYPES.has(f.type) || /\.(png|jpe?g|webp)$/i.test(f.name || '')));
    if (!files.length) {
      setStatus('Please select PNG, JPG, or WebP image files.', true);
      return;
    }

    let added = 0;
    let firstAddedId = null;
    for (const file of files) {
      try {
        const item = await loadImageFile(file);
        state.items.push(item);
        if (firstAddedId === null) firstAddedId = item.id;
        added++;
      } catch (err) {
        setStatus(err.message || 'Failed to load image.', true);
      }
    }

    if (added > 0) {
      if (state.activeId === null || files.length === 1) {
        state.activeId = firstAddedId;
      }
      renderApp();
      setStatus(added === 1 ? `Loaded 1 image with Gemini BR Sparkle preset.` : `Added ${added} images to your batch queue.`);
    }
  }

  function loadDemoImage() {
    const demo = buildDemoItem();
    state.items.push(demo);
    state.activeId = demo.id;
    state.viewMode = 'edit';
    renderApp();
    setStatus('Demo image loaded with 2 watermark boxes (Gemini Sparkle + AI Stamp). Try "After (Clean)" or "Before / After"!');
  }

  // ---------------------------------------------------------------------------
  // Canvas Stage & Zoom Loupe Rendering
  // ---------------------------------------------------------------------------
  function scheduleCanvasRender() {
    if (renderScheduled) return;
    renderScheduled = true;
    requestAnimationFrame(() => {
      renderScheduled = false;
      renderStage();
      renderLoupe();
    });
  }

  function getHandleRects(box, handleSize) {
    const hs = handleSize;
    return [
      { key: 'nw', x: box.x, y: box.y, cursor: 'nwse-resize' },
      { key: 'ne', x: box.x + box.w, y: box.y, cursor: 'nesw-resize' },
      { key: 'sw', x: box.x, y: box.y + box.h, cursor: 'nesw-resize' },
      { key: 'se', x: box.x + box.w, y: box.y + box.h, cursor: 'nwse-resize' },
    ].map(h => ({ ...h, size: hs }));
  }

  function renderStage() {
    const item = getActiveItem();
    if (!item || !stageCanvas || !stageCtx) return;

    const w = item.width;
    const h = item.height;
    if (stageCanvas.width !== w || stageCanvas.height !== h) {
      stageCanvas.width = w;
      stageCanvas.height = h;
    }

    const ctx = stageCtx;
    ctx.clearRect(0, 0, w, h);

    if (state.viewMode === 'edit') {
      ctx.drawImage(item.origCanvas, 0, 0);
      drawOverlayBoxes(ctx, item);
    } else if (state.viewMode === 'after') {
      const clean = computeCleanCanvas(item);
      ctx.drawImage(clean, 0, 0);
    } else if (state.viewMode === 'split') {
      const clean = computeCleanCanvas(item);
      const splitX = Math.round(clamp(state.splitPos, 0, 1) * w);

      // Left half: Original
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, splitX, h);
      ctx.clip();
      ctx.drawImage(item.origCanvas, 0, 0);
      ctx.restore();

      // Right half: Cleaned
      ctx.save();
      ctx.beginPath();
      ctx.rect(splitX, 0, w - splitX, h);
      ctx.clip();
      ctx.drawImage(clean, 0, 0);
      ctx.restore();

      // Crisp split divider line + circular handle
      const scale = Math.max(1, Math.max(w, h) / 900);
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(2, 2.5 * scale);
      ctx.shadowColor = 'rgba(15, 23, 42, 0.45)';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(splitX, 0);
      ctx.lineTo(splitX, h);
      ctx.stroke();

      const handleR = Math.round(18 * scale);
      const cy = h / 2;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(splitX, cy, handleR, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#1d4ed8';
      ctx.lineWidth = Math.max(1.5, 2 * scale);
      ctx.stroke();

      // Left / Right chevrons inside handle
      const arr = handleR * 0.36;
      ctx.beginPath();
      ctx.moveTo(splitX - arr * 0.4, cy - arr);
      ctx.lineTo(splitX - arr * 1.15, cy);
      ctx.lineTo(splitX - arr * 0.4, cy + arr);
      ctx.moveTo(splitX + arr * 0.4, cy - arr);
      ctx.lineTo(splitX + arr * 1.15, cy);
      ctx.lineTo(splitX + arr * 0.4, cy + arr);
      ctx.stroke();

      // Corner labels
      drawPillLabel(ctx, 14 * scale, 14 * scale, 'ORIGINAL', '#0f172a', '#ffffff', scale);
      const cleanLabelW = 104 * scale;
      drawPillLabel(ctx, Math.max(14 * scale, w - cleanLabelW - 14 * scale), 14 * scale, 'CLEANED', '#1d4ed8', '#ffffff', scale);
      ctx.restore();
    }
  }

  function drawPillLabel(ctx, x, y, text, bg, fg, scale) {
    const fontSize = Math.round(13 * scale);
    ctx.font = `700 ${fontSize}px Inter, Arial, sans-serif`;
    const padX = Math.round(10 * scale);
    const pillH = Math.round(26 * scale);
    const tw = ctx.measureText(text).width;
    const pillW = tw + padX * 2;
    ctx.fillStyle = bg;
    ctx.globalAlpha = 0.88;
    roundRectPath(ctx, x, y, pillW, pillH, pillH / 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = fg;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(text, x + padX, y + pillH / 2 + 0.5);
  }

  function drawOverlayBoxes(ctx, item) {
    const rect = stageCanvas.getBoundingClientRect();
    const displayScale = rect.width > 0 ? item.width / rect.width : 1;
    const lw = Math.max(1.5, 2 * displayScale);
    const handleSize = Math.max(8, 11 * displayScale);
    const fontSize = Math.max(10, Math.min(22, Math.round(11.5 * displayScale)));

    // If selected box uses Clone Patch, draw its source sample box + connector line
    const sel = getSelectedBox(item);
    if (sel && sel.enabled && sel.mode === 'clone') {
      const sx = clamp(sel.x + (sel.cloneOffsetX || 0), 0, Math.max(0, item.width - sel.w));
      const sy = clamp(sel.y + (sel.cloneOffsetY || 0), 0, Math.max(0, item.height - sel.h));
      ctx.save();
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = lw;
      ctx.setLineDash([6 * displayScale, 4 * displayScale]);
      ctx.beginPath();
      ctx.moveTo(sx + sel.w / 2, sy + sel.h / 2);
      ctx.lineTo(sel.x + sel.w / 2, sel.y + sel.h / 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(217, 119, 6, 0.14)';
      ctx.fillRect(sx, sy, sel.w, sel.h);
      ctx.strokeRect(sx, sy, sel.w, sel.h);
      ctx.setLineDash([]);
      ctx.font = `700 ${fontSize}px Inter, Arial, sans-serif`;
      const tag = 'Clone Source';
      const tw = ctx.measureText(tag).width + 10 * displayScale;
      const th = fontSize + 6 * displayScale;
      const ty = sy - th - 4 * displayScale >= 0 ? sy - th - 4 * displayScale : sy + 4 * displayScale;
      ctx.fillStyle = '#d97706';
      ctx.fillRect(sx, ty, tw, th);
      ctx.fillStyle = '#ffffff';
      ctx.textBaseline = 'middle';
      ctx.fillText(tag, sx + 5 * displayScale, ty + th / 2);
      ctx.restore();
    }

    for (let i = 0; i < item.boxes.length; i++) {
      const box = item.boxes[i];
      const isSelected = box.id === item.selectedBoxId;
      const color = (MODE_META[box.mode] && MODE_META[box.mode].color) || '#1d4ed8';

      ctx.save();
      if (!box.enabled) {
        ctx.fillStyle = 'rgba(100, 116, 139, 0.14)';
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.7)';
        ctx.setLineDash([5 * displayScale, 4 * displayScale]);
      } else {
        ctx.fillStyle = isSelected ? 'rgba(29, 78, 216, 0.16)' : 'rgba(29, 78, 216, 0.08)';
        if (box.mode === 'delogo') ctx.fillStyle = isSelected ? 'rgba(13, 148, 136, 0.16)' : 'rgba(13, 148, 136, 0.09)';
        if (box.mode === 'blur') ctx.fillStyle = isSelected ? 'rgba(124, 58, 237, 0.16)' : 'rgba(124, 58, 237, 0.09)';
        if (box.mode === 'clone') ctx.fillStyle = isSelected ? 'rgba(217, 119, 6, 0.16)' : 'rgba(217, 119, 6, 0.09)';
        ctx.strokeStyle = color;
      }

      ctx.lineWidth = isSelected ? lw * 1.35 : lw;
      ctx.fillRect(box.x, box.y, box.w, box.h);
      ctx.strokeRect(box.x, box.y, box.w, box.h);
      ctx.setLineDash([]);

      // Box index + mode tag
      const tagText = `#${i + 1} ${box.enabled ? MODE_META[box.mode].label : 'OFF'}`;
      ctx.font = `700 ${fontSize}px Inter, Arial, sans-serif`;
      const tw = ctx.measureText(tagText).width + 10 * displayScale;
      const th = fontSize + 7 * displayScale;
      const ty = box.y - th - 3 * displayScale >= 0 ? box.y - th - 3 * displayScale : box.y + 2 * displayScale;
      const tx = clamp(box.x, 0, Math.max(0, item.width - tw));
      ctx.fillStyle = box.enabled ? color : '#64748b';
      roundRectPath(ctx, tx, ty, tw, th, 4 * displayScale);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillText(tagText, tx + 5 * displayScale, ty + th / 2 + 0.5);

      // Corner resize handles on selected box
      if (isSelected) {
        const handles = getHandleRects(box, handleSize);
        for (const h of handles) {
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = color;
          ctx.lineWidth = lw;
          ctx.fillRect(h.x - h.size / 2, h.y - h.size / 2, h.size, h.size);
          ctx.strokeRect(h.x - h.size / 2, h.y - h.size / 2, h.size, h.size);
        }
      }
      ctx.restore();
    }

    // In-progress new box rubberband
    if (dragState && dragState.type === 'draw') {
      const rx = Math.min(dragState.startX, dragState.curX);
      const ry = Math.min(dragState.startY, dragState.curY);
      const rw = Math.abs(dragState.curX - dragState.startX);
      const rh = Math.abs(dragState.curY - dragState.startY);
      ctx.save();
      ctx.fillStyle = 'rgba(29, 78, 216, 0.16)';
      ctx.strokeStyle = '#1d4ed8';
      ctx.lineWidth = lw * 1.2;
      ctx.setLineDash([5 * displayScale, 3 * displayScale]);
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.restore();
    }
  }

  function renderLoupe() {
    const item = getActiveItem();
    const box = getSelectedBox(item);
    if (!item || !box || !loupeOrigCanvas || !loupeCleanCanvas) return;

    const clean = computeCleanCanvas(item);
    const pad = Math.max(12, Math.round(Math.max(box.w, box.h) * 0.22));
    const sx = Math.max(0, Math.round(box.x - pad));
    const sy = Math.max(0, Math.round(box.y - pad));
    const sx2 = Math.min(item.width, Math.round(box.x + box.w + pad));
    const sy2 = Math.min(item.height, Math.round(box.y + box.h + pad));
    const sw = Math.max(1, sx2 - sx);
    const sh = Math.max(1, sy2 - sy);

    const drawTo = (target, source) => {
      const zoom = clamp(Number(state.loupeZoom) || 4, 2, 8);
      const dw = Math.max(120, Math.min(480, Math.round(sw * zoom)));
      const dh = Math.max(90, Math.min(360, Math.round(sh * zoom)));
      if (target.width !== dw || target.height !== dh) {
        target.width = dw;
        target.height = dh;
      }
      const ctx = target.getContext('2d');
      ctx.clearRect(0, 0, dw, dh);
      ctx.imageSmoothingEnabled = zoom < 5;
      ctx.drawImage(source, sx, sy, sw, sh, 0, 0, dw, dh);

      // Draw subtle hairline showing box bounds inside loupe
      const scaleX = dw / sw;
      const scaleY = dh / sh;
      ctx.save();
      ctx.strokeStyle = 'rgba(29, 78, 216, 0.45)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(
        (box.x - sx) * scaleX,
        (box.y - sy) * scaleY,
        box.w * scaleX,
        box.h * scaleY
      );
      ctx.restore();
    };

    drawTo(loupeOrigCanvas, item.origCanvas);
    drawTo(loupeCleanCanvas, clean);
  }

  // ---------------------------------------------------------------------------
  // Canvas Pointer Interaction (Draw, Move, Resize, Split Slider)
  // ---------------------------------------------------------------------------
  function canvasPointFromEvent(e) {
    const rect = stageCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 0, y: 0, displayScale: 1 };
    const sx = stageCanvas.width / rect.width;
    const sy = stageCanvas.height / rect.height;
    return {
      x: clamp((e.clientX - rect.left) * sx, 0, stageCanvas.width),
      y: clamp((e.clientY - rect.top) * sy, 0, stageCanvas.height),
      displayScale: Math.max(sx, sy),
    };
  }

  function hitTestBox(item, pt) {
    const sel = getSelectedBox(item);
    const hitPad = Math.max(10, 14 * pt.displayScale);

    // Check resize handles on selected box first
    if (sel) {
      const handles = getHandleRects(sel, hitPad);
      for (const h of handles) {
        if (Math.abs(pt.x - h.x) <= hitPad && Math.abs(pt.y - h.y) <= hitPad) {
          return { type: 'resize', box: sel, handle: h.key, cursor: h.cursor };
        }
      }
    }

    // Check box bodies (topmost last-drawn first)
    for (let i = item.boxes.length - 1; i >= 0; i--) {
      const b = item.boxes[i];
      if (pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h) {
        return { type: 'move', box: b, cursor: 'move' };
      }
    }
    return null;
  }

  function bindCanvasEvents() {
    if (!stageCanvas) return;

    stageCanvas.addEventListener('pointerdown', e => {
      const item = getActiveItem();
      if (!item) return;
      if (e.button !== undefined && e.button !== 0) return;

      const pt = canvasPointFromEvent(e);

      if (state.viewMode === 'split') {
        dragState = { type: 'split' };
        state.splitPos = clamp(pt.x / item.width, 0, 1);
        syncSplitSlider();
        stageCanvas.setPointerCapture(e.pointerId);
        scheduleCanvasRender();
        return;
      }

      if (state.viewMode !== 'edit') return;

      const hit = hitTestBox(item, pt);
      stageCanvas.setPointerCapture(e.pointerId);

      if (hit) {
        item.selectedBoxId = hit.box.id;
        pushHistory(item);
        dragState = {
          type: hit.type,
          boxId: hit.box.id,
          handle: hit.handle,
          startX: pt.x,
          startY: pt.y,
          origBox: { ...hit.box },
        };
        updateSidebarAndLoupe();
        scheduleCanvasRender();
      } else {
        dragState = {
          type: 'draw',
          startX: pt.x,
          startY: pt.y,
          curX: pt.x,
          curY: pt.y,
        };
        scheduleCanvasRender();
      }
    });

    stageCanvas.addEventListener('pointermove', e => {
      const item = getActiveItem();
      if (!item) return;
      const pt = canvasPointFromEvent(e);

      if (!dragState) {
        if (state.viewMode === 'edit') {
          const hit = hitTestBox(item, pt);
          stageCanvas.style.cursor = hit ? hit.cursor : 'crosshair';
        } else if (state.viewMode === 'split') {
          stageCanvas.style.cursor = 'ew-resize';
        } else {
          stageCanvas.style.cursor = 'default';
        }
        return;
      }

      if (dragState.type === 'split') {
        state.splitPos = clamp(pt.x / item.width, 0, 1);
        syncSplitSlider();
        scheduleCanvasRender();
        return;
      }

      if (dragState.type === 'draw') {
        dragState.curX = pt.x;
        dragState.curY = pt.y;
        scheduleCanvasRender();
        return;
      }

      const box = item.boxes.find(b => b.id === dragState.boxId);
      if (!box) return;
      const dx = pt.x - dragState.startX;
      const dy = pt.y - dragState.startY;
      const ob = dragState.origBox;

      if (dragState.type === 'move') {
        box.x = clamp(Math.round(ob.x + dx), 0, Math.max(0, item.width - box.w));
        box.y = clamp(Math.round(ob.y + dy), 0, Math.max(0, item.height - box.h));
      } else if (dragState.type === 'resize') {
        let nx = ob.x;
        let ny = ob.y;
        let nw = ob.w;
        let nh = ob.h;
        if (dragState.handle.includes('e')) nw = clamp(Math.round(ob.w + dx), MIN_BOX_SIZE, item.width - ob.x);
        if (dragState.handle.includes('s')) nh = clamp(Math.round(ob.h + dy), MIN_BOX_SIZE, item.height - ob.y);
        if (dragState.handle.includes('w')) {
          const maxShift = ob.w - MIN_BOX_SIZE;
          const shift = clamp(Math.round(dx), -ob.x, maxShift);
          nx = ob.x + shift;
          nw = ob.w - shift;
        }
        if (dragState.handle.includes('n')) {
          const maxShift = ob.h - MIN_BOX_SIZE;
          const shift = clamp(Math.round(dy), -ob.y, maxShift);
          ny = ob.y + shift;
          nh = ob.h - shift;
        }
        box.x = nx;
        box.y = ny;
        box.w = nw;
        box.h = nh;
      }

      invalidateClean(item);
      syncCoordInputs(box);
      scheduleCanvasRender();
    });

    const finishDrag = e => {
      if (!dragState) return;
      const item = getActiveItem();
      const finished = dragState;
      dragState = null;

      try {
        if (e && e.pointerId !== undefined) stageCanvas.releasePointerCapture(e.pointerId);
      } catch {}

      if (finished.type === 'draw' && item) {
        const rx = Math.min(finished.startX, finished.curX);
        const ry = Math.min(finished.startY, finished.curY);
        const rw = Math.abs(finished.curX - finished.startX);
        const rh = Math.abs(finished.curY - finished.startY);
        if (rw >= MIN_BOX_SIZE && rh >= MIN_BOX_SIZE) {
          pushHistory(item);
          const created = createDefaultBox({
            label: `Box ${item.boxes.length + 1}`,
            x: rx,
            y: ry,
            w: rw,
            h: rh,
            mode: 'unblend',
            unblendMask: 'auto',
            strength: 1.0,
            feather: 3,
          }, item.width, item.height);
          item.boxes.push(created);
          item.selectedBoxId = created.id;
          invalidateClean(item);
          renderApp();
          setStatus(`Added ${created.w}×${created.h} px box.`);
          return;
        }
      } else if (item && (finished.type === 'move' || finished.type === 'resize')) {
        updateSidebarAndLoupe();
      }
      scheduleCanvasRender();
    };

    stageCanvas.addEventListener('pointerup', finishDrag);
    stageCanvas.addEventListener('pointercancel', finishDrag);
  }

  function syncSplitSlider() {
    const slider = document.getElementById('iwr-split-range');
    const readout = document.getElementById('iwr-split-pct');
    if (slider) slider.value = String(Math.round(state.splitPos * 100));
    if (readout) readout.textContent = `${Math.round(state.splitPos * 100)}%`;
  }

  function syncCoordInputs(box) {
    const map = { 'iwr-cx': box.x, 'iwr-cy': box.y, 'iwr-cw': box.w, 'iwr-ch': box.h };
    for (const [id, val] of Object.entries(map)) {
      const inp = document.getElementById(id);
      if (inp && document.activeElement !== inp) inp.value = String(Math.round(val));
    }
  }

  function updateSidebarAndLoupe() {
    const item = getActiveItem();
    if (!item) return;
    // Update box sub-labels without full teardown
    for (const box of item.boxes) {
      const sub = document.querySelector(`[data-box-sub="${box.id}"]`);
      if (sub) sub.textContent = `${MODE_META[box.mode].label} · ${box.w}×${box.h} @ ${box.x},${box.y}`;
    }
    const sel = getSelectedBox(item);
    if (sel) syncCoordInputs(sel);
    renderLoupe();
  }

  // ---------------------------------------------------------------------------
  // Box Actions
  // ---------------------------------------------------------------------------
  function applyPreset(presetId) {
    const item = getActiveItem();
    if (!item) return;
    pushHistory(item);
    const box = buildPresetBox(presetId, item.width, item.height);
    item.boxes.push(box);
    item.selectedBoxId = box.id;
    invalidateClean(item);
    renderApp();
    setStatus(`Added "${box.label}" preset (${box.w}×${box.h} px).`);
  }

  function undoActive() {
    const item = getActiveItem();
    if (!item || !item.history.length) return;
    item.boxes = item.history.pop();
    if (!item.boxes.some(b => b.id === item.selectedBoxId)) {
      item.selectedBoxId = item.boxes[0] ? item.boxes[0].id : null;
    }
    invalidateClean(item);
    renderApp();
    setStatus('Undid last change.');
  }

  function deleteBox(boxId) {
    const item = getActiveItem();
    if (!item) return;
    const idx = item.boxes.findIndex(b => b.id === boxId);
    if (idx === -1) return;
    pushHistory(item);
    item.boxes.splice(idx, 1);
    if (item.selectedBoxId === boxId) {
      item.selectedBoxId = item.boxes[Math.min(idx, item.boxes.length - 1)]?.id ?? null;
    }
    invalidateClean(item);
    renderApp();
    setStatus('Removed watermark box.');
  }

  function duplicateBox(boxId) {
    const item = getActiveItem();
    if (!item) return;
    const src = item.boxes.find(b => b.id === boxId);
    if (!src) return;
    pushHistory(item);
    const shift = Math.min(24, Math.max(10, Math.round(Math.min(item.width, item.height) * 0.03)));
    const copy = createDefaultBox({
      ...src,
      label: `${src.label} Copy`,
      x: clamp(src.x + shift, 0, Math.max(0, item.width - src.w)),
      y: clamp(src.y + shift, 0, Math.max(0, item.height - src.h)),
    }, item.width, item.height);
    item.boxes.push(copy);
    item.selectedBoxId = copy.id;
    invalidateClean(item);
    renderApp();
    setStatus(`Duplicated "${src.label}".`);
  }

  function toggleBox(boxId) {
    const item = getActiveItem();
    if (!item) return;
    const box = item.boxes.find(b => b.id === boxId);
    if (!box) return;
    pushHistory(item);
    box.enabled = !box.enabled;
    invalidateClean(item);
    renderApp();
  }

  async function clearAllBoxes() {
    const item = getActiveItem();
    if (!item || !item.boxes.length) return;
    const ok = await openConfirm(
      'Clear all watermark boxes?',
      `Remove all ${item.boxes.length} box${item.boxes.length === 1 ? '' : 'es'} from "${item.name}"? You can still press Undo (Ctrl+Z) afterwards.`,
      'Clear All'
    );
    if (!ok) return;
    pushHistory(item);
    item.boxes = [];
    item.selectedBoxId = null;
    invalidateClean(item);
    renderApp();
    setStatus('Cleared all boxes.');
  }

  function applyBoxesToAllImages() {
    const active = getActiveItem();
    if (!active || state.items.length < 2) return;
    let count = 0;
    for (const target of state.items) {
      if (target.id === active.id) continue;
      pushHistory(target);
      const sx = target.width / active.width;
      const sy = target.height / active.height;
      target.boxes = active.boxes.map(b => createDefaultBox({
        ...b,
        x: b.x * sx,
        y: b.y * sy,
        w: b.w * sx,
        h: b.h * sy,
        cloneOffsetX: b.cloneOffsetX * sx,
        cloneOffsetY: b.cloneOffsetY * sy,
      }, target.width, target.height));
      target.selectedBoxId = target.boxes[0] ? target.boxes[0].id : null;
      invalidateClean(target);
      count++;
    }
    renderApp();
    setStatus(`Copied ${active.boxes.length} box${active.boxes.length === 1 ? '' : 'es'} proportionally to ${count} other image${count === 1 ? '' : 's'}.`);
  }

  function removeBatchItem(itemId) {
    const idx = state.items.findIndex(it => it.id === itemId);
    if (idx === -1) return;
    state.items.splice(idx, 1);
    if (state.activeId === itemId) {
      const next = state.items[Math.min(idx, state.items.length - 1)];
      state.activeId = next ? next.id : null;
    }
    renderApp();
  }

  // ---------------------------------------------------------------------------
  // Export Handlers
  // ---------------------------------------------------------------------------
  function setProgress(pct) {
    const wrap = document.getElementById('iwr-progress-wrap');
    const bar = document.getElementById('iwr-progress-bar');
    if (!wrap || !bar) return;
    if (pct === null) {
      wrap.hidden = true;
      bar.style.width = '0%';
    } else {
      wrap.hidden = false;
      bar.style.width = `${clamp(Math.round(pct), 0, 100)}%`;
    }
  }

  async function downloadCurrentImage() {
    const item = getActiveItem();
    if (!item || state.busy) return;
    state.busy = true;
    try {
      const clean = computeCleanCanvas(item);
      const blob = await canvasToBlob(clean, state.exportFormat, state.exportQuality);
      const ext = EXT_BY_MIME[state.exportFormat] || 'png';
      const outName = `${baseName(item.name)}-clean.${ext}`;
      triggerDownload(blob, outName);
      setStatus(`Downloaded ${outName} (${Math.max(1, Math.round(blob.size / 1024))} KB).`);
    } catch (err) {
      setStatus(err.message || 'Export failed.', true);
    } finally {
      state.busy = false;
    }
  }

  async function downloadBatchZip() {
    if (!state.items.length || state.busy) return;
    state.busy = true;
    setProgress(0);
    try {
      const ext = EXT_BY_MIME[state.exportFormat] || 'png';
      const usedNames = new Set();
      const entries = [];

      for (let i = 0; i < state.items.length; i++) {
        const item = state.items[i];
        const clean = computeCleanCanvas(item);
        const blob = await canvasToBlob(clean, state.exportFormat, state.exportQuality);
        const bytes = new Uint8Array(await blob.arrayBuffer());
        const fileName = makeUniqueName(`${baseName(item.name)}-clean.${ext}`, usedNames);
        entries.push({ name: fileName, data: bytes });
        setProgress(((i + 1) / state.items.length) * 90);
        // Yield briefly to keep UI responsive on large batches
        await new Promise(r => setTimeout(r, 0));
      }

      const zipBytes = buildZipBytes(entries);
      const zipBlob = new Blob([zipBytes], { type: 'application/zip' });
      const zipName = `shreedesk-clean-images-${entries.length}.zip`;
      triggerDownload(zipBlob, zipName);
      setProgress(100);
      setStatus(`Downloaded ${zipName} (${entries.length} image${entries.length === 1 ? '' : 's'}, ${(zipBlob.size / 1024).toFixed(0)} KB).`);
    } catch (err) {
      setStatus(err.message || 'ZIP export failed.', true);
    } finally {
      state.busy = false;
      setTimeout(() => setProgress(null), 900);
    }
  }

  async function downloadBatchIndividual() {
    if (!state.items.length || state.busy) return;
    state.busy = true;
    setProgress(0);
    try {
      const ext = EXT_BY_MIME[state.exportFormat] || 'png';
      const usedNames = new Set();
      for (let i = 0; i < state.items.length; i++) {
        const item = state.items[i];
        const clean = computeCleanCanvas(item);
        const blob = await canvasToBlob(clean, state.exportFormat, state.exportQuality);
        const fileName = makeUniqueName(`${baseName(item.name)}-clean.${ext}`, usedNames);
        triggerDownload(blob, fileName);
        setProgress(((i + 1) / state.items.length) * 100);
        if (i < state.items.length - 1) {
          await new Promise(r => setTimeout(r, 240));
        }
      }
      setStatus(`Triggered ${state.items.length} individual download${state.items.length === 1 ? '' : 's'}.`);
    } catch (err) {
      setStatus(err.message || 'Batch download failed.', true);
    } finally {
      state.busy = false;
      setTimeout(() => setProgress(null), 900);
    }
  }

  // ---------------------------------------------------------------------------
  // UI Construction (100% DOM APIs — safe against XSS, strict CSP compliant)
  // ---------------------------------------------------------------------------
  function buildHiddenInput() {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.id = 'iwr-file-input';
    inp.name = 'iwr-file-input';
    inp.accept = 'image/png,image/jpeg,image/webp';
    inp.multiple = true;
    inp.className = 'iwr-hidden-input';
    inp.setAttribute('aria-label', 'Upload PNG, JPG, or WebP images');
    const fLbl = document.createElement('label');
    fLbl.htmlFor = 'iwr-file-input';
    fLbl.className = 'sr';
    fLbl.textContent = 'Upload images';
    inp.addEventListener('change', () => {
      if (inp.files && inp.files.length) addFiles(inp.files);
      inp.value = '';
    });
    fileInputEl = inp;
    const frag = document.createDocumentFragment();
    frag.append(fLbl, inp);
    return frag;
  }

  function wireDropTarget(target) {
    target.addEventListener('dragover', e => {
      if (e.dataTransfer && e.dataTransfer.types.includes('Files')) {
        e.preventDefault();
        e.stopPropagation();
        target.classList.add('is-dragover');
      }
    });
    target.addEventListener('dragleave', e => {
      if (!target.contains(e.relatedTarget)) target.classList.remove('is-dragover');
    });
    target.addEventListener('drop', e => {
      if (!e.dataTransfer || !e.dataTransfer.files || !e.dataTransfer.files.length) return;
      e.preventDefault();
      e.stopPropagation();
      target.classList.remove('is-dragover');
      addFiles(e.dataTransfer.files);
    });
  }

  function renderEmptyState() {
    const drop = makeEl('div', 'iwr-empty drop-pro');
    drop.tabIndex = 0;
    drop.setAttribute('role', 'button');
    drop.setAttribute('aria-label', 'Upload images by clicking, dropping, or pressing Ctrl+V');

    const icon = makeEl('div', 'iwr-empty-icon');
    icon.appendChild(makeSvg([
      { tag: 'rect', x: 3, y: 3, width: 18, height: 18, rx: 2, ry: 2 },
      { tag: 'circle', cx: 8.5, cy: 8.5, r: 1.5 },
      { d: 'm21 15-5-5L5 21' },
    ]));
    drop.appendChild(icon);

    drop.appendChild(makeEl('h2', '', 'Drop images here to remove visible watermarks'));
    const p = makeEl('p', '');
    p.append('Supports single or batch ');
    p.appendChild(makeEl('strong', '', 'PNG, JPG & WebP'));
    p.append('. You can also paste any screenshot with ');
    p.appendChild(makeEl('span', 'iwr-kbd', 'Ctrl+V'));
    p.append('. Zero server uploads.');
    drop.appendChild(p);

    const actions = makeEl('div', 'iwr-empty-actions');
    const pickBtn = makeEl('button', 'iwr-btn-primary', 'Select Images');
    pickBtn.type = 'button';
    pickBtn.addEventListener('click', e => {
      e.stopPropagation();
      fileInputEl && fileInputEl.click();
    });

    const demoBtn = makeEl('button', '', 'Try Demo Image');
    demoBtn.type = 'button';
    demoBtn.addEventListener('click', e => {
      e.stopPropagation();
      loadDemoImage();
    });

    actions.append(pickBtn, demoBtn);
    drop.appendChild(actions);

    drop.addEventListener('click', () => fileInputEl && fileInputEl.click());
    drop.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInputEl && fileInputEl.click();
      }
    });
    wireDropTarget(drop);

    return drop;
  }

  function renderStudio(item) {
    const root = makeEl('div', 'iwr-studio');

    // Top bar
    const topbar = makeEl('div', 'iwr-topbar');
    const topLeft = makeEl('div', 'iwr-topbar-left');

    const seg = makeEl('div', 'iwr-seg');
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', 'Preview mode');
    for (const [id, label] of [
      ['edit', 'Edit Boxes'],
      ['after', 'After (Clean)'],
      ['split', 'Before / After'],
    ]) {
      const btn = makeEl('button', '', label);
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(state.viewMode === id));
      btn.addEventListener('click', () => {
        state.viewMode = id;
        renderApp();
      });
      seg.appendChild(btn);
    }
    topLeft.appendChild(seg);

    const undoBtn = makeEl('button', '');
    undoBtn.type = 'button';
    undoBtn.disabled = !item.history.length;
    undoBtn.title = 'Undo last edit (Ctrl+Z)';
    undoBtn.append(makeSvg([{ d: 'M3 7v6h6' }, { d: 'M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13' }]), 'Undo');
    undoBtn.addEventListener('click', undoActive);
    topLeft.appendChild(undoBtn);

    const clearBtn = makeEl('button', 'iwr-btn-danger-ghost');
    clearBtn.type = 'button';
    clearBtn.disabled = !item.boxes.length;
    clearBtn.append('Clear All');
    clearBtn.addEventListener('click', clearAllBoxes);
    topLeft.appendChild(clearBtn);

    const topRight = makeEl('div', 'iwr-topbar-right');
    const demoBtn = makeEl('button', '', 'Demo Image');
    demoBtn.type = 'button';
    demoBtn.addEventListener('click', loadDemoImage);

    const addBtn = makeEl('button', 'iwr-btn-soft');
    addBtn.type = 'button';
    addBtn.append(makeSvg([{ d: 'M12 5v14' }, { d: 'M5 12h14' }]), 'Add Images');
    addBtn.addEventListener('click', () => fileInputEl && fileInputEl.click());
    topRight.append(demoBtn, addBtn);

    topbar.append(topLeft, topRight);
    root.appendChild(topbar);

    // Batch thumbnail strip
    const strip = makeEl('div', 'iwr-batch-strip');
    strip.setAttribute('aria-label', 'Loaded images');
    for (const it of state.items) {
      const card = makeEl('div', `iwr-thumb${it.id === item.id ? ' is-active' : ''}`);
      card.setAttribute('role', 'button');
      card.tabIndex = 0;
      card.title = `${it.name} (${it.width}×${it.height})`;

      const img = document.createElement('img');
      img.src = it.thumbUrl;
      img.alt = it.name;
      card.appendChild(img);

      const enabledCount = it.boxes.filter(b => b.enabled).length;
      if (enabledCount > 0) {
        card.appendChild(makeEl('span', 'iwr-thumb-badge', String(enabledCount)));
      }

      const rm = makeEl('button', 'iwr-thumb-rm', '×');
      rm.type = 'button';
      rm.setAttribute('aria-label', `Remove ${it.name}`);
      rm.addEventListener('click', e => {
        e.stopPropagation();
        removeBatchItem(it.id);
      });
      card.appendChild(rm);

      card.appendChild(makeEl('span', 'iwr-thumb-name', it.name));

      const selectThis = () => {
        state.activeId = it.id;
        renderApp();
      };
      card.addEventListener('click', selectThis);
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectThis();
        }
      });
      strip.appendChild(card);
    }

    const addThumb = makeEl('button', 'iwr-thumb-add');
    addThumb.type = 'button';
    addThumb.append(makeSvg([{ d: 'M12 5v14' }, { d: 'M5 12h14' }]), 'Add More');
    addThumb.addEventListener('click', () => fileInputEl && fileInputEl.click());
    strip.appendChild(addThumb);
    root.appendChild(strip);

    // Main 2-column grid
    const grid = makeEl('div', 'iwr-grid');

    // LEFT: Stage + Split slider + Presets + Zoom Loupe
    const stageCol = makeEl('div', 'iwr-stage-col');

    const stageWrap = makeEl('div', 'iwr-stage-wrap drop-pro');
    const canvasFrame = makeEl('div', 'iwr-canvas-frame');
    stageCanvas = document.createElement('canvas');
    stageCanvas.className = `iwr-stage-canvas${state.viewMode === 'after' ? ' is-readonly' : state.viewMode === 'split' ? ' is-split' : ''}`;
    stageCanvas.setAttribute('aria-label', 'Interactive watermark editor canvas');
    stageCtx = stageCanvas.getContext('2d');
    canvasFrame.appendChild(stageCanvas);
    stageWrap.appendChild(canvasFrame);
    wireDropTarget(stageWrap);
    bindCanvasEvents();
    stageCol.appendChild(stageWrap);

    if (state.viewMode === 'split') {
      const splitBar = makeEl('div', 'iwr-split-bar');
      splitBar.appendChild(makeEl('span', '', 'Original'));
      const sLbl = document.createElement('label');
      sLbl.htmlFor = 'iwr-split-range';
      sLbl.className = 'sr';
      sLbl.textContent = 'Before and after split position';
      const slider = document.createElement('input');
      slider.type = 'range';
      slider.id = 'iwr-split-range';
      slider.name = 'iwr-split-range';
      slider.min = '0';
      slider.max = '100';
      slider.value = String(Math.round(state.splitPos * 100));
      slider.setAttribute('aria-label', 'Before and after split slider');
      splitBar.appendChild(sLbl);
      slider.addEventListener('input', () => {
        state.splitPos = Number(slider.value) / 100;
        const pctEl = document.getElementById('iwr-split-pct');
        if (pctEl) pctEl.textContent = `${slider.value}%`;
        scheduleCanvasRender();
      });
      splitBar.appendChild(slider);
      splitBar.appendChild(makeEl('span', '', 'Cleaned'));
      const pct = makeEl('span', 'iwr-meta-tag', `${Math.round(state.splitPos * 100)}%`);
      pct.id = 'iwr-split-pct';
      splitBar.appendChild(pct);
      stageCol.appendChild(splitBar);
    }

    const hintRow = makeEl('div', 'iwr-stage-hint');
    const hintText = state.viewMode === 'edit'
      ? 'Drag on image to draw a new box · Drag box to move · Drag corners to resize · Delete removes selected box'
      : state.viewMode === 'split'
        ? 'Drag anywhere across the image or use the slider above to compare Original vs Cleaned'
        : 'Previewing cleaned output — switch back to Edit Boxes to adjust regions';
    hintRow.appendChild(makeEl('span', '', hintText));
    hintRow.appendChild(makeEl('span', 'iwr-meta-tag', `${item.name} · ${item.width}×${item.height} px`));
    stageCol.appendChild(hintRow);

    // Quick Presets Card
    const presetsCard = makeEl('div', 'iwr-card');
    const pHead = makeEl('div', 'iwr-card-head');
    pHead.appendChild(makeEl('h3', '', 'Quick Presets'));
    pHead.appendChild(makeEl('small', '', 'Auto-scaled to image resolution'));
    presetsCard.appendChild(pHead);

    const pGrid = makeEl('div', 'iwr-preset-grid');
    for (const preset of PRESETS) {
      const btn = makeEl('button', 'iwr-preset-btn', preset.label);
      btn.type = 'button';
      btn.addEventListener('click', () => applyPreset(preset.id));
      pGrid.appendChild(btn);
    }
    presetsCard.appendChild(pGrid);
    stageCol.appendChild(presetsCard);

    // Side-by-Side Zoom Loupe Card
    const loupeCard = makeEl('div', 'iwr-card');
    const lHead = makeEl('div', 'iwr-card-head');
    lHead.appendChild(makeEl('h3', '', 'Side-by-Side Zoom Loupe'));

    const zoomSelect = document.createElement('select');
    zoomSelect.id = 'iwr-zoom-select';
    zoomSelect.name = 'iwr-zoom-select';
    zoomSelect.className = 'iwr-zoom-select';
    zoomSelect.setAttribute('aria-label', 'Zoom loupe magnification');
    for (const z of [2, 3, 4, 6]) {
      const opt = document.createElement('option');
      opt.value = String(z);
      opt.textContent = `${z}× Zoom`;
      if (state.loupeZoom === z) opt.selected = true;
      zoomSelect.appendChild(opt);
    }
    zoomSelect.addEventListener('change', () => {
      state.loupeZoom = Number(zoomSelect.value) || 4;
      renderLoupe();
    });
    const zLbl = document.createElement('label');
    zLbl.htmlFor = 'iwr-zoom-select';
    zLbl.className = 'sr';
    zLbl.textContent = 'Zoom magnification';
    lHead.append(zLbl, zoomSelect);
    loupeCard.appendChild(lHead);

    const selBox = getSelectedBox(item);
    if (selBox) {
      const lGrid = makeEl('div', 'iwr-loupe-grid');

      const origBox = makeEl('div', 'iwr-loupe-box');
      const oLbl = makeEl('div', 'iwr-loupe-label');
      oLbl.appendChild(makeEl('span', '', 'Original'));
      oLbl.appendChild(makeEl('span', '', `${selBox.w}×${selBox.h} px`));
      loupeOrigCanvas = document.createElement('canvas');
      loupeOrigCanvas.className = 'iwr-loupe-canvas';
      origBox.append(oLbl, loupeOrigCanvas);

      const cleanBox = makeEl('div', 'iwr-loupe-box');
      const cLbl = makeEl('div', 'iwr-loupe-label is-clean');
      cLbl.appendChild(makeEl('span', '', 'Cleaned'));
      cLbl.appendChild(makeEl('span', '', MODE_META[selBox.mode].label));
      loupeCleanCanvas = document.createElement('canvas');
      loupeCleanCanvas.className = 'iwr-loupe-canvas';
      cleanBox.append(cLbl, loupeCleanCanvas);

      lGrid.append(origBox, cleanBox);
      loupeCard.appendChild(lGrid);
    } else {
      loupeOrigCanvas = null;
      loupeCleanCanvas = null;
      loupeCard.appendChild(makeEl('div', 'iwr-loupe-empty', 'Draw or pick a preset box to compare Original vs Cleaned pixels side by side.'));
    }
    stageCol.appendChild(loupeCard);

    // RIGHT: Sidebar (Boxes List, Selected Box Inspector, Export Panel)
    const sideCol = makeEl('div', 'iwr-side-col');

    // Boxes List Card
    const listCard = makeEl('div', 'iwr-card');
    const listHead = makeEl('div', 'iwr-card-head');
    listHead.appendChild(makeEl('h3', '', `Watermark Boxes (${item.boxes.length})`));
    if (state.items.length > 1 && item.boxes.length > 0) {
      const syncBtn = makeEl('button', 'iwr-preset-btn', 'Apply to All');
      syncBtn.type = 'button';
      syncBtn.title = 'Copy current boxes proportionally to every image in the batch';
      syncBtn.addEventListener('click', applyBoxesToAllImages);
      listHead.appendChild(syncBtn);
    }
    listCard.appendChild(listHead);

    if (!item.boxes.length) {
      listCard.appendChild(makeEl('div', 'iwr-empty-boxes', 'No boxes yet. Click a preset or drag on the image.'));
    } else {
      const boxList = makeEl('div', 'iwr-box-list');
      item.boxes.forEach((box, idx) => {
        const row = makeEl('div', `iwr-box-item${box.id === item.selectedBoxId ? ' is-selected' : ''}${!box.enabled ? ' is-off' : ''}`);
        row.addEventListener('click', () => {
          item.selectedBoxId = box.id;
          renderApp();
        });

        const info = makeEl('div', 'iwr-box-info');
        const title = makeEl('div', 'iwr-box-title');
        title.appendChild(makeEl('span', `iwr-dot is-${box.mode}`));
        title.appendChild(makeEl('span', '', `${idx + 1}. ${box.label}`));
        const sub = makeEl('span', 'iwr-box-sub', `${MODE_META[box.mode].label} · ${box.w}×${box.h} @ ${box.x},${box.y}`);
        sub.setAttribute('data-box-sub', String(box.id));
        info.append(title, sub);

        const acts = makeEl('div', 'iwr-box-actions');
        const toggleBtn = makeEl('button', 'iwr-icon-btn', box.enabled ? 'ON' : 'OFF');
        toggleBtn.type = 'button';
        toggleBtn.style.width = 'auto';
        toggleBtn.style.padding = '0 7px';
        toggleBtn.style.fontSize = '11px';
        toggleBtn.title = box.enabled ? 'Disable box' : 'Enable box';
        toggleBtn.setAttribute('aria-pressed', String(box.enabled));
        toggleBtn.addEventListener('click', e => {
          e.stopPropagation();
          toggleBox(box.id);
        });

        const dupBtn = makeEl('button', 'iwr-icon-btn');
        dupBtn.type = 'button';
        dupBtn.title = 'Duplicate box';
        dupBtn.setAttribute('aria-label', `Duplicate ${box.label}`);
        dupBtn.appendChild(makeSvg([
          { tag: 'rect', x: 9, y: 9, width: 13, height: 13, rx: 2 },
          { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' },
        ]));
        dupBtn.addEventListener('click', e => {
          e.stopPropagation();
          duplicateBox(box.id);
        });

        const delBtn = makeEl('button', 'iwr-icon-btn');
        delBtn.type = 'button';
        delBtn.title = 'Delete box';
        delBtn.setAttribute('aria-label', `Delete ${box.label}`);
        delBtn.appendChild(makeSvg([
          { d: 'M3 6h18' },
          { d: 'M8 6V4h8v2' },
          { d: 'M19 6l-1 14H6L5 6' },
        ]));
        delBtn.addEventListener('click', e => {
          e.stopPropagation();
          deleteBox(box.id);
        });

        acts.append(toggleBtn, dupBtn, delBtn);
        row.append(info, acts);
        boxList.appendChild(row);
      });
      listCard.appendChild(boxList);
    }
    sideCol.appendChild(listCard);

    // Selected Box Inspector Card
    if (selBox) {
      sideCol.appendChild(buildInspectorCard(item, selBox));
    }

    // Export Card
    sideCol.appendChild(buildExportCard());

    grid.append(stageCol, sideCol);
    root.appendChild(grid);
    return root;
  }

  function buildInspectorCard(item, box) {
    const card = makeEl('div', 'iwr-card');
    const head = makeEl('div', 'iwr-card-head');
    head.appendChild(makeEl('h3', '', 'Removal Engine'));
    head.appendChild(makeEl('small', '', box.enabled ? 'Active' : 'Disabled'));
    card.appendChild(head);

    // Label input
    const lblField = makeEl('div', 'iwr-field');
    const lblTag = makeEl('label', '', 'Box Label');
    lblTag.htmlFor = 'iwr-box-label';
    const lblInp = document.createElement('input');
    lblInp.type = 'text';
    lblInp.id = 'iwr-box-label';
    lblInp.name = 'iwr-box-label';
    lblInp.maxLength = 40;
    lblInp.value = box.label;
    lblInp.addEventListener('input', () => {
      box.label = lblInp.value.trim() || 'Box';
    });
    lblInp.addEventListener('change', () => {
      box.label = lblInp.value.trim() || 'Box';
      renderApp();
    });
    lblField.append(lblTag, lblInp);
    card.appendChild(lblField);

    // 4 Removal Mode selector buttons
    const modeField = makeEl('div', 'iwr-field');
    modeField.appendChild(makeEl('label', '', 'Mode'));
    const modeGrid = makeEl('div', 'iwr-mode-grid');
    for (const [mKey, meta] of Object.entries(MODE_META)) {
      const mb = makeEl('button', 'iwr-mode-btn', meta.label);
      mb.type = 'button';
      mb.setAttribute('aria-pressed', String(box.mode === mKey));
      mb.addEventListener('click', () => {
        if (box.mode === mKey) return;
        pushHistory(item);
        box.mode = mKey;
        invalidateClean(item);
        renderApp();
      });
      modeGrid.appendChild(mb);
    }
    modeField.appendChild(modeGrid);
    card.appendChild(modeField);

    // Mode-specific sliders
    if (box.mode === 'unblend') {
      const maskField = makeEl('div', 'iwr-field');
      const mLbl = makeEl('label', '', 'Sparkle Mask');
      mLbl.htmlFor = 'iwr-unblend-mask';
      const mSel = document.createElement('select');
      mSel.id = 'iwr-unblend-mask';
      mSel.name = 'iwr-unblend-mask';
      for (const [val, txt] of [
        ['auto', 'Auto Luma Matte (Recommended)'],
        ['star', 'Gemini 4-Point Star'],
        ['rect', 'Full Rectangle'],
      ]) {
        const opt = document.createElement('option');
        opt.value = val;
        opt.textContent = txt;
        if ((box.unblendMask || 'auto') === val) opt.selected = true;
        mSel.appendChild(opt);
      }
      mSel.addEventListener('change', () => {
        box.unblendMask = mSel.value;
        invalidateClean(item);
        scheduleCanvasRender();
      });
      maskField.append(mLbl, mSel);
      card.appendChild(maskField);

      card.appendChild(buildRangeField('iwr-strength', 'Strength / Gain', Math.round((box.strength || 0.85) * 100), 10, 150, 1, '%', val => {
        box.strength = val / 100;
        invalidateClean(item);
        scheduleCanvasRender();
      }));
    }

    if (box.mode === 'blur') {
      card.appendChild(buildRangeField('iwr-blur-radius', 'Blur Radius', Math.round(box.blurRadius || 12), 2, 36, 1, ' px', val => {
        box.blurRadius = val;
        invalidateClean(item);
        scheduleCanvasRender();
      }));
    }

    if (box.mode === 'clone') {
      const maxOX = Math.max(200, Math.round(item.width * 0.75));
      const maxOY = Math.max(200, Math.round(item.height * 0.75));
      card.appendChild(buildRangeField('iwr-clone-x', 'Clone Offset X', Math.round(box.cloneOffsetX || 0), -maxOX, maxOX, 1, ' px', val => {
        box.cloneOffsetX = val;
        invalidateClean(item);
        scheduleCanvasRender();
      }));
      card.appendChild(buildRangeField('iwr-clone-y', 'Clone Offset Y', Math.round(box.cloneOffsetY || 0), -maxOY, maxOY, 1, ' px', val => {
        box.cloneOffsetY = val;
        invalidateClean(item);
        scheduleCanvasRender();
      }));
    }

    // Shared Edge Feather slider (for all 4 modes)
    card.appendChild(buildRangeField('iwr-feather', 'Edge Feather', Math.round(box.feather || 0), 0, 24, 1, ' px', val => {
      box.feather = val;
      invalidateClean(item);
      scheduleCanvasRender();
    }));

    card.appendChild(makeEl('div', 'iwr-divider'));

    // Exact numeric X/Y/W/H
    const coords = makeEl('div', 'iwr-coords');
    for (const [id, lbl, prop, maxVal] of [
      ['iwr-cx', 'X', 'x', Math.max(0, item.width - box.w)],
      ['iwr-cy', 'Y', 'y', Math.max(0, item.height - box.h)],
      ['iwr-cw', 'W', 'w', item.width],
      ['iwr-ch', 'H', 'h', item.height],
    ]) {
      const wrap = makeEl('div', '');
      const l = makeEl('label', '', lbl);
      l.htmlFor = id;
      const inp = document.createElement('input');
      inp.type = 'number';
      inp.id = id;
      inp.name = id;
      inp.min = (prop === 'w' || prop === 'h') ? String(MIN_BOX_SIZE) : '0';
      inp.max = String(maxVal);
      inp.value = String(Math.round(box[prop]));
      inp.addEventListener('change', () => {
        const num = Number(inp.value);
        if (!Number.isFinite(num)) return;
        pushHistory(item);
        if (prop === 'w') box.w = clamp(Math.round(num), MIN_BOX_SIZE, item.width - box.x);
        else if (prop === 'h') box.h = clamp(Math.round(num), MIN_BOX_SIZE, item.height - box.y);
        else if (prop === 'x') box.x = clamp(Math.round(num), 0, Math.max(0, item.width - box.w));
        else if (prop === 'y') box.y = clamp(Math.round(num), 0, Math.max(0, item.height - box.h));
        invalidateClean(item);
        updateSidebarAndLoupe();
        scheduleCanvasRender();
      });
      wrap.append(l, inp);
      coords.appendChild(wrap);
    }
    card.appendChild(coords);

    // Quick row actions
    const acts = makeEl('div', 'iwr-row-actions');
    const dup = makeEl('button', '', 'Duplicate');
    dup.type = 'button';
    dup.addEventListener('click', () => duplicateBox(box.id));

    const tog = makeEl('button', '', box.enabled ? 'Turn Off' : 'Turn On');
    tog.type = 'button';
    tog.addEventListener('click', () => toggleBox(box.id));

    const del = makeEl('button', 'iwr-btn-danger-ghost', 'Delete');
    del.type = 'button';
    del.addEventListener('click', () => deleteBox(box.id));

    acts.append(dup, tog, del);
    card.appendChild(acts);

    return card;
  }

  function buildRangeField(id, labelText, value, min, max, step, unit, onChange) {
    const field = makeEl('div', 'iwr-field');
    const lbl = makeEl('label', '');
    lbl.htmlFor = id;
    lbl.appendChild(makeEl('span', '', labelText));
    const badge = makeEl('b', '', `${value}${unit}`);
    lbl.appendChild(badge);

    const range = document.createElement('input');
    range.type = 'range';
    range.id = id;
    range.name = id;
    range.min = String(min);
    range.max = String(max);
    range.step = String(step);
    range.value = String(value);
    range.addEventListener('input', () => {
      const v = Number(range.value);
      badge.textContent = `${v}${unit}`;
      onChange(v);
    });

    field.append(lbl, range);
    return field;
  }

  function buildExportCard() {
    const card = makeEl('div', 'iwr-card');
    const head = makeEl('div', 'iwr-card-head');
    head.appendChild(makeEl('h3', '', 'Export'));
    head.appendChild(makeEl('small', '', `${state.items.length} file${state.items.length === 1 ? '' : 's'}`));
    card.appendChild(head);

    const fmtField = makeEl('div', 'iwr-field');
    const fmtLbl = makeEl('label', '', 'Format');
    fmtLbl.htmlFor = 'iwr-format';
    const fmtSel = document.createElement('select');
    fmtSel.id = 'iwr-format';
    fmtSel.name = 'iwr-format';
    for (const [mime, text] of [
      ['image/png', 'PNG (Lossless)'],
      ['image/jpeg', 'JPEG'],
      ['image/webp', 'WebP'],
    ]) {
      const opt = document.createElement('option');
      opt.value = mime;
      opt.textContent = text;
      if (state.exportFormat === mime) opt.selected = true;
      fmtSel.appendChild(opt);
    }
    fmtSel.addEventListener('change', () => {
      state.exportFormat = fmtSel.value;
      renderApp();
    });
    fmtField.append(fmtLbl, fmtSel);
    card.appendChild(fmtField);

    if (state.exportFormat !== 'image/png') {
      card.appendChild(buildRangeField('iwr-quality', 'Quality', Math.round(state.exportQuality * 100), 50, 100, 1, '%', val => {
        state.exportQuality = val / 100;
      }));
    } else {
      card.appendChild(makeEl('p', 'iwr-hint-sm', 'Lossless PNG preserves exact pixel values with zero compression artifacts.'));
    }

    const stack = makeEl('div', 'iwr-export-stack');

    const dlCur = makeEl('button', 'iwr-btn-primary');
    dlCur.type = 'button';
    dlCur.append(makeSvg([{ d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }, { d: 'm7 10 5 5 5-5' }, { d: 'M12 15V3' }]), 'Download Current Image');
    dlCur.addEventListener('click', downloadCurrentImage);
    stack.appendChild(dlCur);

    if (state.items.length > 1) {
      const dlZip = makeEl('button', 'iwr-btn-soft');
      dlZip.type = 'button';
      dlZip.append(makeSvg([{ d: 'M21 8v13H3V8' }, { d: 'M1 3h22v5H1z' }, { d: 'M10 12h4' }]), `Download All as ZIP (${state.items.length})`);
      dlZip.addEventListener('click', downloadBatchZip);
      stack.appendChild(dlZip);

      const dlInd = makeEl('button', '');
      dlInd.type = 'button';
      dlInd.append('Download Individual Files');
      dlInd.addEventListener('click', downloadBatchIndividual);
      stack.appendChild(dlInd);
    }

    card.appendChild(stack);

    const progWrap = makeEl('div', 'iwr-progress');
    progWrap.id = 'iwr-progress-wrap';
    progWrap.hidden = true;
    const progBar = makeEl('div', 'iwr-progress-bar');
    progBar.id = 'iwr-progress-bar';
    progWrap.appendChild(progBar);
    card.appendChild(progWrap);

    card.appendChild(makeEl('p', 'iwr-hint-sm', 'ZIP archives are built in pure JavaScript right in your browser — no external library, zero uploads.'));
    return card;
  }

  function renderApp() {
    workEl.textContent = '';
    workEl.appendChild(buildHiddenInput());

    const active = getActiveItem();
    if (!active) {
      stageCanvas = null;
      stageCtx = null;
      loupeOrigCanvas = null;
      loupeCleanCanvas = null;
      workEl.appendChild(renderEmptyState());
      return;
    }

    workEl.appendChild(renderStudio(active));
    renderStage();
    renderLoupe();
  }

  // ---------------------------------------------------------------------------
  // Global Clipboard Paste (capture phase to prevent double-handling by common.js)
  // & Keyboard Shortcuts (Ctrl+Z Undo, Delete/Backspace box removal)
  // ---------------------------------------------------------------------------
  document.addEventListener('paste', e => {
    const files = [...(e.clipboardData?.files || [])];
    const imgs = files.filter(f => f.type && f.type.startsWith('image/'));
    if (!imgs.length) return;
    e.preventDefault();
    e.stopPropagation();
    addFiles(imgs);
  }, true);

  document.addEventListener('keydown', e => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable;
    if (confirmDialog && confirmDialog.open) return;

    const finder = document.getElementById('finder');
    if (finder && finder.open) return;

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey && !isTyping) {
      const item = getActiveItem();
      if (item && item.history.length) {
        e.preventDefault();
        undoActive();
      }
      return;
    }

    if ((e.key === 'Delete' || e.key === 'Backspace') && !isTyping) {
      const item = getActiveItem();
      const sel = getSelectedBox(item);
      if (item && sel) {
        e.preventDefault();
        deleteBox(sel.id);
      }
    }
  });

  window.addEventListener('resize', () => {
    if (getActiveItem() && state.viewMode === 'edit') scheduleCanvasRender();
  });

  // Boot
  renderApp();
})();
