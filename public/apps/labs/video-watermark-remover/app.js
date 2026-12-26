(() => {
  'use strict';

  const byId = id => document.getElementById(id);

  // Elements
  const elSourceVideo = byId('sourceVideo');
  const elFileInput = byId('fileInput');
  const elEmptyState = byId('emptyState');
  const elDropZone = byId('dropZone');
  const elBtnPickFile = byId('btnPickFile');
  const elBtnDemoEmpty = byId('btnDemoEmpty');
  const elStudio = byId('studio');
  const elStatus = byId('status');

  const elFileNamePill = byId('fileNamePill');
  const elFileMetaPill = byId('fileMetaPill');
  const elBtnDemoTop = byId('btnDemoTop');
  const elBtnReplaceFile = byId('btnReplaceFile');
  const elBtnUndo = byId('btnUndo');
  const elBtnSnapshot = byId('btnSnapshot');

  const elModeEdit = byId('modeEdit');
  const elModeAfter = byId('modeAfter');
  const elModeSplit = byId('modeSplit');
  const elCanvasHint = byId('canvasHint');

  const elCanvasWrap = byId('canvasWrap');
  const elDisplayCanvas = byId('displayCanvas');
  const elSplitHandle = byId('splitHandle');
  const elSplitRange = byId('splitRange');
  const elSplitBadgeLeft = byId('splitBadgeLeft');
  const elSplitBadgeRight = byId('splitBadgeRight');

  const elBtnPlay = byId('btnPlay');
  const elBtnPrevFrame = byId('btnPrevFrame');
  const elBtnNextFrame = byId('btnNextFrame');
  const elBtnMute = byId('btnMute');
  const elTimeCurrent = byId('timeCurrent');
  const elTimeTotal = byId('timeTotal');
  const elScrubber = byId('scrubber');
  const elTimelineBars = byId('timelineBars');
  const elTimelinePlayhead = byId('timelinePlayhead');

  const elLoupeTitle = byId('loupeTitle');
  const elLoupeStatusBadge = byId('loupeStatusBadge');
  const elLoupeZoom = byId('loupeZoom');
  const elLoupeEmpty = byId('loupeEmpty');
  const elLoupeGrid = byId('loupeGrid');
  const elLoupeBefore = byId('loupeBeforeCanvas');
  const elLoupeAfter = byId('loupeAfterCanvas');

  const elPresetBR = byId('presetBR');
  const elPresetBL = byId('presetBL');
  const elPresetTR = byId('presetTR');
  const elPresetTL = byId('presetTL');
  const elPresetVeo = byId('presetVeo');
  const elPresetCustom = byId('presetCustom');

  const elBoxCountBadge = byId('boxCountBadge');
  const elBtnAddBox = byId('btnAddBox');
  const elBtnClearAll = byId('btnClearAll');
  const elBoxListEmpty = byId('boxListEmpty');
  const elBoxList = byId('boxList');

  const elInspectorEmpty = byId('inspectorEmpty');
  const elInspectorBody = byId('inspectorBody');
  const elBoxTimingStatus = byId('boxTimingStatus');
  const elBoxLabelInput = byId('boxLabelInput');
  const elBtnBoxToggle = byId('btnBoxToggle');
  const elBtnBoxDuplicate = byId('btnBoxDuplicate');
  const elBtnBoxDelete = byId('btnBoxDelete');
  const elBoxMode = byId('boxMode');

  const elParamsUnblend = byId('paramsUnblend');
  const elUnblendPolarity = byId('unblendPolarity');
  const elUnblendStrength = byId('unblendStrength');
  const elUnblendStrengthVal = byId('unblendStrengthVal');
  const elUnblendGain = byId('unblendGain');
  const elUnblendGainVal = byId('unblendGainVal');
  const elUnblendFeather = byId('unblendFeather');
  const elUnblendFeatherVal = byId('unblendFeatherVal');

  const elParamsDelogo = byId('paramsDelogo');
  const elDelogoBorder = byId('delogoBorder');
  const elDelogoBorderVal = byId('delogoBorderVal');
  const elDelogoFeather = byId('delogoFeather');
  const elDelogoFeatherVal = byId('delogoFeatherVal');

  const elParamsBlur = byId('paramsBlur');
  const elBlurRadius = byId('blurRadius');
  const elBlurRadiusVal = byId('blurRadiusVal');
  const elBlurFeather = byId('blurFeather');
  const elBlurFeatherVal = byId('blurFeatherVal');

  const elParamsClone = byId('paramsClone');
  const elCloneOffsetX = byId('cloneOffsetX');
  const elCloneOffsetXVal = byId('cloneOffsetXVal');
  const elCloneOffsetY = byId('cloneOffsetY');
  const elCloneOffsetYVal = byId('cloneOffsetYVal');
  const elCloneFeather = byId('cloneFeather');
  const elCloneFeatherVal = byId('cloneFeatherVal');
  const elBtnNudgeLeft = byId('btnNudgeLeft');
  const elBtnNudgeUp = byId('btnNudgeUp');
  const elBtnNudgeDown = byId('btnNudgeDown');
  const elBtnNudgeRight = byId('btnNudgeRight');

  const elBoxStart = byId('boxStart');
  const elBoxEnd = byId('boxEnd');
  const elBtnSetStartNow = byId('btnSetStartNow');
  const elBtnSetEndNow = byId('btnSetEndNow');
  const elBtnFullClip = byId('btnFullClip');

  const elBoxX = byId('boxX');
  const elBoxY = byId('boxY');
  const elBoxW = byId('boxW');
  const elBoxH = byId('boxH');

  const elExportFormat = byId('exportFormat');
  const elExportBitrate = byId('exportBitrate');
  const elExportAudio = byId('exportAudio');
  const elExportCodecHint = byId('exportCodecHint');
  const elBtnExport = byId('btnExport');
  const elExportProgressWrap = byId('exportProgressWrap');
  const elExportProgressBar = byId('exportProgressBar');
  const elExportProgressFill = byId('exportProgressFill');
  const elExportProgressText = byId('exportProgressText');
  const elBtnCancelExport = byId('btnCancelExport');
  const elExportOutputCard = byId('exportOutputCard');
  const elExportOutputVideo = byId('exportOutputVideo');
  const elExportOutputMeta = byId('exportOutputMeta');
  const elBtnDownloadExport = byId('btnDownloadExport');
  const elBtnDismissExport = byId('btnDismissExport');

  const elConfirmDialog = byId('confirmDialog');
  const elConfirmTitle = byId('confirmTitle');
  const elConfirmMessage = byId('confirmMessage');
  const elBtnConfirmCancel = byId('btnConfirmCancel');
  const elBtnConfirmOk = byId('btnConfirmOk');

  // Offscreen canvases (cached for performance)
  const displayCtx = elDisplayCanvas.getContext('2d', { alpha: false });
  const rawCanvas = document.createElement('canvas');
  const rawCtx = rawCanvas.getContext('2d', { willReadFrequently: true });
  const cleanCanvas = document.createElement('canvas');
  const cleanCtx = cleanCanvas.getContext('2d', { willReadFrequently: true });
  const blurWorkCanvas = document.createElement('canvas');
  const blurWorkCtx = blurWorkCanvas.getContext('2d', { willReadFrequently: true });
  const loupeBeforeCtx = elLoupeBefore.getContext('2d');
  const loupeAfterCtx = elLoupeAfter.getContext('2d');

  // App State
  const state = {
    sourceType: 'none', // 'none' | 'video' | 'demo'
    fileName: '',
    videoUrl: null,
    exportUrl: null,
    exportFilename: 'cleaned-video.webm',
    sourceW: 960,
    sourceH: 540,
    duration: 0,
    fps: 30,
    currentTime: 0,
    playing: false,
    muted: false,
    viewMode: 'edit', // 'edit' | 'after' | 'split'
    splitRatio: 0.5,
    boxes: [],
    selectedId: null,
    nextBoxId: 1,
    history: [],
    demoRafId: null,
    demoLastTs: 0,
    videoRafId: null,
    exporting: false,
    exportCancel: false,
    mediaRecorder: null,
    exportAudioCtx: null,
    exportAudioSource: null,
    exportAudioDest: null,
    drag: null,
    splitDragging: false,
    confirmCallback: null,
    pendingSliderUndo: false
  };

  // Helpers
  function setStatus(msg, isError = false) {
    if (!elStatus) return;
    elStatus.textContent = msg;
    elStatus.className = isError ? 'error' : '';
  }

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function formatTime(sec) {
    const s = Math.max(0, Number.isFinite(sec) ? sec : 0);
    const m = Math.floor(s / 60);
    const r = s - m * 60;
    return `${String(m).padStart(2, '0')}:${r.toFixed(2).padStart(5, '0')}`;
  }

  function formatBytes(bytes) {
    if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(2)} MB`;
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  function modeLabel(mode) {
    switch (mode) {
      case 'unblend': return 'Unblend';
      case 'delogo': return 'Delogo';
      case 'blur': return 'Blur';
      case 'clone': return 'Clone';
      default: return mode;
    }
  }

  function getSelectedBox() {
    return state.boxes.find(b => b.id === state.selectedId) || null;
  }

  function isBoxActiveAt(box, t) {
    if (!box.enabled) return false;
    return t >= box.start - 0.001 && t <= box.end + 0.001;
  }

  function cloneBoxes(list) {
    return list.map(b => ({ ...b }));
  }

  function pushUndo() {
    state.history.push({
      boxes: cloneBoxes(state.boxes),
      selectedId: state.selectedId
    });
    if (state.history.length > 40) state.history.shift();
    updateUndoButton();
  }

  function updateUndoButton() {
    elBtnUndo.disabled = state.history.length === 0;
  }

  function undo() {
    if (!state.history.length || state.exporting) return;
    const prev = state.history.pop();
    state.boxes = prev.boxes;
    state.selectedId = prev.selectedId;
    updateUndoButton();
    syncBoxUI();
    renderFrame();
    setStatus('Undid last box change.');
  }

  function openConfirm(title, message, onConfirm) {
    elConfirmTitle.textContent = title;
    elConfirmMessage.textContent = message;
    state.confirmCallback = onConfirm;
    if (typeof elConfirmDialog.showModal === 'function') {
      elConfirmDialog.showModal();
    } else {
      // Safe fallback if <dialog> is unsupported (still no native confirm())
      onConfirm();
    }
  }

  function sanitizeFilenameBase(name) {
    const base = String(name || 'video').replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
    return base || 'video';
  }

  function createBox(opts = {}) {
    const w = clamp(Math.round(opts.w ?? Math.round(state.sourceW * 0.09)), 12, state.sourceW);
    const h = clamp(Math.round(opts.h ?? Math.round(state.sourceH * 0.13)), 12, state.sourceH);
    const x = clamp(Math.round(opts.x ?? state.sourceW - w - Math.round(state.sourceW * 0.03)), 0, Math.max(0, state.sourceW - w));
    const y = clamp(Math.round(opts.y ?? state.sourceH - h - Math.round(state.sourceH * 0.04)), 0, Math.max(0, state.sourceH - h));
    return {
      id: state.nextBoxId++,
      label: String(opts.label || `Watermark ${state.boxes.length + 1}`).slice(0, 48),
      x, y, w, h,
      enabled: opts.enabled !== false,
      start: Number((opts.start ?? 0).toFixed(2)),
      end: Number((opts.end ?? (state.duration || 6)).toFixed(2)),
      mode: opts.mode || 'unblend',
      unblendPolarity: opts.unblendPolarity || 'light',
      unblendStrength: Number(opts.unblendStrength ?? 1.00),
      unblendGain: Number(opts.unblendGain ?? 1.0),
      unblendFeather: Math.round(opts.unblendFeather ?? 6),
      delogoBorder: Math.round(opts.delogoBorder ?? 3),
      delogoFeather: Math.round(opts.delogoFeather ?? 4),
      blurRadius: Math.round(opts.blurRadius ?? 12),
      blurFeather: Math.round(opts.blurFeather ?? 8),
      cloneOffsetX: Math.round(opts.cloneOffsetX ?? -Math.min(110, Math.max(40, w + 16))),
      cloneOffsetY: Math.round(opts.cloneOffsetY ?? 0),
      cloneFeather: Math.round(opts.cloneFeather ?? 8)
    };
  }

  function clampBoxToSource(box) {
    box.w = clamp(Math.round(box.w), 8, state.sourceW);
    box.h = clamp(Math.round(box.h), 8, state.sourceH);
    box.x = clamp(Math.round(box.x), 0, Math.max(0, state.sourceW - box.w));
    box.y = clamp(Math.round(box.y), 0, Math.max(0, state.sourceH - box.h));
    box.start = clamp(Number.isFinite(box.start) ? box.start : 0, 0, Math.max(0, state.duration));
    box.end = clamp(Number.isFinite(box.end) ? box.end : state.duration, box.start, Math.max(0, state.duration));
  }

  // =========================================================================
  // Procedural Demo Video Renderer (instant, deterministic, zero-upload)
  // =========================================================================
  function drawDemoSparkle(ctx, cx, cy, r, alpha) {
    ctx.save();
    ctx.translate(cx, cy);
    // Soft halo
    const grad = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 1.15);
    grad.addColorStop(0, `rgba(255,255,255,${(alpha * 0.55).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
    ctx.fill();

    // 4-point Gemini-style sparkle
    ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
    ctx.beginPath();
    const k = r * 0.24;
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(k, -k, r, 0);
    ctx.quadraticCurveTo(k, k, 0, r);
    ctx.quadraticCurveTo(-k, k, -r, 0);
    ctx.quadraticCurveTo(-k, -k, 0, -r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawDemoFrame(ctx, w, h, t) {
    // 1. Animated sky gradient
    const phase = (t / 6.0) * Math.PI * 2;
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.78);
    sky.addColorStop(0, '#1e3a8a');
    sky.addColorStop(0.52, '#3b82f6');
    sky.addColorStop(1, '#bae6fd');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // 2. Soft drifting sun glow
    const sunX = w * (0.28 + 0.08 * Math.sin(phase * 0.5));
    const sunY = h * (0.26 + 0.03 * Math.cos(phase));
    const sunGlow = ctx.createRadialGradient(sunX, sunY, h * 0.03, sunX, sunY, h * 0.35);
    sunGlow.addColorStop(0, 'rgba(254, 249, 195, 0.96)');
    sunGlow.addColorStop(0.28, 'rgba(253, 224, 71, 0.5)');
    sunGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, w, h);

    // 3. Drifting clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    const clouds = [
      { bx: 0.15, by: 0.22, s: 1.0, spd: 0.035 },
      { bx: 0.58, by: 0.17, s: 0.85, spd: 0.024 },
      { bx: 0.82, by: 0.31, s: 1.15, spd: 0.042 }
    ];
    for (const c of clouds) {
      const cx = ((c.bx + t * c.spd) % 1.3 - 0.15) * w;
      const cy = c.by * h;
      const r = h * 0.055 * c.s;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.95, cy - r * 0.28, r * 0.88, 0, Math.PI * 2);
      ctx.arc(cx + r * 1.9, cy, r * 0.82, 0, Math.PI * 2);
      ctx.arc(cx - r * 0.85, cy + r * 0.12, r * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Distant mountain range
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 12) {
      const nx = x / w;
      const y = h * 0.59 + Math.sin(nx * 5.2 + 0.4) * h * 0.08 + Math.cos(nx * 11.4 + 1.2) * h * 0.03;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // 5. Mid emerald hills
    const hillMid = ctx.createLinearGradient(0, h * 0.58, 0, h);
    hillMid.addColorStop(0, '#0f766e');
    hillMid.addColorStop(1, '#115e59');
    ctx.fillStyle = hillMid;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 10) {
      const nx = x / w;
      const y = h * 0.72 + Math.sin(nx * 3.8 + phase * 0.12) * h * 0.065 + Math.cos(nx * 8.1) * h * 0.018;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // 6. Foreground meadow
    const hillFore = ctx.createLinearGradient(0, h * 0.76, 0, h);
    hillFore.addColorStop(0, '#15803d');
    hillFore.addColorStop(1, '#14532d');
    ctx.fillStyle = hillFore;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 10) {
      const nx = x / w;
      const y = h * 0.84 + Math.cos(nx * 3.1 - 0.8) * h * 0.04;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // 7. Animated floating orb with soft trail
    const orbX = w * (0.5 + 0.25 * Math.sin(phase));
    const orbY = h * (0.49 + 0.09 * Math.sin(phase * 2));
    const orbR = h * 0.068;
    const orbGlow = ctx.createRadialGradient(orbX, orbY, orbR * 0.2, orbX, orbY, orbR * 2.2);
    orbGlow.addColorStop(0, 'rgba(56, 189, 248, 0.75)');
    orbGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = orbGlow;
    ctx.beginPath();
    ctx.arc(orbX, orbY, orbR * 2.2, 0, Math.PI * 2);
    ctx.fill();

    const orbBody = ctx.createRadialGradient(orbX - orbR * 0.3, orbY - orbR * 0.3, orbR * 0.1, orbX, orbY, orbR);
    orbBody.addColorStop(0, '#ffffff');
    orbBody.addColorStop(0.55, '#7dd3fc');
    orbBody.addColorStop(1, '#1d4ed8');
    ctx.fillStyle = orbBody;
    ctx.beginPath();
    ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2);
    ctx.fill();

    // Subtle floating particles
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    for (let i = 0; i < 14; i++) {
      const px = ((i * 0.137 + t * (0.015 + (i % 3) * 0.008)) % 1) * w;
      const py = (0.14 + ((i * 0.293 + Math.sin(phase + i) * 0.03) % 0.68)) * h;
      ctx.beginPath();
      ctx.arc(px, py, 1.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    // 8. Simulated translucent Gemini Sparkle watermark (bottom-right, 0.0s - 6.0s)
    drawDemoSparkle(ctx, w - 58, h - 54, 24, 0.42);

    // 9. Simulated intermittent Veo text badge (bottom-left, visible 1.0s - 4.8s)
    if (t >= 1.0 && t <= 4.8) {
      ctx.save();
      const bx = 24;
      const by = h - 58;
      const bw = 92;
      const bh = 34;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
      roundRectPath(ctx, bx, by, bw, bh, 9);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.font = '700 17px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Veo', bx + bw / 2, by + bh / 2 + 1);
      ctx.restore();
    }
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  // =========================================================================
  // 4 Watermark Removal Algorithms (ROI-only for smooth real-time playback)
  // =========================================================================
  function featherAlpha(px, py, w, h, feather) {
    if (feather <= 0) return 1;
    const dx = Math.min(px + 0.5, w - px - 0.5);
    const dy = Math.min(py + 0.5, h - py - 0.5);
    const d = Math.min(dx, dy);
    if (d >= feather) return 1;
    const t = clamp(d / feather, 0, 1);
    return t * t * (3 - 2 * t); // smoothstep
  }

  function applyUnblend(box, x0, y0, w, h, srcData) {
    const out = new Uint8ClampedArray(srcData.data);
    const d = srcData.data;
    const strength = clamp(box.unblendStrength, 0.1, 1.5);
    const gain = clamp(box.unblendGain, 0.5, 1.6);
    const feather = Math.max(0, box.unblendFeather);
    const isDark = box.unblendPolarity === 'dark';
    const wmVal = isDark ? 0 : 255;

    // Sample clean outer border band around the box so only overlay pixels are inverted
    const band = 3;
    const srcW = state.sourceW;
    const srcH = state.sourceH;
    const sx = clamp(x0 - band, 0, srcW - 1);
    const sy = clamp(y0 - band, 0, srcH - 1);
    const sx2 = clamp(x0 + w + band, 1, srcW);
    const sy2 = clamp(y0 + h + band, 1, srcH);
    const sw = sx2 - sx;
    const sh = sy2 - sy;
    const padded = rawCtx.getImageData(sx, sy, sw, sh).data;

    const samplePadded = (px, py) => {
      const cx = clamp(px - sx, 0, sw - 1);
      const cy = clamp(py - sy, 0, sh - 1);
      const i = (cy * sw + cx) * 4;
      return [padded[i], padded[i + 1], padded[i + 2]];
    };

    const topR = new Float32Array(w), topG = new Float32Array(w), topB = new Float32Array(w);
    const botR = new Float32Array(w), botG = new Float32Array(w), botB = new Float32Array(w);
    const lftR = new Float32Array(h), lftG = new Float32Array(h), lftB = new Float32Array(h);
    const rgtR = new Float32Array(h), rgtG = new Float32Array(h), rgtB = new Float32Array(h);
    const hasTop = y0 > 0, hasBot = y0 + h < srcH, hasLft = x0 > 0, hasRgt = x0 + w < srcW;

    for (let u = 0; u < w; u++) {
      const [tr, tg, tb] = samplePadded(x0 + u, y0 - 2);
      const [br, bg, bb] = samplePadded(x0 + u, y0 + h + 1);
      topR[u] = tr; topG[u] = tg; topB[u] = tb;
      botR[u] = br; botG[u] = bg; botB[u] = bb;
    }
    for (let v = 0; v < h; v++) {
      const [lr, lg, lb] = samplePadded(x0 - 2, y0 + v);
      const [rr, rg, rb] = samplePadded(x0 + w + 1, y0 + v);
      lftR[v] = lr; lftG[v] = lg; lftB[v] = lb;
      rgtR[v] = rr; rgtG[v] = rg; rgtB[v] = rb;
    }

    for (let y = 0; y < h; y++) {
      const vn = (y + 0.5) / h;
      const wt = hasTop ? 1 / Math.max(0.02, vn) : 0;
      const wb = hasBot ? 1 / Math.max(0.02, 1 - vn) : 0;
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const m = featherAlpha(x, y, w, h, feather);
        if (m <= 0) continue;

        const un = (x + 0.5) / w;
        const wl = hasLft ? 1 / Math.max(0.02, un) : 0;
        const wr = hasRgt ? 1 / Math.max(0.02, 1 - un) : 0;
        const wsum = wt + wb + wl + wr;
        const bgR = wsum > 0 ? (wt * topR[x] + wb * botR[x] + wl * lftR[y] + wr * rgtR[y]) / wsum : topR[x];
        const bgG = wsum > 0 ? (wt * topG[x] + wb * botG[x] + wl * lftG[y] + wr * rgtG[y]) / wsum : topG[x];
        const bgB = wsum > 0 ? (wt * topB[x] + wb * botB[x] + wl * lftB[y] + wr * rgtB[y]) / wsum : topB[x];

        const r = d[idx];
        const g = d[idx + 1];
        const b = d[idx + 2];

        // Estimate per-pixel overlay alpha relative to interpolated clean background
        const dr = isDark ? (bgR - r) : (r - bgR);
        const dg = isDark ? (bgG - g) : (g - bgG);
        const db = isDark ? (bgB - b) : (b - bgB);
        const minExcess = Math.min(dr, dg, db);
        const avgExcess = (dr + dg + db) / 3;
        const score = Math.max(0, minExcess * 0.68 + avgExcess * 0.32);
        if (score <= 2.5 || minExcess <= -4) continue;

        let aSum = 0, aCnt = 0, aMin = 1;
        const hr = isDark ? bgR : (255 - bgR);
        const hg = isDark ? bgG : (255 - bgG);
        const hb = isDark ? bgB : (255 - bgB);
        if (hr > 14) { const a = dr / hr; aSum += a; aCnt++; if (a < aMin) aMin = a; }
        if (hg > 14) { const a = dg / hg; aSum += a; aCnt++; if (a < aMin) aMin = a; }
        if (hb > 14) { const a = db / hb; aSum += a; aCnt++; if (a < aMin) aMin = a; }
        const aAvg = aCnt > 0 ? aSum / aCnt : 0;
        const rawAlpha = clamp(aMin * 0.55 + aAvg * 0.45, 0, 0.96);
        if (rawAlpha <= 0.012) continue;

        const effAlpha = clamp(rawAlpha * strength, 0, 0.96);
        const denom = Math.max(0.04, 1 - effAlpha);

        let nr = clamp(((r - effAlpha * wmVal) / denom) * gain, 0, 255);
        let ng = clamp(((g - effAlpha * wmVal) / denom) * gain, 0, 255);
        let nb = clamp(((b - effAlpha * wmVal) / denom) * gain, 0, 255);

        if (strength > 0.78) {
          const pull = clamp((strength - 0.78) / 0.45, 0, 1) * clamp(rawAlpha * 1.15, 0, 0.85);
          nr = nr + (bgR - nr) * pull;
          ng = ng + (bgG - ng) * pull;
          nb = nb + (bgB - nb) * pull;
        }

        const gate = clamp((score - 2.5) / 10, 0, 1);
        const blend = m * gate;
        out[idx] = Math.round(r + (nr - r) * blend);
        out[idx + 1] = Math.round(g + (ng - g) * blend);
        out[idx + 2] = Math.round(b + (nb - b) * blend);
        out[idx + 3] = 255;
      }
    }
    return new ImageData(out, w, h);
  }

  function applyDelogo(box, x0, y0, w, h) {
    const band = clamp(Math.round(box.delogoBorder || 3), 1, 8);
    const feather = Math.max(0, box.delogoFeather || 0);
    const srcW = state.sourceW;
    const srcH = state.sourceH;

    // Sample padded region around the box from rawCtx
    const sx = clamp(x0 - band, 0, srcW - 1);
    const sy = clamp(y0 - band, 0, srcH - 1);
    const sx2 = clamp(x0 + w + band, 1, srcW);
    const sy2 = clamp(y0 + h + band, 1, srcH);
    const sw = sx2 - sx;
    const sh = sy2 - sy;

    const padded = rawCtx.getImageData(sx, sy, sw, sh).data;
    const innerImg = rawCtx.getImageData(x0, y0, w, h);
    const orig = innerImg.data;
    const out = new Uint8ClampedArray(orig);

    const samplePadded = (px, py) => {
      const cx = clamp(px - sx, 0, sw - 1);
      const cy = clamp(py - sy, 0, sh - 1);
      const i = (cy * sw + cx) * 4;
      return [padded[i], padded[i + 1], padded[i + 2]];
    };

    // Average border bands for clean, noise-reduced interpolation
    const topBand = new Float32Array(w * 3);
    const botBand = new Float32Array(w * 3);
    const leftBand = new Float32Array(h * 3);
    const rightBand = new Float32Array(h * 3);

    for (let u = 0; u < w; u++) {
      let tr = 0, tg = 0, tb = 0, br = 0, bg = 0, bb = 0;
      for (let k = 1; k <= band; k++) {
        const tp = samplePadded(x0 + u, y0 - k);
        const bp = samplePadded(x0 + u, y0 + h - 1 + k);
        tr += tp[0]; tg += tp[1]; tb += tp[2];
        br += bp[0]; bg += bp[1]; bb += bp[2];
      }
      topBand[u * 3] = tr / band;
      topBand[u * 3 + 1] = tg / band;
      topBand[u * 3 + 2] = tb / band;
      botBand[u * 3] = br / band;
      botBand[u * 3 + 1] = bg / band;
      botBand[u * 3 + 2] = bb / band;
    }

    for (let v = 0; v < h; v++) {
      let lr = 0, lg = 0, lb = 0, rr = 0, rg = 0, rb = 0;
      for (let k = 1; k <= band; k++) {
        const lp = samplePadded(x0 - k, y0 + v);
        const rp = samplePadded(x0 + w - 1 + k, y0 + v);
        lr += lp[0]; lg += lp[1]; lb += lp[2];
        rr += rp[0]; rg += rp[1]; rb += rp[2];
      }
      leftBand[v * 3] = lr / band;
      leftBand[v * 3 + 1] = lg / band;
      leftBand[v * 3 + 2] = lb / band;
      rightBand[v * 3] = rr / band;
      rightBand[v * 3 + 1] = rg / band;
      rightBand[v * 3 + 2] = rb / band;
    }

    // Distance-weighted bilinear interpolation (FFmpeg delogo style)
    const eps = 0.5;
    for (let v = 0; v < h; v++) {
      const ty = (v + 0.5) / h;
      const wTop = 1 / (v + eps);
      const wBot = 1 / (h - 1 - v + eps);
      const li = v * 3;
      const lr = leftBand[li], lg = leftBand[li + 1], lb = leftBand[li + 2];
      const rr = rightBand[li], rg = rightBand[li + 1], rb = rightBand[li + 2];

      for (let u = 0; u < w; u++) {
        const tx = (u + 0.5) / w;
        const wLeft = 1 / (u + eps);
        const wRight = 1 / (w - 1 - u + eps);
        const ti = u * 3;

        const hr = lr * (1 - tx) + rr * tx;
        const hg = lg * (1 - tx) + rg * tx;
        const hb = lb * (1 - tx) + rb * tx;

        const vr = topBand[ti] * (1 - ty) + botBand[ti] * ty;
        const vg = topBand[ti + 1] * (1 - ty) + botBand[ti + 1] * ty;
        const vb = topBand[ti + 2] * (1 - ty) + botBand[ti + 2] * ty;

        const wH = wLeft + wRight;
        const wV = wTop + wBot;
        const wSum = wH + wV;

        const ir = (hr * wH + vr * wV) / wSum;
        const ig = (hg * wH + vg * wV) / wSum;
        const ib = (hb * wH + vb * wV) / wSum;

        const idx = (v * w + u) * 4;
        const m = featherAlpha(u, v, w, h, feather);
        out[idx] = orig[idx] + (ir - orig[idx]) * m;
        out[idx + 1] = orig[idx + 1] + (ig - orig[idx + 1]) * m;
        out[idx + 2] = orig[idx + 2] + (ib - orig[idx + 2]) * m;
        out[idx + 3] = 255;
      }
    }
    return new ImageData(out, w, h);
  }

  function applyBlur(box, x0, y0, w, h, srcData) {
    const radius = clamp(Math.round(box.blurRadius || 12), 2, 32);
    const feather = Math.max(0, box.blurFeather || 0);

    // Use canvas downscale/upscale + blur fallback for silky-smooth fast blur
    const pad = Math.min(20, Math.max(4, Math.ceil(radius * 0.7)));
    const sx = clamp(x0 - pad, 0, state.sourceW - 1);
    const sy = clamp(y0 - pad, 0, state.sourceH - 1);
    const sx2 = clamp(x0 + w + pad, 1, state.sourceW);
    const sy2 = clamp(y0 + h + pad, 1, state.sourceH);
    const sw = sx2 - sx;
    const sh = sy2 - sy;

    if (blurWorkCanvas.width !== w || blurWorkCanvas.height !== h) {
      blurWorkCanvas.width = w;
      blurWorkCanvas.height = h;
    }

    blurWorkCtx.save();
    blurWorkCtx.clearRect(0, 0, w, h);
    if ('filter' in blurWorkCtx) {
      blurWorkCtx.filter = `blur(${radius}px)`;
      blurWorkCtx.drawImage(rawCanvas, sx, sy, sw, sh, sx - x0, sy - y0, sw, sh);
      blurWorkCtx.filter = 'none';
    } else {
      // Fallback: two-step downsample/upsample soft blur
      const tmp = document.createElement('canvas');
      const factor = clamp(radius / 3, 2, 10);
      tmp.width = Math.max(2, Math.round(w / factor));
      tmp.height = Math.max(2, Math.round(h / factor));
      const tctx = tmp.getContext('2d');
      tctx.drawImage(rawCanvas, x0, y0, w, h, 0, 0, tmp.width, tmp.height);
      blurWorkCtx.imageSmoothingEnabled = true;
      blurWorkCtx.drawImage(tmp, 0, 0, tmp.width, tmp.height, 0, 0, w, h);
    }
    blurWorkCtx.restore();

    const blurred = blurWorkCtx.getImageData(0, 0, w, h).data;
    const orig = srcData.data;
    const out = new Uint8ClampedArray(orig);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const m = featherAlpha(x, y, w, h, feather);
        if (m <= 0) continue;
        const idx = (y * w + x) * 4;
        out[idx] = orig[idx] + (blurred[idx] - orig[idx]) * m;
        out[idx + 1] = orig[idx + 1] + (blurred[idx + 1] - orig[idx + 1]) * m;
        out[idx + 2] = orig[idx + 2] + (blurred[idx + 2] - orig[idx + 2]) * m;
        out[idx + 3] = 255;
      }
    }
    return new ImageData(out, w, h);
  }

  function applyClone(box, x0, y0, w, h, srcData) {
    const feather = Math.max(0, box.cloneFeather || 0);
    const sx = clamp(Math.round(x0 + (box.cloneOffsetX || 0)), 0, Math.max(0, state.sourceW - w));
    const sy = clamp(Math.round(y0 + (box.cloneOffsetY || 0)), 0, Math.max(0, state.sourceH - h));

    const patch = rawCtx.getImageData(sx, sy, w, h).data;
    const orig = srcData.data;
    const out = new Uint8ClampedArray(orig);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const m = featherAlpha(x, y, w, h, feather);
        if (m <= 0) continue;
        const idx = (y * w + x) * 4;
        out[idx] = orig[idx] + (patch[idx] - orig[idx]) * m;
        out[idx + 1] = orig[idx + 1] + (patch[idx + 1] - orig[idx + 1]) * m;
        out[idx + 2] = orig[idx + 2] + (patch[idx + 2] - orig[idx + 2]) * m;
        out[idx + 3] = 255;
      }
    }
    return new ImageData(out, w, h);
  }

  function processActiveBoxes(t) {
    cleanCtx.drawImage(rawCanvas, 0, 0);
    for (const box of state.boxes) {
      if (!isBoxActiveAt(box, t)) continue;
      const x0 = clamp(Math.round(box.x), 0, state.sourceW - 1);
      const y0 = clamp(Math.round(box.y), 0, state.sourceH - 1);
      const w = clamp(Math.round(box.w), 1, state.sourceW - x0);
      const h = clamp(Math.round(box.h), 1, state.sourceH - y0);
      if (w < 2 || h < 2) continue;

      let result;
      if (box.mode === 'delogo') {
        result = applyDelogo(box, x0, y0, w, h);
      } else {
        const srcData = rawCtx.getImageData(x0, y0, w, h);
        if (box.mode === 'unblend') result = applyUnblend(box, x0, y0, w, h, srcData);
        else if (box.mode === 'blur') result = applyBlur(box, x0, y0, w, h, srcData);
        else if (box.mode === 'clone') result = applyClone(box, x0, y0, w, h, srcData);
        else result = srcData;
      }
      cleanCtx.putImageData(result, x0, y0);
    }
  }

  // =========================================================================
  // Frame Drawing (Stage + Overlays + Split Slider + Zoom Loupe)
  // =========================================================================
  function ensureBufferSizes() {
    const w = state.sourceW;
    const h = state.sourceH;
    if (rawCanvas.width !== w || rawCanvas.height !== h) {
      rawCanvas.width = w;
      rawCanvas.height = h;
    }
    if (cleanCanvas.width !== w || cleanCanvas.height !== h) {
      cleanCanvas.width = w;
      cleanCanvas.height = h;
    }
    if (elDisplayCanvas.width !== w || elDisplayCanvas.height !== h) {
      elDisplayCanvas.width = w;
      elDisplayCanvas.height = h;
    }
  }

  function captureSourceFrame(t) {
    ensureBufferSizes();
    if (state.sourceType === 'demo') {
      drawDemoFrame(rawCtx, state.sourceW, state.sourceH, t);
    } else if (state.sourceType === 'video' && elSourceVideo.readyState >= 2) {
      rawCtx.drawImage(elSourceVideo, 0, 0, state.sourceW, state.sourceH);
    } else {
      rawCtx.fillStyle = '#e2e8f0';
      rawCtx.fillRect(0, 0, state.sourceW, state.sourceH);
    }
  }

  function getHandleSizeSource() {
    const rect = elDisplayCanvas.getBoundingClientRect();
    const scale = rect.width > 0 ? state.sourceW / rect.width : 1;
    return clamp(10 * scale, 8, 28);
  }

  function drawEditOverlays(t) {
    const rect = elDisplayCanvas.getBoundingClientRect();
    const scale = rect.width > 0 ? state.sourceW / rect.width : 1;
    const lw = Math.max(1.5, 2 * scale);
    const fontSize = clamp(Math.round(12 * scale), 11, 24);
    const handleSize = getHandleSizeSource();

    for (const box of state.boxes) {
      const selected = box.id === state.selectedId;
      const active = isBoxActiveAt(box, t);

      displayCtx.save();

      // Clone source indicator when selected
      if (selected && box.mode === 'clone') {
        const sx = clamp(Math.round(box.x + (box.cloneOffsetX || 0)), 0, Math.max(0, state.sourceW - box.w));
        const sy = clamp(Math.round(box.y + (box.cloneOffsetY || 0)), 0, Math.max(0, state.sourceH - box.h));
        displayCtx.strokeStyle = '#059669';
        displayCtx.lineWidth = lw;
        displayCtx.setLineDash([6 * scale, 4 * scale]);
        displayCtx.strokeRect(sx, sy, box.w, box.h);
        displayCtx.fillStyle = 'rgba(5, 150, 105, 0.14)';
        displayCtx.fillRect(sx, sy, box.w, box.h);
        displayCtx.setLineDash([]);

        // Line linking source to target
        displayCtx.strokeStyle = 'rgba(5, 150, 105, 0.7)';
        displayCtx.beginPath();
        displayCtx.moveTo(sx + box.w / 2, sy + box.h / 2);
        displayCtx.lineTo(box.x + box.w / 2, box.y + box.h / 2);
        displayCtx.stroke();

        // Source tag
        const srcTag = 'Clone Src';
        displayCtx.font = `700 ${fontSize}px Inter, Arial, sans-serif`;
        const tw = displayCtx.measureText(srcTag).width + 10 * scale;
        const th = fontSize + 6 * scale;
        const ty = sy - th - 2 * scale >= 0 ? sy - th - 2 * scale : sy + 2 * scale;
        displayCtx.fillStyle = '#059669';
        displayCtx.fillRect(sx, ty, tw, th);
        displayCtx.fillStyle = '#ffffff';
        displayCtx.textBaseline = 'middle';
        displayCtx.fillText(srcTag, sx + 5 * scale, ty + th / 2);
      }

      // Main box outline
      const strokeColor = !box.enabled
        ? '#94a3b8'
        : selected
          ? '#1d4ed8'
          : active
            ? '#0284c7'
            : '#f59e0b';

      displayCtx.strokeStyle = strokeColor;
      displayCtx.lineWidth = selected ? lw * 1.35 : lw;
      if (!active || !box.enabled) {
        displayCtx.setLineDash([5 * scale, 4 * scale]);
      }
      displayCtx.strokeRect(box.x, box.y, box.w, box.h);
      displayCtx.setLineDash([]);

      // Subtle tint for unselected / inactive boxes
      if (selected) {
        displayCtx.fillStyle = 'rgba(29, 78, 216, 0.08)';
        displayCtx.fillRect(box.x, box.y, box.w, box.h);
      }

      // Box label pill
      const suffix = !box.enabled ? ' (OFF)' : (!active ? ' (timed out)' : '');
      const tag = `${box.label}${suffix}`;
      displayCtx.font = `700 ${fontSize}px Inter, Arial, sans-serif`;
      const tagW = displayCtx.measureText(tag).width + 12 * scale;
      const tagH = fontSize + 7 * scale;
      const tx = clamp(box.x, 0, Math.max(0, state.sourceW - tagW));
      const ty = box.y - tagH - 3 * scale >= 0 ? box.y - tagH - 3 * scale : box.y + 3 * scale;
      displayCtx.fillStyle = strokeColor;
      roundRectPath(displayCtx, tx, ty, tagW, tagH, 4 * scale);
      displayCtx.fill();
      displayCtx.fillStyle = '#ffffff';
      displayCtx.textBaseline = 'middle';
      displayCtx.fillText(tag, tx + 6 * scale, ty + tagH / 2);

      // 4 Corner resize handles for selected box
      if (selected) {
        const hs = handleSize;
        const corners = [
          [box.x, box.y],
          [box.x + box.w, box.y],
          [box.x, box.y + box.h],
          [box.x + box.w, box.y + box.h]
        ];
        for (const [cx, cy] of corners) {
          displayCtx.fillStyle = '#ffffff';
          displayCtx.strokeStyle = '#1d4ed8';
          displayCtx.lineWidth = Math.max(1.5, 2 * scale);
          displayCtx.fillRect(cx - hs / 2, cy - hs / 2, hs, hs);
          displayCtx.strokeRect(cx - hs / 2, cy - hs / 2, hs, hs);
        }
      }

      displayCtx.restore();
    }

    // Active drawing preview rect
    if (state.drag && state.drag.type === 'draw') {
      const { startX, startY, curX, curY } = state.drag;
      const rx = Math.min(startX, curX);
      const ry = Math.min(startY, curY);
      const rw = Math.abs(curX - startX);
      const rh = Math.abs(curY - startY);
      displayCtx.save();
      displayCtx.strokeStyle = '#1d4ed8';
      displayCtx.lineWidth = lw * 1.3;
      displayCtx.setLineDash([6 * scale, 4 * scale]);
      displayCtx.strokeRect(rx, ry, rw, rh);
      displayCtx.fillStyle = 'rgba(29, 78, 216, 0.14)';
      displayCtx.fillRect(rx, ry, rw, rh);
      displayCtx.restore();
    }
  }

  function updateLoupe(t) {
    const box = getSelectedBox();
    if (!box) {
      elLoupeEmpty.hidden = false;
      elLoupeGrid.hidden = true;
      elLoupeStatusBadge.hidden = true;
      elLoupeTitle.textContent = 'Select a watermark box to compare pixels side by side.';
      return;
    }

    elLoupeEmpty.hidden = true;
    elLoupeGrid.hidden = false;
    elLoupeStatusBadge.hidden = false;
    elLoupeTitle.textContent = `${box.label} · ${modeLabel(box.mode)} (${box.w}×${box.h} px)`;

    const active = isBoxActiveAt(box, t);
    if (!box.enabled) {
      elLoupeStatusBadge.textContent = 'OFF';
      elLoupeStatusBadge.className = 'vwr-status-pill is-off';
    } else if (active) {
      elLoupeStatusBadge.textContent = 'Active';
      elLoupeStatusBadge.className = 'vwr-status-pill';
    } else {
      elLoupeStatusBadge.textContent = `Hidden at ${t.toFixed(2)}s`;
      elLoupeStatusBadge.className = 'vwr-status-pill is-hidden';
    }

    const pad = Math.max(8, Math.round(Math.min(box.w, box.h) * 0.25));
    const lw = elLoupeBefore.width;
    const lh = elLoupeBefore.height;

    const zoomSetting = elLoupeZoom.value;
    let cropW, cropH;
    if (zoomSetting === 'fit') {
      cropW = Math.min(state.sourceW, box.w + pad * 2);
      cropH = Math.min(state.sourceH, box.h + pad * 2);
    } else {
      const z = Number(zoomSetting) || 2;
      cropW = Math.min(state.sourceW, Math.round(lw / z));
      cropH = Math.min(state.sourceH, Math.round(lh / z));
    }

    // Maintain aspect ratio of loupe canvas
    const targetAspect = lw / lh;
    if (cropW / cropH > targetAspect) {
      cropH = Math.min(state.sourceH, cropW / targetAspect);
    } else {
      cropW = Math.min(state.sourceW, cropH * targetAspect);
    }

    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    const sx = clamp(cx - cropW / 2, 0, Math.max(0, state.sourceW - cropW));
    const sy = clamp(cy - cropH / 2, 0, Math.max(0, state.sourceH - cropH));

    loupeBeforeCtx.clearRect(0, 0, lw, lh);
    loupeAfterCtx.clearRect(0, 0, lw, lh);
    loupeBeforeCtx.imageSmoothingEnabled = false;
    loupeAfterCtx.imageSmoothingEnabled = false;
    loupeBeforeCtx.drawImage(rawCanvas, sx, sy, cropW, cropH, 0, 0, lw, lh);
    loupeAfterCtx.drawImage(cleanCanvas, sx, sy, cropW, cropH, 0, 0, lw, lh);

    // Subtle box guide on loupe
    const gx = ((box.x - sx) / cropW) * lw;
    const gy = ((box.y - sy) / cropH) * lh;
    const gw = (box.w / cropW) * lw;
    const gh = (box.h / cropH) * lh;
    for (const ctx of [loupeBeforeCtx, loupeAfterCtx]) {
      ctx.save();
      ctx.strokeStyle = 'rgba(29, 78, 216, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(gx, gy, gw, gh);
      ctx.restore();
    }
  }

  function renderFrame() {
    if (state.sourceType === 'none') return;
    const t = state.currentTime;
    captureSourceFrame(t);
    processActiveBoxes(t);

    if (state.viewMode === 'split') {
      const splitX = Math.round(state.sourceW * state.splitRatio);
      // Left side: original
      displayCtx.save();
      displayCtx.beginPath();
      displayCtx.rect(0, 0, splitX, state.sourceH);
      displayCtx.clip();
      displayCtx.drawImage(rawCanvas, 0, 0);
      displayCtx.restore();

      // Right side: cleaned
      displayCtx.save();
      displayCtx.beginPath();
      displayCtx.rect(splitX, 0, state.sourceW - splitX, state.sourceH);
      displayCtx.clip();
      displayCtx.drawImage(cleanCanvas, 0, 0);
      displayCtx.restore();
    } else if (state.viewMode === 'after') {
      displayCtx.drawImage(cleanCanvas, 0, 0);
    } else {
      displayCtx.drawImage(cleanCanvas, 0, 0);
      drawEditOverlays(t);
    }

    updateLoupe(t);
    updateTimecodeUI();
    updateSelectedTimingBadge();
  }

  function updateSplitPositionUI() {
    const pct = clamp(state.splitRatio * 100, 0, 100);
    const canvasRect = elDisplayCanvas.getBoundingClientRect();
    const wrapRect = elCanvasWrap.getBoundingClientRect();

    if (canvasRect.width > 0 && wrapRect.width > 0) {
      const leftPx = (canvasRect.left - wrapRect.left) + (canvasRect.width * pct) / 100;
      elSplitHandle.style.left = `${leftPx}px`;
    } else {
      elSplitHandle.style.left = `${pct}%`;
    }
    elSplitHandle.setAttribute('aria-valuenow', String(Math.round(pct)));
    elSplitRange.value = String(Math.round(pct));
  }

  function updateTimecodeUI() {
    elTimeCurrent.textContent = formatTime(state.currentTime);
    elTimeTotal.textContent = formatTime(state.duration);
    const ratio = state.duration > 0 ? clamp(state.currentTime / state.duration, 0, 1) : 0;
    elScrubber.value = String(Math.round(ratio * 1000));
    elTimelinePlayhead.style.left = `${ratio * 100}%`;
  }

  function updateSelectedTimingBadge() {
    const box = getSelectedBox();
    if (!box) {
      elBoxTimingStatus.hidden = true;
      return;
    }
    elBoxTimingStatus.hidden = false;
    const active = isBoxActiveAt(box, state.currentTime);
    if (!box.enabled) {
      elBoxTimingStatus.textContent = 'OFF';
      elBoxTimingStatus.className = 'vwr-status-pill is-off';
    } else if (active) {
      elBoxTimingStatus.textContent = 'Active now';
      elBoxTimingStatus.className = 'vwr-status-pill';
    } else {
      elBoxTimingStatus.textContent = 'Outside timing';
      elBoxTimingStatus.className = 'vwr-status-pill is-hidden';
    }
  }

  // =========================================================================
  // UI Sync (Boxes List, Timeline Bars, Inspector, Mode Switch)
  // =========================================================================
  function renderTimelineBars() {
    // Keep playhead element
    elTimelineBars.textContent = '';
    const dur = Math.max(0.01, state.duration);
    for (const box of state.boxes) {
      const seg = document.createElement('div');
      seg.className = 'vwr-timeline-seg';
      if (box.id === state.selectedId) seg.classList.add('is-selected');
      if (!box.enabled) seg.classList.add('is-off');
      const left = clamp((box.start / dur) * 100, 0, 100);
      const right = clamp((box.end / dur) * 100, left, 100);
      seg.style.left = `${left}%`;
      seg.style.width = `${Math.max(1.2, right - left)}%`;
      elTimelineBars.appendChild(seg);
    }
    elTimelineBars.appendChild(elTimelinePlayhead);
  }

  function renderBoxList() {
    elBoxCountBadge.textContent = String(state.boxes.length);
    elBtnClearAll.disabled = state.boxes.length === 0;
    elBoxListEmpty.hidden = state.boxes.length > 0;
    elBoxList.textContent = '';

    for (const box of state.boxes) {
      const li = document.createElement('li');
      li.className = 'vwr-box-item';
      if (box.id === state.selectedId) li.classList.add('is-selected');
      if (!box.enabled) li.classList.add('is-disabled');

      const main = document.createElement('div');
      main.className = 'vwr-box-main';

      const name = document.createElement('div');
      name.className = 'vwr-box-name';
      name.textContent = box.label;

      const sub = document.createElement('div');
      sub.className = 'vwr-box-sub';
      sub.textContent = `${modeLabel(box.mode)} · ${box.start.toFixed(1)}s–${box.end.toFixed(1)}s`;

      main.append(name, sub);

      const btns = document.createElement('div');
      btns.className = 'vwr-box-btns';

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.textContent = box.enabled ? 'ON' : 'OFF';
      toggleBtn.title = box.enabled ? 'Disable box' : 'Enable box';
      toggleBtn.setAttribute('aria-pressed', box.enabled ? 'true' : 'false');
      toggleBtn.addEventListener('click', e => {
        e.stopPropagation();
        pushUndo();
        box.enabled = !box.enabled;
        syncBoxUI();
        renderFrame();
      });

      const dupBtn = document.createElement('button');
      dupBtn.type = 'button';
      dupBtn.textContent = 'Dup';
      dupBtn.title = 'Duplicate box';
      dupBtn.addEventListener('click', e => {
        e.stopPropagation();
        duplicateBox(box.id);
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'vwr-btn-danger-ghost';
      delBtn.textContent = '×';
      delBtn.title = 'Delete box';
      delBtn.setAttribute('aria-label', `Delete ${box.label}`);
      delBtn.addEventListener('click', e => {
        e.stopPropagation();
        deleteBox(box.id);
      });

      btns.append(toggleBtn, dupBtn, delBtn);
      li.append(main, btns);

      li.addEventListener('click', () => {
        state.selectedId = box.id;
        syncBoxUI();
        renderFrame();
      });

      elBoxList.appendChild(li);
    }
  }

  function syncModeParamsVisibility(mode) {
    elParamsUnblend.hidden = mode !== 'unblend';
    elParamsDelogo.hidden = mode !== 'delogo';
    elParamsBlur.hidden = mode !== 'blur';
    elParamsClone.hidden = mode !== 'clone';
  }

  function renderInspector() {
    const box = getSelectedBox();
    if (!box) {
      elInspectorEmpty.hidden = false;
      elInspectorBody.hidden = true;
      elBoxTimingStatus.hidden = true;
      return;
    }

    elInspectorEmpty.hidden = true;
    elInspectorBody.hidden = false;

    if (document.activeElement !== elBoxLabelInput) {
      elBoxLabelInput.value = box.label;
    }
    elBtnBoxToggle.textContent = box.enabled ? 'ON' : 'OFF';
    elBtnBoxToggle.setAttribute('aria-pressed', box.enabled ? 'true' : 'false');
    elBoxMode.value = box.mode;
    syncModeParamsVisibility(box.mode);

    elUnblendPolarity.value = box.unblendPolarity;
    elUnblendStrength.value = String(box.unblendStrength);
    elUnblendStrengthVal.textContent = box.unblendStrength.toFixed(2);
    elUnblendGain.value = String(box.unblendGain);
    elUnblendGainVal.textContent = box.unblendGain.toFixed(2);
    elUnblendFeather.value = String(box.unblendFeather);
    elUnblendFeatherVal.textContent = `${box.unblendFeather} px`;

    elDelogoBorder.value = String(box.delogoBorder);
    elDelogoBorderVal.textContent = `${box.delogoBorder} px`;
    elDelogoFeather.value = String(box.delogoFeather);
    elDelogoFeatherVal.textContent = `${box.delogoFeather} px`;

    elBlurRadius.value = String(box.blurRadius);
    elBlurRadiusVal.textContent = `${box.blurRadius} px`;
    elBlurFeather.value = String(box.blurFeather);
    elBlurFeatherVal.textContent = `${box.blurFeather} px`;

    const maxOff = Math.max(240, Math.round(Math.max(state.sourceW, state.sourceH) * 0.6));
    elCloneOffsetX.min = String(-maxOff);
    elCloneOffsetX.max = String(maxOff);
    elCloneOffsetY.min = String(-maxOff);
    elCloneOffsetY.max = String(maxOff);
    elCloneOffsetX.value = String(box.cloneOffsetX);
    elCloneOffsetXVal.textContent = `${box.cloneOffsetX} px`;
    elCloneOffsetY.value = String(box.cloneOffsetY);
    elCloneOffsetYVal.textContent = `${box.cloneOffsetY} px`;
    elCloneFeather.value = String(box.cloneFeather);
    elCloneFeatherVal.textContent = `${box.cloneFeather} px`;

    elBoxStart.max = String(state.duration.toFixed(2));
    elBoxEnd.max = String(state.duration.toFixed(2));
    if (document.activeElement !== elBoxStart) elBoxStart.value = String(box.start.toFixed(2));
    if (document.activeElement !== elBoxEnd) elBoxEnd.value = String(box.end.toFixed(2));

    if (document.activeElement !== elBoxX) elBoxX.value = String(box.x);
    if (document.activeElement !== elBoxY) elBoxY.value = String(box.y);
    if (document.activeElement !== elBoxW) elBoxW.value = String(box.w);
    if (document.activeElement !== elBoxH) elBoxH.value = String(box.h);

    updateSelectedTimingBadge();
  }

  function syncBoxUI() {
    renderBoxList();
    renderInspector();
    renderTimelineBars();
  }

  function setViewMode(mode) {
    state.viewMode = mode;
    elModeEdit.setAttribute('aria-pressed', mode === 'edit' ? 'true' : 'false');
    elModeAfter.setAttribute('aria-pressed', mode === 'after' ? 'true' : 'false');
    elModeSplit.setAttribute('aria-pressed', mode === 'split' ? 'true' : 'false');

    const isSplit = mode === 'split';
    elSplitHandle.hidden = !isSplit;
    elSplitRange.hidden = !isSplit;
    elSplitBadgeLeft.hidden = !isSplit;
    elSplitBadgeRight.hidden = !isSplit;

    if (mode === 'edit') {
      elDisplayCanvas.style.cursor = 'crosshair';
      elCanvasHint.textContent = 'Drag on video to add a box · Drag corners to resize';
    } else if (mode === 'after') {
      elDisplayCanvas.style.cursor = 'default';
      elCanvasHint.textContent = 'Clean preview without box outlines';
    } else {
      elDisplayCanvas.style.cursor = 'ew-resize';
      elCanvasHint.textContent = 'Drag the split slider left/right to compare Original vs Cleaned';
    }

    renderFrame();
    if (isSplit) updateSplitPositionUI();
  }

  function updatePlayButtonUI() {
    elBtnPlay.textContent = '';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    if (state.playing) {
      const r1 = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      r1.setAttribute('x', '6'); r1.setAttribute('y', '4'); r1.setAttribute('width', '4'); r1.setAttribute('height', '16');
      const r2 = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      r2.setAttribute('x', '14'); r2.setAttribute('y', '4'); r2.setAttribute('width', '4'); r2.setAttribute('height', '16');
      svg.append(r1, r2);
      elBtnPlay.append(svg, document.createTextNode(' Pause'));
    } else {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      p.setAttribute('points', '6 3 20 12 6 21 6 3');
      svg.appendChild(p);
      elBtnPlay.append(svg, document.createTextNode(' Play'));
    }
  }

  function updateMuteButtonUI() {
    elBtnMute.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
    elBtnMute.textContent = state.muted ? 'Muted' : 'Sound';
  }

  // =========================================================================
  // Box CRUD & Presets
  // =========================================================================
  function addPresetBox(preset) {
    if (state.sourceType === 'none') return;
    pushUndo();
    const w = state.sourceW;
    const h = state.sourceH;
    const padX = Math.max(12, Math.round(w * 0.025));
    const padY = Math.max(12, Math.round(h * 0.03));
    const sq = Math.max(40, Math.round(Math.min(w, h) * 0.13));

    let box;
    switch (preset) {
      case 'br':
        box = createBox({ label: 'BR Gemini Sparkle', x: w - sq - padX, y: h - sq - padY, w: sq, h: sq, mode: 'unblend', unblendPolarity: 'light', unblendStrength: 1.00, unblendGain: 1.0, unblendFeather: 6 });
        break;
      case 'bl':
        box = createBox({ label: 'BL Corner', x: padX, y: h - sq - padY, w: sq, h: sq, mode: 'delogo', delogoBorder: 3, delogoFeather: 4 });
        break;
      case 'tr':
        box = createBox({ label: 'TR Corner', x: w - sq - padX, y: padY, w: sq, h: sq, mode: 'delogo', delogoBorder: 3, delogoFeather: 4 });
        break;
      case 'tl':
        box = createBox({ label: 'TL Corner', x: padX, y: padY, w: sq, h: sq, mode: 'delogo', delogoBorder: 3, delogoFeather: 4 });
        break;
      case 'veo': {
        const bw = Math.max(76, Math.round(w * 0.12));
        const bh = Math.max(30, Math.round(h * 0.075));
        box = createBox({ label: 'Veo Text Badge', x: padX, y: h - bh - padY, w: bw, h: bh, mode: 'delogo', delogoBorder: 3, delogoFeather: 3 });
        break;
      }
      case 'custom': {
        const cw = Math.max(64, Math.round(w * 0.14));
        const ch = Math.max(44, Math.round(h * 0.11));
        box = createBox({ label: 'Custom Logo', x: Math.round((w - cw) / 2), y: Math.round((h - ch) / 2), w: cw, h: ch, mode: 'blur', blurRadius: 14, blurFeather: 8 });
        break;
      }
      default:
        box = createBox();
    }
    state.boxes.push(box);
    state.selectedId = box.id;
    syncBoxUI();
    renderFrame();
    setStatus(`Added "${box.label}". Adjust position or removal sliders in Box Inspector.`);
  }

  function duplicateBox(id) {
    const src = state.boxes.find(b => b.id === id);
    if (!src) return;
    pushUndo();
    const copy = createBox({
      ...src,
      label: `${src.label} copy`.slice(0, 48),
      x: src.x + 18,
      y: src.y + 18
    });
    state.boxes.push(copy);
    state.selectedId = copy.id;
    syncBoxUI();
    renderFrame();
    setStatus(`Duplicated "${src.label}".`);
  }

  function deleteBox(id) {
    const idx = state.boxes.findIndex(b => b.id === id);
    if (idx === -1) return;
    pushUndo();
    const removed = state.boxes.splice(idx, 1)[0];
    if (state.selectedId === id) {
      state.selectedId = state.boxes.length ? state.boxes[Math.max(0, idx - 1)].id : null;
    }
    syncBoxUI();
    renderFrame();
    setStatus(`Deleted "${removed.label}". Press Ctrl+Z to undo.`);
  }

  function clearAllBoxes() {
    if (!state.boxes.length) return;
    openConfirm(
      'Clear all watermark boxes?',
      `This will remove all ${state.boxes.length} box(es) from the canvas. You can still recover them with Undo (Ctrl+Z).`,
      () => {
        pushUndo();
        state.boxes = [];
        state.selectedId = null;
        syncBoxUI();
        renderFrame();
        setStatus('Cleared all watermark boxes.');
      }
    );
  }

  // =========================================================================
  // Playback & Seeking
  // =========================================================================
  function stopPlayback() {
    state.playing = false;
    if (state.demoRafId) {
      cancelAnimationFrame(state.demoRafId);
      state.demoRafId = null;
    }
    if (state.videoRafId) {
      cancelAnimationFrame(state.videoRafId);
      state.videoRafId = null;
    }
    if (state.sourceType === 'video' && !elSourceVideo.paused) {
      elSourceVideo.pause();
    }
    updatePlayButtonUI();
  }

  function startPlayback() {
    if (state.sourceType === 'none' || state.exporting) return;
    state.playing = true;
    updatePlayButtonUI();

    if (state.sourceType === 'demo') {
      if (state.currentTime >= state.duration - 0.01) state.currentTime = 0;
      state.demoLastTs = performance.now();
      const tick = now => {
        if (!state.playing || state.sourceType !== 'demo') return;
        const dt = Math.min(0.1, (now - state.demoLastTs) / 1000);
        state.demoLastTs = now;
        state.currentTime += dt;
        if (state.currentTime >= state.duration) {
          state.currentTime = 0;
        }
        renderFrame();
        state.demoRafId = requestAnimationFrame(tick);
      };
      state.demoRafId = requestAnimationFrame(tick);
    } else if (state.sourceType === 'video') {
      if (elSourceVideo.ended || elSourceVideo.currentTime >= state.duration - 0.03) {
        elSourceVideo.currentTime = 0;
      }
      elSourceVideo.muted = state.muted;
      elSourceVideo.play().catch(err => {
        stopPlayback();
        setStatus(err?.message || 'Could not start video playback.', true);
      });
      const tickVideo = () => {
        if (!state.playing || state.sourceType !== 'video') return;
        state.currentTime = elSourceVideo.currentTime;
        renderFrame();
        if (!elSourceVideo.paused && !elSourceVideo.ended) {
          state.videoRafId = requestAnimationFrame(tickVideo);
        } else {
          stopPlayback();
        }
      };
      state.videoRafId = requestAnimationFrame(tickVideo);
    }
  }

  function togglePlay() {
    if (state.playing) stopPlayback();
    else startPlayback();
  }

  function seekTo(sec) {
    if (state.sourceType === 'none') return;
    const t = clamp(sec, 0, Math.max(0, state.duration));
    state.currentTime = t;
    if (state.sourceType === 'demo') {
      renderFrame();
    } else if (state.sourceType === 'video') {
      if (Math.abs(elSourceVideo.currentTime - t) > 0.004) {
        elSourceVideo.currentTime = t;
      } else {
        renderFrame();
      }
    }
  }

  function stepFrame(dir) {
    if (state.exporting || state.sourceType === 'none') return;
    stopPlayback();
    const dt = 1 / (state.fps || 30);
    seekTo(state.currentTime + dir * dt);
  }

  // =========================================================================
  // Loading Video & Demo Clip
  // =========================================================================
  function enterStudioUI() {
    elEmptyState.hidden = true;
    elStudio.hidden = false;
    document.body.classList.add('vwr-active');
    elFileNamePill.textContent = state.fileName;
    elFileNamePill.title = state.fileName;
    elFileMetaPill.textContent = `${state.sourceW}×${state.sourceH} · ${state.duration.toFixed(1)}s`;
    syncBoxUI();
    updatePlayButtonUI();
    updateMuteButtonUI();
    updateUndoButton();
    updateExportCodecHint();
    setViewMode(state.viewMode);
    if (state.viewMode === 'split') requestAnimationFrame(updateSplitPositionUI);
  }

  function loadDemoClip() {
    if (state.exporting) return;
    stopPlayback();
    if (state.videoUrl) {
      URL.revokeObjectURL(state.videoUrl);
      state.videoUrl = null;
    }
    elSourceVideo.removeAttribute('src');
    elSourceVideo.load();

    state.sourceType = 'demo';
    state.fileName = 'demo-gemini-clip.mp4';
    state.sourceW = 960;
    state.sourceH = 540;
    state.duration = 6.0;
    state.fps = 30;
    state.currentTime = 1.6; // Frame where BOTH sparkle & Veo badge are visible!
    state.history = [];
    state.nextBoxId = 1;

    state.boxes = [
      createBox({
        label: 'BR Gemini Sparkle',
        x: 960 - 94,
        y: 540 - 90,
        w: 72,
        h: 72,
        start: 0,
        end: 6.0,
        mode: 'unblend',
        unblendPolarity: 'light',
        unblendStrength: 1.00,
        unblendGain: 1.0,
        unblendFeather: 6
      }),
      createBox({
        label: 'Veo Text Badge',
        x: 20,
        y: 540 - 62,
        w: 100,
        h: 42,
        start: 1.0,
        end: 4.8,
        mode: 'delogo',
        delogoBorder: 3,
        delogoFeather: 3
      })
    ];
    state.selectedId = state.boxes[0].id;
    dismissExportOutput();
    enterStudioUI();
    setStatus('Demo clip loaded with BR Gemini Sparkle & timed Veo badge (1.0s–4.8s). Drag the Before / After split slider or hit Play!');
  }

  function loadVideoFile(file) {
    if (!file || state.exporting) return;
    const isVideo = (file.type && file.type.startsWith('video/')) || /\.(mp4|webm|mov|m4v)$/i.test(file.name);
    if (!isVideo) {
      setStatus('Please select a valid MP4, WebM, or MOV video file.', true);
      return;
    }

    stopPlayback();
    dismissExportOutput();
    setStatus('Loading video locally in browser…');

    const newUrl = URL.createObjectURL(file);
    const onError = () => {
      URL.revokeObjectURL(newUrl);
      elSourceVideo.removeEventListener('loadedmetadata', onMeta);
      elSourceVideo.removeEventListener('error', onError);
      setStatus('Could not decode this video file. Try MP4 (H.264) or WebM.', true);
    };

    const onMeta = () => {
      elSourceVideo.removeEventListener('loadedmetadata', onMeta);
      elSourceVideo.removeEventListener('error', onError);

      if (state.videoUrl) URL.revokeObjectURL(state.videoUrl);
      state.videoUrl = newUrl;
      state.sourceType = 'video';
      state.fileName = file.name || 'uploaded-video.mp4';
      state.sourceW = Math.max(2, elSourceVideo.videoWidth || 640);
      state.sourceH = Math.max(2, elSourceVideo.videoHeight || 360);
      state.duration = Number.isFinite(elSourceVideo.duration) && elSourceVideo.duration > 0 ? elSourceVideo.duration : 0;
      state.fps = 30;
      state.currentTime = 0;
      state.history = [];
      state.nextBoxId = 1;
      state.boxes = [];
      state.selectedId = null;

      elSourceVideo.muted = state.muted;
      elSourceVideo.currentTime = 0;

      // Render once ready
      const onceSeeked = () => {
        elSourceVideo.removeEventListener('seeked', onceSeeked);
        enterStudioUI();
        setStatus(`Loaded "${state.fileName}" (${state.sourceW}×${state.sourceH}). Drag on video or click a preset to mark a watermark.`);
      };
      if (elSourceVideo.readyState >= 2) {
        enterStudioUI();
        setStatus(`Loaded "${state.fileName}" (${state.sourceW}×${state.sourceH}). Drag on video or click a preset to mark a watermark.`);
      } else {
        elSourceVideo.addEventListener('seeked', onceSeeked, { once: true });
      }
    };

    elSourceVideo.addEventListener('loadedmetadata', onMeta, { once: true });
    elSourceVideo.addEventListener('error', onError, { once: true });
    elSourceVideo.src = newUrl;
    elSourceVideo.load();
  }

  // =========================================================================
  // Pointer Interaction on Canvas (Draw / Move / 4-Corner Resize)
  // =========================================================================
  function pointerToSource(e) {
    const rect = elDisplayCanvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * state.sourceW;
    const y = ((e.clientY - rect.top) / rect.height) * state.sourceH;
    return { x: clamp(x, 0, state.sourceW), y: clamp(y, 0, state.sourceH) };
  }

  function hitTestCorner(box, px, py) {
    const hs = getHandleSizeSource() * 1.4;
    const corners = [
      { key: 'nw', x: box.x, y: box.y },
      { key: 'ne', x: box.x + box.w, y: box.y },
      { key: 'sw', x: box.x, y: box.y + box.h },
      { key: 'se', x: box.x + box.w, y: box.y + box.h }
    ];
    for (const c of corners) {
      if (Math.abs(px - c.x) <= hs && Math.abs(py - c.y) <= hs) return c.key;
    }
    return null;
  }

  function hitTestBoxInterior(px, py) {
    // Top-most (last drawn) first
    for (let i = state.boxes.length - 1; i >= 0; i--) {
      const b = state.boxes[i];
      if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) return b;
    }
    return null;
  }

  function onCanvasPointerDown(e) {
    if (state.sourceType === 'none' || state.exporting) return;
    if (state.viewMode === 'split') {
      // Allow dragging directly on canvas in split mode to scrub split line
      state.splitDragging = true;
      updateSplitFromClientX(e.clientX);
      elDisplayCanvas.setPointerCapture?.(e.pointerId);
      return;
    }
    if (state.viewMode !== 'edit') return;

    const { x, y } = pointerToSource(e);
    const sel = getSelectedBox();

    // 1. Corner resize of selected box
    if (sel) {
      const corner = hitTestCorner(sel, x, y);
      if (corner) {
        pushUndo();
        state.drag = {
          type: 'resize',
          corner,
          boxId: sel.id,
          orig: { x: sel.x, y: sel.y, w: sel.w, h: sel.h }
        };
        elDisplayCanvas.setPointerCapture?.(e.pointerId);
        return;
      }
    }

    // 2. Move existing box
    const hit = hitTestBoxInterior(x, y);
    if (hit) {
      state.selectedId = hit.id;
      pushUndo();
      state.drag = {
        type: 'move',
        boxId: hit.id,
        offsetX: x - hit.x,
        offsetY: y - hit.y,
        moved: false
      };
      syncBoxUI();
      renderFrame();
      elDisplayCanvas.setPointerCapture?.(e.pointerId);
      return;
    }

    // 3. Draw new box
    state.drag = {
      type: 'draw',
      startX: x,
      startY: y,
      curX: x,
      curY: y
    };
    elDisplayCanvas.setPointerCapture?.(e.pointerId);
  }

  function onCanvasPointerMove(e) {
    if (state.splitDragging) {
      updateSplitFromClientX(e.clientX);
      return;
    }
    if (state.viewMode !== 'edit') return;

    const { x, y } = pointerToSource(e);

    if (!state.drag) {
      // Dynamic cursor feedback
      const sel = getSelectedBox();
      if (sel) {
        const corner = hitTestCorner(sel, x, y);
        if (corner === 'nw' || corner === 'se') { elDisplayCanvas.style.cursor = 'nwse-resize'; return; }
        if (corner === 'ne' || corner === 'sw') { elDisplayCanvas.style.cursor = 'nesw-resize'; return; }
      }
      elDisplayCanvas.style.cursor = hitTestBoxInterior(x, y) ? 'move' : 'crosshair';
      return;
    }

    if (state.drag.type === 'draw') {
      state.drag.curX = x;
      state.drag.curY = y;
      renderFrame();
      return;
    }

    const box = state.boxes.find(b => b.id === state.drag.boxId);
    if (!box) return;

    if (state.drag.type === 'move') {
      box.x = clamp(Math.round(x - state.drag.offsetX), 0, Math.max(0, state.sourceW - box.w));
      box.y = clamp(Math.round(y - state.drag.offsetY), 0, Math.max(0, state.sourceH - box.h));
      state.drag.moved = true;
      renderInspector();
      renderFrame();
      return;
    }

    if (state.drag.type === 'resize') {
      const o = state.drag.orig;
      const minSize = 10;
      let x1 = o.x;
      let y1 = o.y;
      let x2 = o.x + o.w;
      let y2 = o.y + o.h;
      const c = state.drag.corner;
      if (c === 'nw' || c === 'sw') x1 = clamp(Math.round(x), 0, x2 - minSize);
      if (c === 'ne' || c === 'se') x2 = clamp(Math.round(x), x1 + minSize, state.sourceW);
      if (c === 'nw' || c === 'ne') y1 = clamp(Math.round(y), 0, y2 - minSize);
      if (c === 'sw' || c === 'se') y2 = clamp(Math.round(y), y1 + minSize, state.sourceH);
      box.x = x1;
      box.y = y1;
      box.w = Math.max(minSize, x2 - x1);
      box.h = Math.max(minSize, y2 - y1);
      renderInspector();
      renderFrame();
    }
  }

  function onCanvasPointerUp(e) {
    if (state.splitDragging) {
      state.splitDragging = false;
      elDisplayCanvas.releasePointerCapture?.(e.pointerId);
      return;
    }
    if (!state.drag) return;
    elDisplayCanvas.releasePointerCapture?.(e.pointerId);

    const d = state.drag;
    state.drag = null;

    if (d.type === 'draw') {
      const rx = Math.round(Math.min(d.startX, d.curX));
      const ry = Math.round(Math.min(d.startY, d.curY));
      const rw = Math.round(Math.abs(d.curX - d.startX));
      const rh = Math.round(Math.abs(d.curY - d.startY));
      if (rw >= 10 && rh >= 10) {
        pushUndo();
        const nb = createBox({
          label: `Watermark ${state.boxes.length + 1}`,
          x: rx, y: ry, w: rw, h: rh,
          mode: 'unblend'
        });
        state.boxes.push(nb);
        state.selectedId = nb.id;
        syncBoxUI();
        setStatus(`Created box "${nb.label}" (${nb.w}×${nb.h} px).`);
      }
      renderFrame();
      return;
    }

    if (d.type === 'move' && !d.moved) {
      // Just a click selection — remove redundant undo entry
      state.history.pop();
      updateUndoButton();
    } else {
      syncBoxUI();
    }
    renderFrame();
  }

  // Split Handle Dragging
  function updateSplitFromClientX(clientX) {
    const rect = elDisplayCanvas.getBoundingClientRect();
    if (rect.width <= 0) return;
    state.splitRatio = clamp((clientX - rect.left) / rect.width, 0, 1);
    updateSplitPositionUI();
    renderFrame();
  }

  // =========================================================================
  // Export (MediaRecorder + Audio Track Preservation + Cancel)
  // =========================================================================
  function pickExportMime(choice) {
    if (typeof MediaRecorder === 'undefined') {
      return { mime: '', ext: 'webm', supported: false, label: 'MediaRecorder not supported in this browser' };
    }
    const candidates = {
      auto: [
        { mime: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4', label: 'MP4 (H.264/AAC)' },
        { mime: 'video/mp4', ext: 'mp4', label: 'MP4' },
        { mime: 'video/webm;codecs=vp9,opus', ext: 'webm', label: 'WebM (VP9/Opus)' },
        { mime: 'video/webm;codecs=vp9', ext: 'webm', label: 'WebM (VP9)' },
        { mime: 'video/webm;codecs=vp8,opus', ext: 'webm', label: 'WebM (VP8/Opus)' },
        { mime: 'video/webm;codecs=vp8', ext: 'webm', label: 'WebM (VP8)' },
        { mime: 'video/webm', ext: 'webm', label: 'WebM' }
      ],
      vp9: [
        { mime: 'video/webm;codecs=vp9,opus', ext: 'webm', label: 'WebM (VP9/Opus)' },
        { mime: 'video/webm;codecs=vp9', ext: 'webm', label: 'WebM (VP9)' }
      ],
      vp8: [
        { mime: 'video/webm;codecs=vp8,opus', ext: 'webm', label: 'WebM (VP8/Opus)' },
        { mime: 'video/webm;codecs=vp8', ext: 'webm', label: 'WebM (VP8)' }
      ],
      mp4: [
        { mime: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4', label: 'MP4 (H.264/AAC)' },
        { mime: 'video/mp4;codecs=avc1', ext: 'mp4', label: 'MP4 (H.264)' },
        { mime: 'video/mp4', ext: 'mp4', label: 'MP4' }
      ]
    };

    const list = candidates[choice] || candidates.auto;
    for (const c of list) {
      if (MediaRecorder.isTypeSupported(c.mime)) {
        return { ...c, supported: true };
      }
    }
    if (choice !== 'auto') {
      // Fallback to auto
      return { ...pickExportMime('auto'), fallbackFrom: choice };
    }
    return { mime: '', ext: 'webm', supported: true, label: 'Browser default WebM' };
  }

  function updateExportCodecHint() {
    const info = pickExportMime(elExportFormat.value);
    const audioNote = state.sourceType === 'demo'
      ? 'Demo clip has no original audio track.'
      : (elExportAudio.checked ? 'Audio preservation enabled.' : 'Video only (audio stripped).');
    const fb = info.fallbackFrom ? ` (${info.fallbackFrom.toUpperCase()} unsupported here; using ${info.label})` : '';
    elExportCodecHint.textContent = `Output: ${info.label}${fb} · ${audioNote}`;
  }

  function dismissExportOutput() {
    if (state.exportUrl) {
      elExportOutputVideo.pause();
      elExportOutputVideo.removeAttribute('src');
      elExportOutputVideo.load();
      URL.revokeObjectURL(state.exportUrl);
      state.exportUrl = null;
    }
    elExportOutputCard.hidden = true;
  }

  function getPreservedAudioTrack() {
    if (state.sourceType !== 'video' || !elExportAudio.checked || state.muted) {
      return { track: null, note: '' };
    }

    // Primary: video.captureStream() / mozCaptureStream()
    try {
      const cap = typeof elSourceVideo.captureStream === 'function'
        ? elSourceVideo.captureStream()
        : typeof elSourceVideo.mozCaptureStream === 'function'
          ? elSourceVideo.mozCaptureStream()
          : null;
      if (cap) {
        const audioTracks = cap.getAudioTracks();
        if (audioTracks.length > 0) {
          return { track: audioTracks[0], note: 'Audio via captureStream' };
        }
      }
    } catch {
      // Fall through to Web Audio fallback
    }

    // Fallback: Web Audio API createMediaElementSource
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        if (!state.exportAudioCtx) {
          state.exportAudioCtx = new AudioCtx();
          state.exportAudioSource = state.exportAudioCtx.createMediaElementSource(elSourceVideo);
          state.exportAudioDest = state.exportAudioCtx.createMediaStreamDestination();
          state.exportAudioSource.connect(state.exportAudioDest);
          state.exportAudioSource.connect(state.exportAudioCtx.destination);
        }
        if (state.exportAudioCtx.state === 'suspended') {
          state.exportAudioCtx.resume().catch(() => {});
        }
        const tracks = state.exportAudioDest.stream.getAudioTracks();
        if (tracks.length > 0) {
          return { track: tracks[0], note: 'Audio via Web Audio API' };
        }
      }
    } catch {
      // Safe fallback to video-only
    }

    return { track: null, note: 'No audio track available (video only)' };
  }

  function setExportProgress(pct, label) {
    const p = clamp(Math.round(pct), 0, 100);
    elExportProgressFill.style.width = `${p}%`;
    elExportProgressBar.setAttribute('aria-valuenow', String(p));
    elExportProgressText.textContent = label;
  }

  async function startExport() {
    if (state.sourceType === 'none' || state.exporting) return;
    if (typeof MediaRecorder === 'undefined') {
      setStatus('MediaRecorder is not available in this browser. Try Chrome, Edge, or Firefox.', true);
      return;
    }

    stopPlayback();
    dismissExportOutput();

    const formatInfo = pickExportMime(elExportFormat.value);
    const bitrate = Number(elExportBitrate.value) || 8000000;
    const savedTime = state.currentTime;
    const dur = Math.max(0.1, state.duration);

    state.exporting = true;
    state.exportCancel = false;
    elBtnExport.disabled = true;
    elExportProgressWrap.hidden = false;
    setExportProgress(0, 'Preparing export stream…');
    setStatus('Exporting cleaned video in real time… Keep this tab visible.');

    ensureBufferSizes();
    const outCanvas = document.createElement('canvas');
    outCanvas.width = state.sourceW;
    outCanvas.height = state.sourceH;
    const outCtx = outCanvas.getContext('2d', { alpha: false });

    const stream = outCanvas.captureStream(30);
    const audioInfo = getPreservedAudioTrack();
    if (audioInfo.track) {
      stream.addTrack(audioInfo.track);
    }

    const recorderOpts = { videoBitsPerSecond: bitrate };
    if (formatInfo.mime) recorderOpts.mimeType = formatInfo.mime;

    let recorder;
    try {
      recorder = new MediaRecorder(stream, recorderOpts);
    } catch {
      try {
        recorder = new MediaRecorder(stream);
      } catch (err) {
        state.exporting = false;
        elBtnExport.disabled = false;
        elExportProgressWrap.hidden = true;
        setStatus(`Export failed to start: ${err?.message || err}`, true);
        return;
      }
    }

    state.mediaRecorder = recorder;
    const chunks = [];
    let rafId = null;

    const finishPromise = new Promise(resolve => {
      recorder.ondataavailable = e => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => resolve();
      recorder.onerror = () => resolve();
    });

    const stopAndCleanupUI = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (state.sourceType === 'video') {
        elSourceVideo.pause();
        elSourceVideo.currentTime = savedTime;
      } else {
        state.currentTime = savedTime;
      }
      state.exporting = false;
      state.mediaRecorder = null;
      elBtnExport.disabled = false;
      elExportProgressWrap.hidden = true;
      renderFrame();
    };

    try {
      if (state.sourceType === 'video') {
        elSourceVideo.currentTime = 0;
        elSourceVideo.muted = state.muted;
        await new Promise(resolve => {
          const done = () => resolve();
          elSourceVideo.addEventListener('seeked', done, { once: true });
          setTimeout(done, 400);
        });
        captureSourceFrame(0);
        processActiveBoxes(0);
        outCtx.drawImage(cleanCanvas, 0, 0);
        recorder.start(250);
        await elSourceVideo.play();

        const drawLoop = () => {
          if (state.exportCancel) {
            if (recorder.state !== 'inactive') recorder.stop();
            return;
          }
          const t = elSourceVideo.currentTime;
          state.currentTime = t;
          captureSourceFrame(t);
          processActiveBoxes(t);
          outCtx.drawImage(cleanCanvas, 0, 0);
          displayCtx.drawImage(cleanCanvas, 0, 0);
          updateTimecodeUI();

          const pct = (t / dur) * 100;
          setExportProgress(pct, `Exporting ${Math.round(clamp(pct, 0, 100))}% · ${t.toFixed(1)}s / ${dur.toFixed(1)}s`);

          if (elSourceVideo.ended || t >= dur - 0.03) {
            if (recorder.state !== 'inactive') recorder.stop();
            return;
          }
          rafId = requestAnimationFrame(drawLoop);
        };
        rafId = requestAnimationFrame(drawLoop);
      } else {
        // Demo procedural export at real-time 30fps
        const startPerf = performance.now();
        captureSourceFrame(0);
        processActiveBoxes(0);
        outCtx.drawImage(cleanCanvas, 0, 0);
        recorder.start(250);

        const drawDemoLoop = now => {
          if (state.exportCancel) {
            if (recorder.state !== 'inactive') recorder.stop();
            return;
          }
          const t = Math.min(dur, (now - startPerf) / 1000);
          state.currentTime = t;
          captureSourceFrame(t);
          processActiveBoxes(t);
          outCtx.drawImage(cleanCanvas, 0, 0);
          displayCtx.drawImage(cleanCanvas, 0, 0);
          updateTimecodeUI();

          const pct = (t / dur) * 100;
          setExportProgress(pct, `Exporting ${Math.round(clamp(pct, 0, 100))}% · ${t.toFixed(1)}s / ${dur.toFixed(1)}s`);

          if (t >= dur) {
            if (recorder.state !== 'inactive') recorder.stop();
            return;
          }
          rafId = requestAnimationFrame(drawDemoLoop);
        };
        rafId = requestAnimationFrame(drawDemoLoop);
      }

      await finishPromise;
      const wasCancelled = state.exportCancel;
      stopAndCleanupUI();

      if (wasCancelled) {
        setStatus('Export cancelled.');
        return;
      }

      const finalMime = recorder.mimeType || formatInfo.mime || 'video/webm';
      const ext = finalMime.includes('mp4') ? 'mp4' : 'webm';
      const blob = new Blob(chunks, { type: finalMime });
      if (!blob.size) {
        setStatus('Export finished with empty output. Try switching Format / Codec to WebM (VP8) or Auto.', true);
        return;
      }

      state.exportUrl = URL.createObjectURL(blob);
      state.exportFilename = `${sanitizeFilenameBase(state.fileName)}-cleaned.${ext}`;
      elExportOutputVideo.src = state.exportUrl;
      const audioMeta = audioInfo.note ? ` · ${audioInfo.note}` : '';
      elExportOutputMeta.textContent = `${state.exportFilename} · ${formatBytes(blob.size)} · ${(bitrate / 1e6).toFixed(0)} Mbps${audioMeta}`;
      elExportOutputCard.hidden = false;
      setStatus(`Export complete! Ready to download ${state.exportFilename} (${formatBytes(blob.size)}).`);
    } catch (err) {
      stopAndCleanupUI();
      setStatus(`Export failed: ${err?.message || err}`, true);
    }
  }

  function cancelExport() {
    if (!state.exporting) return;
    state.exportCancel = true;
    setExportProgress(Number(elExportProgressBar.getAttribute('aria-valuenow')) || 0, 'Cancelling…');
  }

  function downloadExport() {
    if (!state.exportUrl) return;
    const a = document.createElement('a');
    a.href = state.exportUrl;
    a.download = state.exportFilename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function saveSnapshotPNG() {
    if (state.sourceType === 'none') return;
    captureSourceFrame(state.currentTime);
    processActiveBoxes(state.currentTime);
    cleanCanvas.toBlob(blob => {
      if (!blob) {
        setStatus('Could not create PNG snapshot.', true);
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${sanitizeFilenameBase(state.fileName)}-frame-${state.currentTime.toFixed(2).replace('.', 's')}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 15000);
      setStatus('Saved cleaned frame as PNG.');
    }, 'image/png');
  }

  // =========================================================================
  // Event Wiring
  // =========================================================================
  // Upload / Drop
  elBtnPickFile.addEventListener('click', e => {
    e.stopPropagation();
    elFileInput.click();
  });
  elBtnReplaceFile.addEventListener('click', () => elFileInput.click());
  elBtnDemoEmpty.addEventListener('click', e => {
    e.stopPropagation();
    loadDemoClip();
  });
  elBtnDemoTop.addEventListener('click', loadDemoClip);

  elDropZone.addEventListener('click', () => elFileInput.click());
  elDropZone.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      elFileInput.click();
    }
  });
  elFileInput.addEventListener('change', () => {
    const file = elFileInput.files && elFileInput.files[0];
    if (file) loadVideoFile(file);
    elFileInput.value = '';
  });

  for (const evName of ['dragenter', 'dragover']) {
    elDropZone.addEventListener(evName, e => {
      e.preventDefault();
      e.stopPropagation();
      elDropZone.classList.add('dragover');
    });
  }
  for (const evName of ['dragleave', 'drop']) {
    elDropZone.addEventListener(evName, e => {
      e.preventDefault();
      e.stopPropagation();
      elDropZone.classList.remove('dragover');
    });
  }
  elDropZone.addEventListener('drop', e => {
    const file = e.dataTransfer?.files?.[0];
    if (file) loadVideoFile(file);
  });

  // Top bar actions
  elBtnUndo.addEventListener('click', undo);
  elBtnSnapshot.addEventListener('click', saveSnapshotPNG);

  // Mode segmented switch
  elModeEdit.addEventListener('click', () => setViewMode('edit'));
  elModeAfter.addEventListener('click', () => setViewMode('after'));
  elModeSplit.addEventListener('click', () => setViewMode('split'));

  // Canvas pointer events
  elDisplayCanvas.addEventListener('pointerdown', onCanvasPointerDown);
  window.addEventListener('pointermove', onCanvasPointerMove);
  window.addEventListener('pointerup', onCanvasPointerUp);
  window.addEventListener('pointercancel', onCanvasPointerUp);

  // Split handle drag + keyboard + mobile range
  elSplitHandle.addEventListener('pointerdown', e => {
    e.preventDefault();
    state.splitDragging = true;
    elSplitHandle.setPointerCapture?.(e.pointerId);
  });
  elSplitHandle.addEventListener('pointerup', e => {
    state.splitDragging = false;
    elSplitHandle.releasePointerCapture?.(e.pointerId);
  });
  elSplitHandle.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      state.splitRatio = clamp(state.splitRatio - 0.04, 0, 1);
      updateSplitPositionUI();
      renderFrame();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      state.splitRatio = clamp(state.splitRatio + 0.04, 0, 1);
      updateSplitPositionUI();
      renderFrame();
    }
  });
  elSplitRange.addEventListener('input', () => {
    state.splitRatio = clamp(Number(elSplitRange.value) / 100, 0, 1);
    updateSplitPositionUI();
    renderFrame();
  });
  window.addEventListener('resize', () => {
    if (state.viewMode === 'split') updateSplitPositionUI();
    if (state.viewMode === 'edit' && state.sourceType !== 'none') renderFrame();
  });

  // Playback controls
  elBtnPlay.addEventListener('click', togglePlay);
  elBtnPrevFrame.addEventListener('click', () => stepFrame(-1));
  elBtnNextFrame.addEventListener('click', () => stepFrame(1));
  elBtnMute.addEventListener('click', () => {
    state.muted = !state.muted;
    elSourceVideo.muted = state.muted;
    updateMuteButtonUI();
    updateExportCodecHint();
  });

  elScrubber.addEventListener('input', () => {
    if (state.exporting || state.sourceType === 'none') return;
    const ratio = Number(elScrubber.value) / 1000;
    seekTo(ratio * state.duration);
  });

  elSourceVideo.addEventListener('seeked', () => {
    if (state.sourceType === 'video' && !state.exporting) {
      state.currentTime = elSourceVideo.currentTime;
      renderFrame();
    }
  });
  elSourceVideo.addEventListener('ended', () => {
    if (state.sourceType === 'video' && !state.exporting) {
      stopPlayback();
      renderFrame();
    }
  });

  // Loupe zoom
  elLoupeZoom.addEventListener('change', () => {
    if (state.sourceType !== 'none') updateLoupe(state.currentTime);
  });

  // Presets & Box List buttons
  elPresetBR.addEventListener('click', () => addPresetBox('br'));
  elPresetBL.addEventListener('click', () => addPresetBox('bl'));
  elPresetTR.addEventListener('click', () => addPresetBox('tr'));
  elPresetTL.addEventListener('click', () => addPresetBox('tl'));
  elPresetVeo.addEventListener('click', () => addPresetBox('veo'));
  elPresetCustom.addEventListener('click', () => addPresetBox('custom'));

  elBtnAddBox.addEventListener('click', () => addPresetBox('br'));
  elBtnClearAll.addEventListener('click', clearAllBoxes);

  // Selected Box Inspector events
  function bindSliderWithUndo(inputEl, applyFn) {
    inputEl.addEventListener('pointerdown', () => { state.pendingSliderUndo = true; });
    inputEl.addEventListener('keydown', () => { state.pendingSliderUndo = true; });
    inputEl.addEventListener('input', () => {
      const box = getSelectedBox();
      if (!box) return;
      if (state.pendingSliderUndo) {
        pushUndo();
        state.pendingSliderUndo = false;
      }
      applyFn(box, Number(inputEl.value));
      renderInspector();
      renderBoxList();
      renderFrame();
    });
  }

  elBoxLabelInput.addEventListener('focus', () => {
    const box = getSelectedBox();
    if (box) elBoxLabelInput.dataset.origLabel = box.label;
  });
  elBoxLabelInput.addEventListener('input', () => {
    const box = getSelectedBox();
    if (!box) return;
    box.label = elBoxLabelInput.value.slice(0, 48);
    renderBoxList();
    renderFrame();
  });
  elBoxLabelInput.addEventListener('blur', () => {
    const box = getSelectedBox();
    if (!box) return;
    if (!box.label.trim()) {
      box.label = elBoxLabelInput.dataset.origLabel || `Watermark ${box.id}`;
      elBoxLabelInput.value = box.label;
      renderBoxList();
      renderFrame();
    }
  });

  elBtnBoxToggle.addEventListener('click', () => {
    const box = getSelectedBox();
    if (!box) return;
    pushUndo();
    box.enabled = !box.enabled;
    syncBoxUI();
    renderFrame();
  });

  elBtnBoxDuplicate.addEventListener('click', () => {
    if (state.selectedId != null) duplicateBox(state.selectedId);
  });

  elBtnBoxDelete.addEventListener('click', () => {
    if (state.selectedId != null) deleteBox(state.selectedId);
  });

  elBoxMode.addEventListener('change', () => {
    const box = getSelectedBox();
    if (!box) return;
    pushUndo();
    box.mode = elBoxMode.value;
    syncBoxUI();
    renderFrame();
  });

  elUnblendPolarity.addEventListener('change', () => {
    const box = getSelectedBox();
    if (!box) return;
    pushUndo();
    box.unblendPolarity = elUnblendPolarity.value;
    renderFrame();
  });

  bindSliderWithUndo(elUnblendStrength, (box, v) => { box.unblendStrength = v; });
  bindSliderWithUndo(elUnblendGain, (box, v) => { box.unblendGain = v; });
  bindSliderWithUndo(elUnblendFeather, (box, v) => { box.unblendFeather = Math.round(v); });

  bindSliderWithUndo(elDelogoBorder, (box, v) => { box.delogoBorder = Math.round(v); });
  bindSliderWithUndo(elDelogoFeather, (box, v) => { box.delogoFeather = Math.round(v); });

  bindSliderWithUndo(elBlurRadius, (box, v) => { box.blurRadius = Math.round(v); });
  bindSliderWithUndo(elBlurFeather, (box, v) => { box.blurFeather = Math.round(v); });

  bindSliderWithUndo(elCloneOffsetX, (box, v) => { box.cloneOffsetX = Math.round(v); });
  bindSliderWithUndo(elCloneOffsetY, (box, v) => { box.cloneOffsetY = Math.round(v); });
  bindSliderWithUndo(elCloneFeather, (box, v) => { box.cloneFeather = Math.round(v); });

  function nudgeClone(dx, dy) {
    const box = getSelectedBox();
    if (!box) return;
    pushUndo();
    box.cloneOffsetX = Math.round(box.cloneOffsetX + dx);
    box.cloneOffsetY = Math.round(box.cloneOffsetY + dy);
    renderInspector();
    renderFrame();
  }
  elBtnNudgeLeft.addEventListener('click', () => nudgeClone(-4, 0));
  elBtnNudgeRight.addEventListener('click', () => nudgeClone(4, 0));
  elBtnNudgeUp.addEventListener('click', () => nudgeClone(0, -4));
  elBtnNudgeDown.addEventListener('click', () => nudgeClone(0, 4));

  // Timing inputs
  function applyTimingChange() {
    const box = getSelectedBox();
    if (!box) return;
    const s = clamp(Number(elBoxStart.value), 0, state.duration);
    const e = clamp(Number(elBoxEnd.value), 0, state.duration);
    box.start = Number(Math.min(s, e).toFixed(2));
    box.end = Number(Math.max(s, e).toFixed(2));
    syncBoxUI();
    renderFrame();
  }
  elBoxStart.addEventListener('change', () => { pushUndo(); applyTimingChange(); });
  elBoxEnd.addEventListener('change', () => { pushUndo(); applyTimingChange(); });

  elBtnSetStartNow.addEventListener('click', () => {
    const box = getSelectedBox();
    if (!box) return;
    pushUndo();
    box.start = Number(clamp(state.currentTime, 0, state.duration).toFixed(2));
    if (box.end < box.start) box.end = box.start;
    syncBoxUI();
    renderFrame();
  });

  elBtnSetEndNow.addEventListener('click', () => {
    const box = getSelectedBox();
    if (!box) return;
    pushUndo();
    box.end = Number(clamp(state.currentTime, 0, state.duration).toFixed(2));
    if (box.start > box.end) box.start = box.end;
    syncBoxUI();
    renderFrame();
  });

  elBtnFullClip.addEventListener('click', () => {
    const box = getSelectedBox();
    if (!box) return;
    pushUndo();
    box.start = 0;
    box.end = Number(state.duration.toFixed(2));
    syncBoxUI();
    renderFrame();
  });

  // Coordinate inputs
  function applyCoordChange() {
    const box = getSelectedBox();
    if (!box) return;
    box.x = Number(elBoxX.value);
    box.y = Number(elBoxY.value);
    box.w = Number(elBoxW.value);
    box.h = Number(elBoxH.value);
    clampBoxToSource(box);
    syncBoxUI();
    renderFrame();
  }
  for (const el of [elBoxX, elBoxY, elBoxW, elBoxH]) {
    el.addEventListener('change', () => { pushUndo(); applyCoordChange(); });
  }

  // Export events
  elExportFormat.addEventListener('change', updateExportCodecHint);
  elExportAudio.addEventListener('change', updateExportCodecHint);
  elBtnExport.addEventListener('click', startExport);
  elBtnCancelExport.addEventListener('click', cancelExport);
  elBtnDownloadExport.addEventListener('click', downloadExport);
  elBtnDismissExport.addEventListener('click', dismissExportOutput);

  // Confirm Dialog
  elBtnConfirmCancel.addEventListener('click', () => {
    state.confirmCallback = null;
    elConfirmDialog.close();
  });
  elBtnConfirmOk.addEventListener('click', () => {
    const fn = state.confirmCallback;
    state.confirmCallback = null;
    elConfirmDialog.close();
    if (typeof fn === 'function') fn();
  });
  elConfirmDialog.addEventListener('click', e => {
    if (e.target === elConfirmDialog) {
      state.confirmCallback = null;
      elConfirmDialog.close();
    }
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', e => {
    if (state.sourceType === 'none' || elConfirmDialog.open) return;
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    const isInput = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable;
    const finderOpen = byId('finder')?.open;
    if (finderOpen) return;

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !isInput) {
      e.preventDefault();
      undo();
      return;
    }

    if (isInput) return;

    if (e.key === ' ') {
      e.preventDefault();
      togglePlay();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepFrame(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepFrame(1);
    } else if ((e.key === 'Delete' || e.key === 'Backspace') && state.selectedId != null && !state.exporting) {
      e.preventDefault();
      deleteBox(state.selectedId);
    }
  });

  // Clean up object URLs on unload
  window.addEventListener('beforeunload', () => {
    if (state.videoUrl) URL.revokeObjectURL(state.videoUrl);
    if (state.exportUrl) URL.revokeObjectURL(state.exportUrl);
  });

  // Initial codec hint
  updateExportCodecHint();
})();
