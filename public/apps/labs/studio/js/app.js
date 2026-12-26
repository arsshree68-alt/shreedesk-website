/**
 * ShreeDesk Video & Image Editor — Unified Client-Side Controller
 * Supports animated Video <-> Image switch, multi-clip Merge & Split,
 * WAV Audio Extraction, Remove Watermark (Gemini/Veo presets + general),
 * Add Logo/Text Watermark, Dedicated Preview, and Dark-Blue Export.
 */

import { getProfileBox, autoDetectSparkle, applyBoxesToImageData } from './watermark-engine.js';
import {
  loadSavedLogos,
  saveLogoToLibrary,
  createDefaultReplacement,
  computeSnapRect,
  drawOverlay,
  getCachedLogoImage,
} from './overlay-manager.js';
import { wireUploader } from './uploader.js';
import { formatTime, buildFilmstrip } from './timeline.js';
import { canUseWebCodecsH264, exportVideo, buildZipBlob } from './video-exporter.js';
import { extractAudioWav } from './audio-wav.js';

const $ = (id) => document.getElementById(id);
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const baseName = (n) => (n || 'media').replace(/\.[^.]+$/, '');

// =========================================================================
// State
// =========================================================================
const state = {
  mode: 'video', // Default Video Editor! ('video' | 'image')
  viewMode: 'edit', // 'edit' | 'clean' | 'split'
  insTab: 'remove', // 'remove' | 'replace' | 'edit' | 'audio'
  splitPos: 0.5,
  peekOriginal: false,

  images: [], // { id, name, origCanvas, width, height, thumbUrl, boxes: [] }
  activeImgIdx: -1,

  video: {
    active: false,
    clips: [], // { id, name, isDemo, file, url, el, width, height, duration, trimStart, trimEnd }
    activeClipIdx: -1,
    fps: 30,
    currentTime: 0,
    playing: false,
    muted: false,
    volume: 1,
    boxes: [],
    lastBlob: null,
    lastExt: 'mp4',
  },

  selectedBoxId: null,
  nextId: 1,

  replacement: createDefaultReplacement(),
  extraOverlay: {
    enabled: false,
    kind: 'badge',
    text: 'shreedesk.in',
    font: 'Manrope',
    fontWeight: '700',
    textColor: '#0c1933',
    bgColor: '#ffffff',
    bgPill: true,
    shadow: true,
    padding: 8,
    radius: 10,
    x: 24,
    y: 24,
    w: 150,
    h: 38,
    scale: 1,
    opacity: 0.92,
    rotation: 0,
    blendMode: 'source-over',
    fullVideo: true,
  },
  framing: { aspect: 'original', bgFill: 'blur', bright: 100, contrast: 100 },

  undoStack: [],
  redoStack: [],
  drag: null,
  exportCancelled: false,
  rafId: 0,
};

const rawBuf = document.createElement('canvas');
const rawCtx = rawBuf.getContext('2d', { willReadFrequently: true });
const cleanBuf = document.createElement('canvas');
const cleanCtx = cleanBuf.getContext('2d', { willReadFrequently: true });
const stageCanvas = $('stageCanvas');
const stageCtx = stageCanvas.getContext('2d');

// =========================================================================
// Helpers
// =========================================================================
function toast(msg, kind = 'info', ms = 3000) {
  const host = $('toastHost');
  const el = document.createElement('div');
  el.className = `sd-toast${kind === 'err' ? ' is-err' : kind === 'ok' ? ' is-ok' : ''}`;
  el.textContent = msg;
  host.appendChild(el);
  setTimeout(() => el.remove(), ms);
}

function askConfirm(title, message) {
  return new Promise((resolve) => {
    const dlg = $('confirmDlg');
    $('dlgTitle').textContent = title;
    $('dlgMsg').textContent = message;
    const done = (v) => { dlg.close(); $('dlgOk').onclick = null; $('dlgCancel').onclick = null; resolve(v); };
    $('dlgOk').onclick = () => done(true);
    $('dlgCancel').onclick = () => done(false);
    dlg.showModal();
  });
}

function activeClip() {
  if (!state.video.active || state.video.activeClipIdx < 0) return null;
  return state.video.clips[state.video.activeClipIdx] || null;
}

function totalClipsDuration() {
  return state.video.clips.reduce((acc, c) => acc + Math.max(0.1, c.trimEnd - c.trimStart), 0);
}

function activeMedia() {
  if (state.mode === 'image') {
    const item = state.images[state.activeImgIdx];
    return item ? { kind: 'image', w: item.width, h: item.height, boxes: item.boxes, name: item.name, item } : null;
  }
  const c = activeClip();
  return c ? { kind: 'video', w: c.width, h: c.height, boxes: state.video.boxes, name: c.name, clip: c } : null;
}

function getSelectedBox() {
  const m = activeMedia();
  return m ? m.boxes.find((b) => b.id === state.selectedBoxId) || null : null;
}

function setStatus(label, done = false) {
  const pill = $('statusBadge');
  if (!activeMedia()) { pill.hidden = true; return; }
  pill.hidden = false;
  pill.textContent = label;
  pill.classList.toggle('is-done', done);
}

function pushUndo() {
  const m = activeMedia();
  if (!m) return;
  const snap = JSON.stringify({ boxes: m.boxes, replacement: state.replacement, extraOverlay: state.extraOverlay, framing: state.framing });
  if (state.undoStack[state.undoStack.length - 1] === snap) return;
  state.undoStack.push(snap);
  if (state.undoStack.length > 30) state.undoStack.shift();
  state.redoStack = [];
  syncUndoBtns();
}

function applySnapshot(s) {
  const m = activeMedia();
  if (!m) return;
  const p = JSON.parse(s);
  m.boxes.splice(0, m.boxes.length, ...p.boxes);
  state.replacement = p.replacement;
  state.extraOverlay = p.extraOverlay;
  state.framing = p.framing;
  syncAllControls();
  renderCurrent();
}

function syncUndoBtns() {
  $('btnUndo').disabled = state.undoStack.length === 0;
  $('btnRedo').disabled = state.redoStack.length === 0;
}

// =========================================================================
// Procedural Demo Assets
// =========================================================================
function drawDemoSparkle(ctx, cx, cy, size, alpha) {
  const r = size * 0.42, k = r * 0.22;
  ctx.save();
  ctx.fillStyle = `rgba(255,255,255,${alpha})`;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx + k, cy - k, cx + r, cy);
  ctx.quadraticCurveTo(cx + k, cy + k, cx, cy + r);
  ctx.quadraticCurveTo(cx - k, cy + k, cx - r, cy);
  ctx.quadraticCurveTo(cx - k, cy - k, cx, cy - r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function buildDemoImageCanvas() {
  const w = 1200, h = 800;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  sky.addColorStop(0, '#132a4f'); sky.addColorStop(0.55, '#3b6ea5'); sky.addColorStop(1, '#f4b57e');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#1e3352';
  ctx.beginPath(); ctx.moveTo(0, h * 0.7); ctx.lineTo(260, h * 0.48); ctx.lineTo(540, h * 0.62);
  ctx.lineTo(820, h * 0.45); ctx.lineTo(w, h * 0.56); ctx.lineTo(w, h * 0.76); ctx.lineTo(0, h * 0.76); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1b3556'; ctx.fillRect(0, h * 0.68, w, h * 0.32);
  drawDemoSparkle(ctx, w - 76, h - 76, 84, 0.62);
  ctx.fillStyle = 'rgba(15,23,42,0.8)';
  ctx.beginPath(); ctx.roundRect(34, h - 78, 152, 44, 10); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '700 17px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('AI STAMP', 110, h - 56);
  return c;
}

function drawDemoVideoFrame(ctx, w, h, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.78);
  sky.addColorStop(0, '#1e3a8a'); sky.addColorStop(0.55, '#3b82f6'); sky.addColorStop(1, '#bae6fd');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  const cx = ((t * 50) % (w + 180)) - 90;
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath(); ctx.ellipse(cx, 110, 74, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0f766e';
  ctx.beginPath(); ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 24) ctx.lineTo(x, h * 0.68 + Math.sin(x * 0.008 + t * 0.4) * 26);
  ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
  drawDemoSparkle(ctx, w - 58, h - 54, 64, 0.45);
  if (t >= 1.0 && t <= 4.0) {
    ctx.fillStyle = 'rgba(15,23,42,0.78)';
    ctx.beginPath(); ctx.roundRect(22, h - 58, 92, 36, 8); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '800 16px Manrope, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Veo', 68, h - 40);
  }
}

function makeBox(o) {
  const id = state.nextId++;
  return {
    id,
    label: o.label || `Area ${id}`,
    x: Math.round(o.x || 0),
    y: Math.round(o.y || 0),
    w: Math.max(24, Math.round(o.w || 80)),
    h: Math.max(24, Math.round(o.h || 80)),
    method: o.method || 'reverse_alpha',
    polarity: o.polarity || 'light',
    strength: o.strength ?? 1.0,
    feather: o.feather ?? 2,
    cloneOffsetX: o.cloneOffsetX ?? -90,
    cloneOffsetY: o.cloneOffsetY ?? 0,
    start: o.start ?? 0,
    end: o.end ?? 9999,
    enabled: o.enabled !== false,
  };
}

function loadDemoImage() {
  switchMode('image', false);
  const c = buildDemoImageCanvas();
  const th = document.createElement('canvas'); th.width = 120; th.height = 80;
  th.getContext('2d').drawImage(c, 0, 0, 120, 80);
  const b1 = makeBox({ label: 'Gemini Sparkle', x: 1200 - 118, y: 800 - 118, w: 84, h: 84, method: 'reverse_alpha', strength: 1.0, feather: 2 });
  const b2 = makeBox({ label: 'Corner Stamp', x: 28, y: 800 - 84, w: 164, h: 56, method: 'delogo', feather: 6 });
  state.images = [{ id: state.nextId++, name: 'demo-photo.png', origCanvas: c, width: 1200, height: 800, thumbUrl: th.toDataURL('image/jpeg', 0.7), boxes: [b1, b2] }];
  state.activeImgIdx = 0; state.selectedBoxId = b1.id;
  state.undoStack = []; state.redoStack = [];
  setStatus('✓ Ready', true);
  updateWorkspaceVisibility();
  renderCurrent();
  toast('Demo photo loaded.', 'ok');
}

function loadDemoVideo() {
  switchMode('video', false);
  const v = state.video;
  v.clips = [{ id: state.nextId++, name: 'demo-clip-1.mp4', isDemo: true, file: null, url: '', el: null, width: 960, height: 540, duration: 5.0, trimStart: 0, trimEnd: 5.0 }];
  v.active = true; v.activeClipIdx = 0; v.currentTime = 1.6; v.playing = false; v.lastBlob = null;
  const b1 = makeBox({ label: 'Gemini Sparkle', x: 960 - 94, y: 540 - 90, w: 72, h: 72, method: 'reverse_alpha', strength: 1.0, feather: 3, start: 0, end: 5.0 });
  const b2 = makeBox({ label: 'Veo Badge', x: 18, y: 540 - 62, w: 100, h: 44, method: 'delogo', feather: 4, start: 1.0, end: 4.0 });
  v.boxes = [b1, b2]; state.selectedBoxId = b1.id;
  state.undoStack = []; state.redoStack = [];
  setStatus('✓ Ready', true);
  updateWorkspaceVisibility();
  renderCurrent();
  buildFilmstrip($('filmstripCanvas'), null, 5.0, drawDemoVideoFrame, 10);
  updateVideoEngineLabel();
  toast('Demo video loaded — try Split Here or + Add Clip!', 'ok');
}

// =========================================================================
// Animated Mode Switch (Distinct Video vs Image Copy & Accent!)
// =========================================================================
function updateEmptyCopy(mode) {
  const isVid = mode === 'video';
  document.body.dataset.mode = mode;
  $('modeTabs').dataset.active = mode;
  $('tabVideo').setAttribute('aria-pressed', String(isVid));
  $('tabImage').setAttribute('aria-pressed', String(!isVid));
  $('inputGallery').setAttribute('accept', isVid ? 'video/*,image/*' : 'image/*,video/*');

  const card = $('emptyCard');
  card.classList.add('is-switching');
  setTimeout(() => {
    $('emptySvgVideo').toggleAttribute('hidden', !isVid);
    $('emptySvgImage').toggleAttribute('hidden', isVid);
    $('emptyModeTag').textContent = isVid ? 'VIDEO MODE' : 'IMAGE MODE';
    $('emptyTitle').textContent = isVid ? 'Video Editor' : 'Image Editor';
    $('emptyDesc').textContent = isVid
      ? 'Cut, split, join multiple clips, extract audio, remove or add watermarks, resize for Reels/YouTube, and export clean MP4 right in your browser.'
      : 'Remove visible sparkles and logos, add your own watermark or handle, adjust framing & brightness, and export crisp PNG, JPG, WebP or ZIP.';
    $('btnGalleryLbl').textContent = isVid ? 'Select Video' : 'Select Image';
    $('emptyHint').textContent = isVid
      ? 'Drag & drop MP4, WebM or MOV (select 2+ videos to join them together).'
      : 'Drag & drop PNG, JPG or WebP — or press Ctrl+V to paste a screenshot.';
    $('btnDemoPrimary').textContent = isVid ? 'Try Demo Video' : 'Try Demo Image';
    card.classList.remove('is-switching');
  }, 110);
}

function switchMode(mode, animate = true) {
  if (state.mode === mode && animate) return;
  stopPlayback();
  state.mode = mode;
  updateEmptyCopy(mode);
  updateWorkspaceVisibility();
  renderCurrent();
}

// =========================================================================
// File Loading (Multi-Video Merge + Image Batch)
// =========================================================================
async function loadImageFile(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error(`Could not open "${file.name}".`)); i.src = url; });
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    c.getContext('2d').drawImage(img, 0, 0);
    const th = document.createElement('canvas'); th.width = 120; th.height = Math.max(40, Math.round((img.naturalHeight / img.naturalWidth) * 120));
    th.getContext('2d').drawImage(c, 0, 0, th.width, th.height);
    const det = autoDetectSparkle(c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height), c.width, c.height);
    const box = det.found
      ? makeBox({ label: 'Detected Sparkle', x: det.x, y: det.y, w: det.w, h: det.h, method: 'reverse_alpha', strength: 1.0, feather: 2 })
      : makeBox({ label: 'Corner Area', ...getProfileBox('auto', c.width, c.height), method: 'reverse_alpha', strength: 1.0, feather: 2 });
    state.images.push({ id: state.nextId++, name: file.name, origCanvas: c, width: c.width, height: c.height, thumbUrl: th.toDataURL('image/jpeg', 0.7), boxes: [box] });
    state.activeImgIdx = state.images.length - 1; state.selectedBoxId = box.id;
    $('detectHint').textContent = det.found ? 'Watermark detected automatically.' : 'Drag box over the watermark or pick a preset.';
  } finally { URL.revokeObjectURL(url); }
}

async function createVideoClip(file) {
  const url = URL.createObjectURL(file);
  const el = document.createElement('video');
  el.src = url; el.playsInline = true; el.preload = 'auto'; el.muted = state.video.muted; el.volume = state.video.volume;
  await new Promise((res, rej) => { el.onloadedmetadata = res; el.onerror = () => rej(new Error(`Could not load video "${file.name}".`)); });
  const dur = Math.max(0.2, el.duration || 5);
  return { id: state.nextId++, name: file.name, isDemo: false, file, url, el, width: el.videoWidth || 960, height: el.videoHeight || 540, duration: dur, trimStart: 0, trimEnd: dur };
}

async function addVideoFiles(files, replace = false) {
  const v = state.video;
  if (replace) {
    v.clips.forEach((c) => c.url && URL.revokeObjectURL(c.url));
    v.clips = [];
    v.boxes = [];
    v.lastBlob = null;
  }
  for (const f of files) {
    try {
      const clip = await createVideoClip(f);
      v.clips.push(clip);
    } catch (err) { toast(err.message, 'err'); }
  }
  if (!v.clips.length) return;
  v.active = true;
  if (replace || v.activeClipIdx < 0) v.activeClipIdx = 0;
  else v.activeClipIdx = v.clips.length - 1;
  const c = activeClip();
  v.currentTime = c.trimStart;
  if (!v.boxes.length) {
    const p = getProfileBox(c.height >= 900 ? 'veo_1080' : 'veo_720', c.width, c.height);
    const b = makeBox({ label: 'Corner Sparkle', ...p, method: 'reverse_alpha', strength: 1.0, feather: 3, start: 0, end: Math.max(c.duration, 9999) });
    v.boxes = [b]; state.selectedBoxId = b.id;
  }
  await seekClipTo(c, c.trimStart);
  buildFilmstrip($('filmstripCanvas'), c.el, c.duration, null, 10);
  updateVideoEngineLabel();
  setStatus('✓ Ready', true);
  updateWorkspaceVisibility();
  renderCurrent();
  toast(replace ? `Loaded ${v.clips.length} video clip${v.clips.length > 1 ? 's' : ''}!` : `Added clip — ${v.clips.length} clips ready to join!`, 'ok');
}

async function handleUploadedFiles(entries) {
  const imgs = entries.filter((e) => e.kind === 'image');
  const vids = entries.filter((e) => e.kind === 'video');
  for (const e of entries) if (e.warning) toast(e.warning, 'err', 4500);
  if (vids.length) {
    if (state.mode !== 'video') switchMode('video');
    await addVideoFiles(vids.map((x) => x.file), true);
    return;
  }
  if (imgs.length) {
    if (state.mode !== 'image') switchMode('image');
    for (const im of imgs) {
      try { await loadImageFile(im.file); } catch (err) { toast(err.message, 'err'); }
    }
    state.undoStack = []; state.redoStack = [];
    setStatus('✓ Ready', true);
    updateWorkspaceVisibility();
    renderCurrent();
    toast(`Loaded ${imgs.length} image${imgs.length > 1 ? 's' : ''}.`, 'ok');
  }
}

async function seekClipTo(clip, t) {
  if (!clip || clip.isDemo || !clip.el) return;
  const clamped = clamp(t, 0, clip.duration);
  await new Promise((res) => {
    const done = () => res();
    clip.el.onseeked = done;
    clip.el.currentTime = clamped;
    setTimeout(done, 420);
  });
}

// =========================================================================
// Video Editing: Split, Delete Clip, Remove Media, Extract Audio (WAV)
// =========================================================================
function splitActiveClip() {
  const c = activeClip();
  if (!c) return;
  const t = state.video.currentTime;
  if (t <= c.trimStart + 0.25 || t >= c.trimEnd - 0.25) {
    toast('Move playhead inside the clip to split it.', 'err');
    return;
  }
  stopPlayback();
  const second = { ...c, id: state.nextId++, name: `${baseName(c.name)} (pt 2)`, trimStart: t, trimEnd: c.trimEnd };
  c.trimEnd = t;
  c.name = `${baseName(c.name)} (pt 1)`;
  state.video.clips.splice(state.video.activeClipIdx + 1, 0, second);
  renderClipsUI();
  renderTimelineUI();
  toast(`Split into ${state.video.clips.length} clips!`, 'ok');
}

function deleteActiveClip() {
  const v = state.video;
  if (!v.clips.length) return;
  stopPlayback();
  const removed = v.clips.splice(v.activeClipIdx, 1)[0];
  // Only revoke URL if no sibling split segment shares it
  if (removed && removed.url && !v.clips.some((x) => x.url === removed.url)) URL.revokeObjectURL(removed.url);
  if (!v.clips.length) {
    v.active = false; v.activeClipIdx = -1; v.boxes = [];
    updateWorkspaceVisibility();
    toast('Removed video.');
    return;
  }
  v.activeClipIdx = Math.min(v.activeClipIdx, v.clips.length - 1);
  const c = activeClip();
  v.currentTime = c.trimStart;
  renderCurrent();
  buildFilmstrip($('filmstripCanvas'), c.el, c.duration, c.isDemo ? drawDemoVideoFrame : null, 10);
  toast(`Deleted clip (${v.clips.length} left).`);
}

async function removeCurrentMedia() {
  if (!(await askConfirm('Remove imported file?', 'Clear the current workspace and select a new photo or video?'))) return;
  stopPlayback();
  if (state.mode === 'video') {
    state.video.clips.forEach((c) => c.url && URL.revokeObjectURL(c.url));
    state.video.clips = []; state.video.active = false; state.video.activeClipIdx = -1; state.video.boxes = []; state.video.lastBlob = null;
  } else {
    state.images = []; state.activeImgIdx = -1;
  }
  state.selectedBoxId = null; state.undoStack = []; state.redoStack = [];
  updateWorkspaceVisibility();
}

async function doExtractAudio() {
  const c = activeClip();
  if (!c || c.isDemo || !c.file) {
    toast('Upload a real video file to extract its audio track.', 'err');
    return;
  }
  toast('Extracting audio track…');
  try {
    const wav = await extractAudioWav(c.file, c.trimStart, c.trimEnd);
    triggerDownload(wav, `${baseName(c.name)}-audio.wav`);
    toast(`Audio extracted (${(wav.size / 1024).toFixed(0)} KB WAV)!`, 'ok');
  } catch (err) {
    toast(err.message || 'Could not extract audio.', 'err', 4500);
  }
}

// =========================================================================
// Inspector & Layout Visibility
// =========================================================================
function switchInsTab(tab) {
  state.insTab = tab;
  for (const [k, btn, panel, rail] of [
    ['remove', 'insTabRemove', 'insRemove', 'railRemove'],
    ['replace', 'insTabReplace', 'insReplace', 'railAdd'],
    ['edit', 'insTabEdit', 'insEdit', 'railClips'],
    ['audio', 'insTabAudio', 'insAudio', 'railAudio'],
  ]) {
    $(btn).setAttribute('aria-pressed', String(tab === k));
    $(panel).hidden = tab !== k;
    $(rail).classList.toggle('is-active', tab === k);
  }
  $('mobRemove').classList.toggle('is-active', tab === 'remove');
  $('mobReplace').classList.toggle('is-active', tab === 'replace');
  $('mobClips').classList.toggle('is-active', tab === 'edit');
}

function clampOverlayIntoMedia(ov, w, h) {
  if (!ov || !w || !h) return;
  if (ov.w > w) ov.w = Math.max(24, w - 8);
  if (ov.h > h) ov.h = Math.max(24, h - 8);
  if (ov.x + ov.w > w || ov.x < 0) ov.x = Math.max(0, Math.min(w - ov.w, Math.round(w - ov.w - Math.min(w, h) * 0.03)));
  if (ov.y + ov.h > h || ov.y < 0) ov.y = Math.max(0, Math.min(h - ov.h, Math.round(h - ov.h - Math.min(w, h) * 0.03)));
}

function updateWorkspaceVisibility() {
  const m = activeMedia();
  $('emptyState').hidden = Boolean(m);
  $('workspace').hidden = !m;
  $('exportBar').hidden = !m;
  if (!m) { $('statusBadge').hidden = true; return; }
  clampOverlayIntoMedia(state.replacement, m.w, m.h);
  clampOverlayIntoMedia(state.extraOverlay, m.w, m.h);
  const isVid = m.kind === 'video';
  $('timelineCard').hidden = !isVid;
  $('btnPrevFrame').hidden = !isVid;
  $('btnNextFrame').hidden = !isVid;
  $('timecode').hidden = !isVid;
  $('previewLbl').textContent = isVid ? (state.video.playing ? 'Pause' : 'Preview') : (state.viewMode === 'clean' ? 'Show Edit' : 'Preview Clean');
  $('boxTimeWrap').hidden = !isVid;
  $('repTimingWrap').hidden = !isVid;
  $('audioPanelVid').hidden = !isVid;
  $('audioPanelImg').hidden = isVid;
  $('expVideoOpts').hidden = !isVid;
  $('expImageOpts').hidden = isVid;
  $('batchStrip').hidden = isVid || state.images.length <= 1;
  $('btnDownloadZip').hidden = isVid || state.images.length <= 1;
  $('btnShareImg').hidden = typeof navigator.share !== 'function';
  $('btnShareVid').hidden = typeof navigator.share !== 'function';
  renderBatchStrip();
  renderClipsUI();
  renderSavedLogos();
  syncAllControls();
  syncUndoBtns();
}

function renderClipsUI() {
  const strip = $('clipStrip');
  if (!strip) return;
  strip.textContent = '';
  const clips = state.video.clips;
  clips.forEach((c, idx) => {
    const el = document.createElement('div');
    el.className = `sd-clip-card${idx === state.video.activeClipIdx ? ' is-active' : ''}`;
    const st = document.createElement('strong'); st.textContent = `${idx + 1}. ${c.name}`;
    const sm = document.createElement('small'); sm.textContent = `${formatTime(c.trimEnd - c.trimStart)} (${formatTime(c.trimStart)}–${formatTime(c.trimEnd)})`;
    el.append(st, sm);
    el.onclick = async () => {
      stopPlayback();
      state.video.activeClipIdx = idx;
      state.video.currentTime = c.trimStart;
      await seekClipTo(c, c.trimStart);
      buildFilmstrip($('filmstripCanvas'), c.el, c.duration, c.isDemo ? drawDemoVideoFrame : null, 10);
      renderClipsUI();
      renderCurrent();
    };
    strip.appendChild(el);
  });
  $('clipSummary').textContent = `${clips.length} clip${clips.length === 1 ? '' : 's'} · Total ${formatTime(totalClipsDuration())}`;
}

function renderBatchStrip() {
  const strip = $('batchStrip'); strip.textContent = '';
  if (state.mode !== 'image' || state.images.length <= 1) return;
  state.images.forEach((im, idx) => {
    const card = document.createElement('div');
    card.className = `sd-batch-item${idx === state.activeImgIdx ? ' is-active' : ''}`;
    const img = document.createElement('img'); img.src = im.thumbUrl; img.alt = im.name;
    const sm = document.createElement('small'); sm.textContent = im.name;
    const rm = document.createElement('button'); rm.type = 'button'; rm.className = 'sd-batch-rm'; rm.textContent = '×';
    rm.onclick = (e) => {
      e.stopPropagation();
      state.images.splice(idx, 1);
      if (state.activeImgIdx >= state.images.length) state.activeImgIdx = state.images.length - 1;
      state.selectedBoxId = state.images[state.activeImgIdx]?.boxes[0]?.id ?? null;
      updateWorkspaceVisibility(); renderCurrent();
    };
    card.onclick = () => { state.activeImgIdx = idx; state.selectedBoxId = state.images[idx].boxes[0]?.id ?? null; updateWorkspaceVisibility(); renderCurrent(); };
    card.append(img, sm, rm); strip.appendChild(card);
  });
}

function renderSavedLogos() {
  const host = $('savedLogos'); host.textContent = '';
  for (const item of loadSavedLogos()) {
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'sd-logo-chip'; btn.title = item.name;
    const im = document.createElement('img'); im.src = item.dataUrl; im.alt = item.name;
    btn.appendChild(im);
    btn.onclick = () => {
      pushUndo(); state.replacement.enabled = true; state.replacement.kind = 'image'; state.replacement.bgPill = false;
      state.replacement.logoDataUrl = item.dataUrl; state.replacement.logoName = item.name;
      getCachedLogoImage(item.dataUrl); syncAllControls(); renderCurrent();
    };
    host.appendChild(btn);
  }
}

async function updateVideoEngineLabel() {
  const c = activeClip();
  if (!c) return;
  const ok = await canUseWebCodecsH264(c.width, c.height);
  $('vidEngineInfo').textContent = ok ? 'Ready · Fast HD MP4 with audio' : 'Ready · Browser video export';
}

// =========================================================================
// Rendering Pipeline
// =========================================================================
function getOutputSize(srcW, srcH) {
  const ar = state.framing.aspect;
  if (ar === '9:16') return { w: srcH > srcW ? srcW : Math.round((srcH * 9) / 16), h: srcH > srcW ? Math.round((srcW * 16) / 9) : srcH };
  if (ar === '16:9') { const w = Math.max(srcW, Math.round((srcH * 16) / 9)); return { w, h: Math.round((w * 9) / 16) }; }
  if (ar === '1:1') { const s = Math.max(srcW, srcH); return { w: s, h: s }; }
  if (ar === '4:5') return { w: srcW, h: Math.round((srcW * 5) / 4) };
  return { w: srcW, h: srcH };
}

function drawFramedOutput(targetCtx, outW, outH, frameCanvas, timeSec = null, includeOverlays = true) {
  targetCtx.save();
  const srcW = frameCanvas.width, srcH = frameCanvas.height;
  if (outW !== srcW || outH !== srcH) {
    if (state.framing.bgFill === 'white') { targetCtx.fillStyle = '#fff'; targetCtx.fillRect(0, 0, outW, outH); }
    else if (state.framing.bgFill === 'black') { targetCtx.fillStyle = '#000'; targetCtx.fillRect(0, 0, outW, outH); }
    else {
      targetCtx.save(); targetCtx.filter = 'blur(22px) brightness(0.92)';
      const cs = Math.max(outW / srcW, outH / srcH) * 1.1;
      targetCtx.drawImage(frameCanvas, (outW - srcW * cs) / 2, (outH - srcH * cs) / 2, srcW * cs, srcH * cs);
      targetCtx.restore();
    }
  } else targetCtx.clearRect(0, 0, outW, outH);
  const s = Math.min(outW / srcW, outH / srcH);
  const dw = srcW * s, dh = srcH * s;
  const ox = (outW - dw) / 2, oy = (outH - dh) / 2;
  const br = state.framing.bright ?? 100, ct = state.framing.contrast ?? 100;
  if (br !== 100 || ct !== 100) targetCtx.filter = `brightness(${br}%) contrast(${ct}%)`;
  targetCtx.drawImage(frameCanvas, ox, oy, dw, dh);
  targetCtx.filter = 'none';
  if (includeOverlays) {
    const dur = state.mode === 'video' ? (activeClip()?.duration || 0) : 0;
    targetCtx.save(); targetCtx.translate(ox, oy); targetCtx.scale(s, s);
    drawOverlay(targetCtx, state.replacement, timeSec, dur);
    if (state.extraOverlay.enabled) drawOverlay(targetCtx, state.extraOverlay, timeSec, dur);
    targetCtx.restore();
  }
  targetCtx.restore();
}

function captureRawSource(clipOverride = null, timeSec = null) {
  const m = activeMedia();
  const clip = clipOverride || (m?.kind === 'video' ? m.clip : null);
  if (!m && !clip) return false;
  const w = clip ? clip.width : m.w;
  const h = clip ? clip.height : m.h;
  if (rawBuf.width !== w || rawBuf.height !== h) { rawBuf.width = w; rawBuf.height = h; cleanBuf.width = w; cleanBuf.height = h; }
  if (clip) {
    if (clip.isDemo) drawDemoVideoFrame(rawCtx, w, h, timeSec ?? state.video.currentTime);
    else if (clip.el && clip.el.readyState >= 2) rawCtx.drawImage(clip.el, 0, 0, w, h);
  } else {
    rawCtx.drawImage(m.item.origCanvas, 0, 0);
  }
  return true;
}

function renderCurrent() {
  const m = activeMedia();
  if (!m) return;
  const t = m.kind === 'video' ? state.video.currentTime : null;
  captureRawSource(m.clip || null, t);
  const idata = rawCtx.getImageData(0, 0, m.w, m.h);
  applyBoxesToImageData(idata, m.boxes, t);
  cleanCtx.putImageData(idata, 0, 0);

  const { w: outW, h: outH } = getOutputSize(m.w, m.h);
  if (stageCanvas.width !== outW || stageCanvas.height !== outH) { stageCanvas.width = outW; stageCanvas.height = outH; }

  if (state.peekOriginal) drawFramedOutput(stageCtx, outW, outH, rawBuf, t, false);
  else if (state.viewMode === 'split') {
    drawFramedOutput(stageCtx, outW, outH, cleanBuf, t, true);
    const sx = Math.round(outW * state.splitPos);
    stageCtx.save(); stageCtx.beginPath(); stageCtx.rect(0, 0, sx, outH); stageCtx.clip();
    drawFramedOutput(stageCtx, outW, outH, rawBuf, t, false); stageCtx.restore();
    stageCtx.save(); stageCtx.fillStyle = '#fff'; stageCtx.fillRect(sx - 1.5, 0, 3, outH);
    stageCtx.fillStyle = '#0f295c'; stageCtx.beginPath(); stageCtx.arc(sx, outH / 2, Math.max(13, outW * 0.017), 0, Math.PI * 2); stageCtx.fill();
    stageCtx.strokeStyle = '#fff'; stageCtx.lineWidth = 3; stageCtx.stroke(); stageCtx.restore();
  } else drawFramedOutput(stageCtx, outW, outH, cleanBuf, t, true);

  if (state.viewMode === 'edit' && !state.peekOriginal && state.framing.aspect === 'original') {
    const scale = stageCanvas.getBoundingClientRect().width > 0 ? outW / stageCanvas.getBoundingClientRect().width : 1;
    const lw = Math.max(1.5, 2 * scale);
    const hs = Math.max(10, 12 * scale);
    for (const box of m.boxes) {
      if (!box.enabled) continue;
      if (t !== null && (t < box.start || t > box.end)) continue;
      const sel = box.id === state.selectedBoxId;
      const col = box.method === 'reverse_alpha' ? '#1559ed' : box.method === 'delogo' ? '#0d9488' : box.method === 'inpaint' ? '#7c3aed' : '#d97706';
      stageCtx.save();
      stageCtx.strokeStyle = col; stageCtx.lineWidth = sel ? lw * 1.5 : lw;
      stageCtx.fillStyle = sel ? `${col}1c` : `${col}0f`;
      stageCtx.fillRect(box.x, box.y, box.w, box.h);
      stageCtx.strokeRect(box.x, box.y, box.w, box.h);
      if (sel) {
        const hsz = Math.min(hs, Math.max(8, Math.min(box.w, box.h) * 0.2));
        for (const [hx, hy] of [[box.x, box.y], [box.x + box.w, box.y], [box.x, box.y + box.h], [box.x + box.w, box.y + box.h]]) {
          stageCtx.fillStyle = '#fff'; stageCtx.strokeStyle = col; stageCtx.lineWidth = lw;
          stageCtx.fillRect(hx - hsz / 2, hy - hsz / 2, hsz, hsz);
          stageCtx.strokeRect(hx - hsz / 2, hy - hsz / 2, hsz, hsz);
        }
        if (box.method === 'clone') {
          const sx = clamp(box.x + box.cloneOffsetX, 0, Math.max(0, m.w - box.w));
          const sy = clamp(box.y + box.cloneOffsetY, 0, Math.max(0, m.h - box.h));
          stageCtx.setLineDash([6 * scale, 4 * scale]); stageCtx.strokeStyle = '#059669';
          stageCtx.strokeRect(sx, sy, box.w, box.h); stageCtx.setLineDash([]);
        }
      }
      stageCtx.restore();
    }
    if (state.replacement.enabled && state.insTab === 'replace') {
      const rw = state.replacement.w * state.replacement.scale, rh = state.replacement.h * state.replacement.scale;
      const rx = state.replacement.x + (state.replacement.w - rw) / 2, ry = state.replacement.y + (state.replacement.h - rh) / 2;
      stageCtx.save(); stageCtx.setLineDash([5 * scale, 4 * scale]); stageCtx.strokeStyle = '#ff7a00'; stageCtx.lineWidth = lw * 1.4;
      stageCtx.strokeRect(rx, ry, rw, rh); stageCtx.restore();
    }
  }

  stageCanvas.classList.toggle('is-split', state.viewMode === 'split');
  $('mediaMeta').textContent = `${m.name} · ${outW}×${outH}`;
  renderLoupe();
  if (m.kind === 'video') renderTimelineUI();
  else estimateImageSize();
}

function renderLoupe() {
  const box = getSelectedBox();
  const cO = $('loupeOrig'), cC = $('loupeClean');
  const ctxO = cO.getContext('2d'), ctxC = cC.getContext('2d');
  ctxO.clearRect(0, 0, cO.width, cO.height); ctxC.clearRect(0, 0, cC.width, cC.height);
  if (!box || !activeMedia()) { $('loupeDims').textContent = '—'; return; }
  const zoom = Number($('loupeZoom').value) || 3;
  const pad = Math.round(Math.max(box.w, box.h) * (0.65 / zoom));
  const sx = clamp(box.x - pad, 0, rawBuf.width - 1), sy = clamp(box.y - pad, 0, rawBuf.height - 1);
  const sw = clamp(box.w + pad * 2, 1, rawBuf.width - sx), sh = clamp(box.h + pad * 2, 1, rawBuf.height - sy);
  const fit = (ctx, src, cw, ch) => {
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, 0, cw, ch);
    const s = Math.min(cw / sw, ch / sh), dw = sw * s, dh = sh * s;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(src, sx, sy, sw, sh, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
  };
  fit(ctxO, rawBuf, cO.width, cO.height);
  fit(ctxC, cleanBuf, cC.width, cC.height);
  $('loupeDims').textContent = `${box.w}×${box.h}`;
  $('loupeMethod').textContent = box.method === 'reverse_alpha' ? 'Sparkle' : box.method === 'delogo' ? 'Patch' : box.method === 'inpaint' ? 'Blend' : 'Clone';
}

function renderTimelineUI() {
  const c = activeClip();
  if (!c) return;
  const dur = Math.max(0.01, c.duration);
  $('timecode').textContent = `${formatTime(state.video.currentTime)} / ${formatTime(dur)}`;
  const pIn = (c.trimStart / dur) * 100, pOut = (c.trimEnd / dur) * 100, pH = (state.video.currentTime / dur) * 100;
  $('trimShadeL').style.left = '0%'; $('trimShadeL').style.width = `${pIn}%`;
  $('trimShadeR').style.left = `${pOut}%`; $('trimShadeR').style.width = `${100 - pOut}%`;
  $('trimHandleL').style.left = `calc(${pIn}% - 7px)`; $('trimHandleR').style.left = `calc(${pOut}% - 7px)`;
  $('playhead').style.left = `${pH}%`;
  const bars = $('rangeBars'); bars.textContent = '';
  for (const b of state.video.boxes) {
    if (!b.enabled) continue;
    const row = document.createElement('div'); row.className = 'sd-rbar';
    const fill = document.createElement('div'); fill.className = 'sd-rbar-fill';
    const s = clamp((b.start / dur) * 100, 0, 100), e = clamp((Math.min(b.end, dur) / dur) * 100, s, 100);
    fill.style.left = `${s}%`; fill.style.width = `${Math.max(4, e - s)}%`;
    fill.style.background = b.method === 'reverse_alpha' ? '#0f295c' : '#0d9488';
    fill.textContent = b.label; row.appendChild(fill); bars.appendChild(row);
  }
}

let estTimer = 0;
function estimateImageSize() {
  clearTimeout(estTimer);
  estTimer = setTimeout(() => {
    const item = state.images[state.activeImgIdx];
    if (state.mode !== 'image' || !item) return;
    const { w: outW, h: outH } = getOutputSize(item.width, item.height);
    const tmp = document.createElement('canvas'); tmp.width = outW; tmp.height = outH;
    drawFramedOutput(tmp.getContext('2d'), outW, outH, cleanBuf, null, true);
    tmp.toBlob((blob) => { if (blob) $('imgEstSize').textContent = `~${(blob.size / 1024).toFixed(0)} KB`; }, $('imgFmt').value, Number($('imgQuality').value) / 100);
  }, 180);
}

// =========================================================================
// Controls Sync
// =========================================================================
function syncAllControls() {
  const m = activeMedia(); if (!m) return;
  $('boxCount').textContent = String(m.boxes.length);
  const list = $('boxList'); list.textContent = '';
  m.boxes.forEach((b) => {
    const row = document.createElement('div'); row.className = `sd-box-row${b.id === state.selectedBoxId ? ' is-sel' : ''}`;
    const info = document.createElement('div'); info.className = 'info';
    const st = document.createElement('strong'); st.textContent = b.label;
    const sm = document.createElement('small'); sm.textContent = `${b.w}×${b.h}${b.enabled ? '' : ' · OFF'}`;
    info.append(st, sm); row.onclick = () => { state.selectedBoxId = b.id; syncAllControls(); renderCurrent(); };
    row.appendChild(info); list.appendChild(row);
  });
  const sel = getSelectedBox(); $('boxEditor').hidden = !sel;
  if (sel) {
    $('boxMethod').value = sel.method;
    $('wrapPolarity').hidden = sel.method !== 'reverse_alpha';
    $('wrapStrength').hidden = sel.method !== 'reverse_alpha';
    $('wrapClone').hidden = sel.method !== 'clone';
    $('boxPolarity').value = sel.polarity;
    $('boxStrength').value = String(sel.strength); $('lblStrength').textContent = `${Number(sel.strength).toFixed(2)}×`;
    $('boxFeather').value = String(sel.feather); $('lblFeather').textContent = `${sel.feather} px`;
    $('cloneOX').value = String(sel.cloneOffsetX); $('lblCloneX').textContent = String(sel.cloneOffsetX);
    $('cloneOY').value = String(sel.cloneOffsetY); $('lblCloneY').textContent = String(sel.cloneOffsetY);
    $('boxX').max = String(m.w); $('boxY').max = String(m.h); $('boxW').max = String(m.w); $('boxH').max = String(m.h);
    $('boxX').value = String(sel.x); $('boxY').value = String(sel.y); $('boxW').value = String(sel.w); $('boxH').value = String(sel.h);
    $('boxStart').value = String(Number(sel.start).toFixed(1));
    $('boxEnd').value = String(Number(Math.min(sel.end, m.kind === 'video' ? m.clip.duration : 9999)).toFixed(1));
  }
  const r = state.replacement;
  $('repEnabled').checked = r.enabled;
  $('repKindBadge').setAttribute('aria-pressed', String(r.kind === 'badge'));
  $('repKindImage').setAttribute('aria-pressed', String(r.kind === 'image'));
  $('repBadgeFields').hidden = r.kind !== 'badge'; $('repImageFields').hidden = r.kind !== 'image';
  $('repText').value = r.text; $('repTextColor').value = r.textColor; $('repBgColor').value = r.bgColor; $('repBgPill').checked = r.bgPill;
  $('repScale').value = String(r.scale); $('lblRepScale').textContent = `${Math.round(r.scale * 100)}%`;
  $('repOpacity').value = String(r.opacity); $('lblRepOpacity').textContent = `${Math.round(r.opacity * 100)}%`;
  $('repPad').value = String(r.padding); $('lblRepPad').textContent = `${r.padding} px`;
  $('repRadius').value = String(r.radius); $('lblRepRadius').textContent = `${r.radius} px`;
  $('repRot').value = String(r.rotation); $('lblRepRot').textContent = `${r.rotation}°`;
  $('repBlend').value = r.blendMode; $('repShadow').checked = r.shadow;
  $('repFullVideo').checked = r.fullVideo; $('repCustomTimes').hidden = r.fullVideo;
  $('repStart').value = String(r.start); $('repEnd').value = String(Math.min(r.end, m.kind === 'video' ? m.clip.duration : 5));
  $('repFade').value = String(r.fadeSec);
}

// =========================================================================
// Playback & Dedicated Preview Button
// =========================================================================
let lastPlayTs = 0;
function stopPlayback() {
  state.video.playing = false;
  cancelAnimationFrame(state.rafId);
  const c = activeClip();
  if (c && !c.isDemo && c.el) c.el.pause();
  $('btnPreviewToggle').classList.remove('is-playing');
  if (state.mode === 'video') $('previewLbl').textContent = 'Preview';
}

function togglePlay() {
  const c = activeClip(); if (!c) return;
  if (state.video.playing) { stopPlayback(); return; }
  state.video.playing = true;
  state.viewMode = 'clean';
  $('viewEdit').setAttribute('aria-pressed', 'false');
  $('viewClean').setAttribute('aria-pressed', 'true');
  $('viewSplit').setAttribute('aria-pressed', 'false');
  $('splitBar').hidden = true;
  $('btnPreviewToggle').classList.add('is-playing');
  $('previewLbl').textContent = 'Pause';
  if (state.video.currentTime >= c.trimEnd - 0.05) state.video.currentTime = c.trimStart;
  if (!c.isDemo && c.el) { c.el.currentTime = state.video.currentTime; c.el.muted = state.video.muted; c.el.volume = state.video.volume; c.el.play().catch(() => {}); }
  lastPlayTs = performance.now();
  const tick = (now) => {
    if (!state.video.playing) return;
    const cur = activeClip(); if (!cur) { stopPlayback(); return; }
    if (cur.isDemo) { state.video.currentTime += (now - lastPlayTs) / 1000; lastPlayTs = now; }
    else state.video.currentTime = cur.el.currentTime;
    if (state.video.currentTime >= cur.trimEnd) {
      state.video.currentTime = cur.trimStart;
      if (!cur.isDemo && cur.el) cur.el.currentTime = cur.trimStart;
    }
    renderCurrent();
    state.rafId = requestAnimationFrame(tick);
  };
  state.rafId = requestAnimationFrame(tick);
}

// =========================================================================
// Canvas Interactions
// =========================================================================
function canvasPt(e) {
  const r = stageCanvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / Math.max(1, r.width)) * stageCanvas.width, y: ((e.clientY - r.top) / Math.max(1, r.height)) * stageCanvas.height };
}

stageCanvas.addEventListener('pointerdown', (e) => {
  const m = activeMedia(); if (!m) return;
  stageCanvas.setPointerCapture(e.pointerId);
  const pt = canvasPt(e);
  if (state.viewMode === 'split') {
    state.drag = { type: 'split' };
    state.splitPos = clamp(pt.x / stageCanvas.width, 0, 1);
    $('splitRange').value = String(Math.round(state.splitPos * 100)); $('splitVal').textContent = `${$('splitRange').value}%`;
    renderCurrent(); return;
  }
  if (state.viewMode !== 'edit' || state.framing.aspect !== 'original') return;
  if (state.insTab === 'replace' && state.replacement.enabled) {
    const r = state.replacement, rw = r.w * r.scale, rh = r.h * r.scale, rx = r.x + (r.w - rw) / 2, ry = r.y + (r.h - rh) / 2;
    if (pt.x >= rx && pt.x <= rx + rw && pt.y >= ry && pt.y <= ry + rh) { pushUndo(); state.drag = { type: 'move_rep', sx: pt.x, sy: pt.y, ox: r.x, oy: r.y }; return; }
  }
  if (state.insTab === 'edit' && state.extraOverlay.enabled) {
    const xo = state.extraOverlay;
    if (pt.x >= xo.x && pt.x <= xo.x + xo.w && pt.y >= xo.y && pt.y <= xo.y + xo.h) { pushUndo(); state.drag = { type: 'move_extra', sx: pt.x, sy: pt.y, ox: xo.x, oy: xo.y }; return; }
  }
  const scale = stageCanvas.width / Math.max(1, stageCanvas.getBoundingClientRect().width);
  const hitR = Math.max(14, 16 * scale);
  const sel = getSelectedBox();
  if (sel && sel.method === 'clone') {
    const cx = clamp(sel.x + sel.cloneOffsetX, 0, Math.max(0, m.w - sel.w)), cy = clamp(sel.y + sel.cloneOffsetY, 0, Math.max(0, m.h - sel.h));
    if (pt.x >= cx && pt.x <= cx + sel.w && pt.y >= cy && pt.y <= cy + sel.h) { pushUndo(); state.drag = { type: 'clone', box: sel, sx: pt.x, sy: pt.y, ox: sel.cloneOffsetX, oy: sel.cloneOffsetY }; return; }
  }
  if (sel) {
    for (const [dir, hx, hy] of [['nw', sel.x, sel.y], ['ne', sel.x + sel.w, sel.y], ['sw', sel.x, sel.y + sel.h], ['se', sel.x + sel.w, sel.y + sel.h]]) {
      if (Math.hypot(pt.x - hx, pt.y - hy) <= hitR) { pushUndo(); state.drag = { type: 'resize', dir, box: sel, orig: { ...sel }, sx: pt.x, sy: pt.y }; return; }
    }
  }
  const curT = m.kind === 'video' ? state.video.currentTime : null;
  for (let i = m.boxes.length - 1; i >= 0; i--) {
    const b = m.boxes[i]; if (!b.enabled) continue;
    if (curT !== null && (curT < b.start || curT > b.end)) continue;
    if (pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h) {
      state.selectedBoxId = b.id; pushUndo(); state.drag = { type: 'move', box: b, sx: pt.x, sy: pt.y, ox: b.x, oy: b.y }; syncAllControls(); renderCurrent(); return;
    }
  }
  pushUndo();
  const nb = makeBox({ x: pt.x, y: pt.y, w: 24, h: 24, method: 'delogo', feather: 4, start: 0, end: m.kind === 'video' ? m.clip.duration : 9999 });
  m.boxes.push(nb); state.selectedBoxId = nb.id; state.drag = { type: 'draw', box: nb, sx: pt.x, sy: pt.y }; syncAllControls();
});

stageCanvas.addEventListener('pointermove', (e) => {
  if (!state.drag) return;
  const m = activeMedia(); if (!m) return;
  const pt = canvasPt(e), d = state.drag;
  if (d.type === 'split') { state.splitPos = clamp(pt.x / stageCanvas.width, 0, 1); $('splitRange').value = String(Math.round(state.splitPos * 100)); $('splitVal').textContent = `${$('splitRange').value}%`; }
  else if (d.type === 'move_rep') { state.replacement.x = Math.round(clamp(d.ox + (pt.x - d.sx), 0, Math.max(0, m.w - state.replacement.w))); state.replacement.y = Math.round(clamp(d.oy + (pt.y - d.sy), 0, Math.max(0, m.h - state.replacement.h))); }
  else if (d.type === 'move_extra') { state.extraOverlay.x = Math.round(clamp(d.ox + (pt.x - d.sx), 0, Math.max(0, m.w - state.extraOverlay.w))); state.extraOverlay.y = Math.round(clamp(d.oy + (pt.y - d.sy), 0, Math.max(0, m.h - state.extraOverlay.h))); }
  else if (d.type === 'clone') { d.box.cloneOffsetX = Math.round(d.ox + (pt.x - d.sx)); d.box.cloneOffsetY = Math.round(d.oy + (pt.y - d.sy)); }
  else if (d.type === 'move') { d.box.x = Math.round(clamp(d.ox + (pt.x - d.sx), 0, Math.max(0, m.w - d.box.w))); d.box.y = Math.round(clamp(d.oy + (pt.y - d.sy), 0, Math.max(0, m.h - d.box.h))); }
  else if (d.type === 'resize') {
    const dx = pt.x - d.sx, dy = pt.y - d.sy, o = d.orig;
    if (d.dir.includes('e')) d.box.w = Math.max(24, Math.min(m.w - o.x, Math.round(o.w + dx)));
    if (d.dir.includes('s')) d.box.h = Math.max(24, Math.min(m.h - o.y, Math.round(o.h + dy)));
    if (d.dir.includes('w')) { const nx = clamp(Math.round(o.x + dx), 0, o.x + o.w - 24); d.box.w = o.w + (o.x - nx); d.box.x = nx; }
    if (d.dir.includes('n')) { const ny = clamp(Math.round(o.y + dy), 0, o.y + o.h - 24); d.box.h = o.h + (o.y - ny); d.box.y = ny; }
  } else if (d.type === 'draw') {
    d.box.x = Math.round(clamp(Math.min(d.sx, pt.x), 0, m.w - 24)); d.box.y = Math.round(clamp(Math.min(d.sy, pt.y), 0, m.h - 24));
    d.box.w = Math.round(clamp(Math.abs(pt.x - d.sx), 24, m.w - d.box.x)); d.box.h = Math.round(clamp(Math.abs(pt.y - d.sy), 24, m.h - d.box.y));
  }
  renderCurrent();
});
stageCanvas.addEventListener('pointerup', () => { if (!state.drag) return; state.drag = null; syncAllControls(); });

// =========================================================================
// Wire All Controls
// =========================================================================
wireUploader({ galleryInput: $('inputGallery'), filesInput: $('inputFiles'), dropZone: $('emptyState'), onFiles: handleUploadedFiles, onError: (m) => toast(m, 'err', 4500) });
wireUploader({ dropZone: $('stageWrap'), onFiles: handleUploadedFiles, onError: (m) => toast(m, 'err') });

$('btnGallery').onclick = () => $('inputGallery').click();
$('btnFiles').onclick = () => $('inputFiles').click();
$('btnChooseAnother').onclick = () => $('inputGallery').click();
$('btnRemoveMedia').onclick = removeCurrentMedia;
$('btnDemoPrimary').onclick = () => (state.mode === 'video' ? loadDemoVideo() : loadDemoImage());

$('tabVideo').onclick = () => switchMode('video');
$('tabImage').onclick = () => switchMode('image');

$('insTabRemove').onclick = () => switchInsTab('remove');
$('insTabReplace').onclick = () => switchInsTab('replace');
$('insTabEdit').onclick = () => switchInsTab('edit');
$('insTabAudio').onclick = () => switchInsTab('audio');
$('railRemove').onclick = () => switchInsTab('remove');
$('railAdd').onclick = () => switchInsTab('replace');
$('railClips').onclick = () => switchInsTab('edit');
$('railAudio').onclick = () => switchInsTab('audio');

$('mobRemove').onclick = () => { switchInsTab('remove'); $('insRemove').scrollIntoView({ behavior: 'smooth' }); };
$('mobReplace').onclick = () => { switchInsTab('replace'); $('insReplace').scrollIntoView({ behavior: 'smooth' }); };
$('mobClips').onclick = () => { switchInsTab('edit'); (state.mode === 'video' ? $('timelineCard') : $('insEdit')).scrollIntoView({ behavior: 'smooth' }); };
$('mobExport').onclick = () => $('exportBar').scrollIntoView({ behavior: 'smooth' });

// Dedicated Preview button right under canvas
$('btnPreviewToggle').onclick = () => {
  if (state.mode === 'video') togglePlay();
  else {
    const next = state.viewMode === 'clean' ? 'edit' : 'clean';
    state.viewMode = next;
    $('viewEdit').setAttribute('aria-pressed', String(next === 'edit'));
    $('viewClean').setAttribute('aria-pressed', String(next === 'clean'));
    $('viewSplit').setAttribute('aria-pressed', 'false');
    $('splitBar').hidden = true;
    $('previewLbl').textContent = next === 'clean' ? 'Show Edit' : 'Preview Clean';
    renderCurrent();
  }
};

// View switcher
for (const [id, mode] of [['viewEdit', 'edit'], ['viewClean', 'clean'], ['viewSplit', 'split']]) {
  $(id).onclick = () => {
    state.viewMode = mode;
    $('viewEdit').setAttribute('aria-pressed', String(mode === 'edit'));
    $('viewClean').setAttribute('aria-pressed', String(mode === 'clean'));
    $('viewSplit').setAttribute('aria-pressed', String(mode === 'split'));
    $('splitBar').hidden = mode !== 'split';
    renderCurrent();
  };
}
$('splitRange').oninput = () => { state.splitPos = Number($('splitRange').value) / 100; $('splitVal').textContent = `${$('splitRange').value}%`; renderCurrent(); };
const pOn = () => { state.peekOriginal = true; renderCurrent(); };
const pOff = () => { state.peekOriginal = false; renderCurrent(); };
$('btnPeek').addEventListener('pointerdown', pOn); $('btnPeek').addEventListener('pointerup', pOff); $('btnPeek').addEventListener('pointerleave', pOff);

$('btnUndo').onclick = () => { if (!state.undoStack.length) return; const m = activeMedia(); if (m) state.redoStack.push(JSON.stringify({ boxes: m.boxes, replacement: state.replacement, extraOverlay: state.extraOverlay, framing: state.framing })); applySnapshot(state.undoStack.pop()); syncUndoBtns(); };
$('btnRedo').onclick = () => { if (!state.redoStack.length) return; const m = activeMedia(); if (m) state.undoStack.push(JSON.stringify({ boxes: m.boxes, replacement: state.replacement, extraOverlay: state.extraOverlay, framing: state.framing })); applySnapshot(state.redoStack.pop()); syncUndoBtns(); };

// Clips / Timeline buttons
$('btnAddClip').onclick = () => $('inputAddClip').click();
$('inputAddClip').onchange = async () => {
  const files = Array.from($('inputAddClip').files || []);
  $('inputAddClip').value = '';
  if (files.length) await addVideoFiles(files, false);
};
$('btnSplitClip').onclick = splitActiveClip;
$('btnDeleteClip').onclick = deleteActiveClip;
$('btnExtractWav').onclick = doExtractAudio;
$('btnExtractWavPanel').onclick = doExtractAudio;
$('btnPrevFrame').onclick = async () => { const c = activeClip(); if (!c) return; stopPlayback(); state.video.currentTime = clamp(state.video.currentTime - 1 / 30, 0, c.duration); await seekClipTo(c, state.video.currentTime); renderCurrent(); };
$('btnNextFrame').onclick = async () => { const c = activeClip(); if (!c) return; stopPlayback(); state.video.currentTime = clamp(state.video.currentTime + 1 / 30, 0, c.duration); await seekClipTo(c, state.video.currentTime); renderCurrent(); };
$('btnMute').onclick = () => { state.video.muted = !state.video.muted; state.video.clips.forEach((c) => { if (c.el) c.el.muted = state.video.muted; }); $('keepAudio').checked = !state.video.muted; $('btnMute').textContent = state.video.muted ? 'Muted' : 'Audio ON'; };
$('btnSetTrimIn').onclick = () => { const c = activeClip(); if (!c) return; c.trimStart = Math.min(state.video.currentTime, c.trimEnd - 0.2); renderClipsUI(); renderTimelineUI(); };
$('btnSetTrimOut').onclick = () => { const c = activeClip(); if (!c) return; c.trimEnd = Math.max(state.video.currentTime, c.trimStart + 0.2); renderClipsUI(); renderTimelineUI(); };
$('btnSnapPng').onclick = () => { stageCanvas.toBlob((b) => b && triggerDownload(b, `${baseName(activeClip()?.name)}-frame.png`), 'image/png'); toast('Frame saved!', 'ok'); };

// Track drag
let tlDrag = null;
const pctPtr = (e) => { const r = $('trackWrap').getBoundingClientRect(); return clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1); };
$('trimHandleL').addEventListener('pointerdown', (e) => { e.stopPropagation(); tlDrag = 'in'; $('trimHandleL').setPointerCapture(e.pointerId); });
$('trimHandleR').addEventListener('pointerdown', (e) => { e.stopPropagation(); tlDrag = 'out'; $('trimHandleR').setPointerCapture(e.pointerId); });
$('trackWrap').addEventListener('pointerdown', async (e) => {
  const c = activeClip(); if (!c || tlDrag) return;
  tlDrag = 'head'; stopPlayback(); state.video.currentTime = pctPtr(e) * c.duration; await seekClipTo(c, state.video.currentTime); renderCurrent();
});
window.addEventListener('pointermove', async (e) => {
  if (!tlDrag) return;
  const c = activeClip(); if (!c) return;
  const p = pctPtr(e) * c.duration;
  if (tlDrag === 'in') { c.trimStart = clamp(p, 0, c.trimEnd - 0.2); renderClipsUI(); }
  else if (tlDrag === 'out') { c.trimEnd = clamp(p, c.trimStart + 0.2, c.duration); renderClipsUI(); }
  else { state.video.currentTime = p; await seekClipTo(c, p); }
  renderCurrent();
});
window.addEventListener('pointerup', () => { tlDrag = null; });

// Watermark Removal Controls
$('btnAutoDetect').onclick = () => {
  const m = activeMedia(); if (!m) return;
  captureRawSource(m.clip || null, m.kind === 'video' ? state.video.currentTime : null);
  const det = autoDetectSparkle(rawCtx.getImageData(0, 0, m.w, m.h), m.w, m.h);
  pushUndo();
  const box = makeBox({ label: det.found ? 'Detected Sparkle' : 'Corner Area', x: det.x, y: det.y, w: det.w, h: det.h, method: det.found ? 'reverse_alpha' : 'delogo', strength: 1.0, feather: det.found ? 2 : 5, start: 0, end: m.kind === 'video' ? m.clip.duration : 9999 });
  m.boxes.push(box); state.selectedBoxId = box.id;
  $('detectHint').textContent = det.found ? 'Detected sparkle automatically.' : 'Drag box onto the logo or pick a preset.';
  syncAllControls(); renderCurrent();
};
$('profileSel').onchange = () => {
  const m = activeMedia(); if (!m) return;
  const prof = $('profileSel').value; if (prof === 'auto') { $('btnAutoDetect').click(); return; }
  const rect = getProfileBox(prof, m.w, m.h); pushUndo();
  let b = getSelectedBox();
  if (!b) { b = makeBox({ label: 'Watermark Area', ...rect, method: 'reverse_alpha', start: 0, end: m.kind === 'video' ? m.clip.duration : 9999 }); m.boxes.push(b); state.selectedBoxId = b.id; }
  else Object.assign(b, { x: rect.x, y: rect.y, w: rect.w, h: rect.h, method: 'reverse_alpha' });
  syncAllControls(); renderCurrent();
};
$('btnAddBox').onclick = () => { const m = activeMedia(); if (!m) return; pushUndo(); const s = Math.max(60, Math.round(Math.min(m.w, m.h) * 0.14)); const b = makeBox({ x: Math.round((m.w - s) / 2), y: Math.round((m.h - s) / 2), w: s, h: s, method: 'delogo', feather: 5, start: 0, end: m.kind === 'video' ? m.clip.duration : 9999 }); m.boxes.push(b); state.selectedBoxId = b.id; syncAllControls(); renderCurrent(); };
$('btnClearBoxes').onclick = async () => { const m = activeMedia(); if (!m || !m.boxes.length) return; if (!(await askConfirm('Clear all areas?', 'Remove all selected watermark boxes?'))) return; pushUndo(); m.boxes.length = 0; state.selectedBoxId = null; syncAllControls(); renderCurrent(); };

const bindBoxNum = (id, key) => $(id).addEventListener('change', () => { const b = getSelectedBox(); if (!b) return; pushUndo(); b[key] = Number($(id).value) || 0; syncAllControls(); renderCurrent(); });
$('boxMethod').onchange = () => { const b = getSelectedBox(); if (!b) return; pushUndo(); b.method = $('boxMethod').value; syncAllControls(); renderCurrent(); };
$('boxPolarity').onchange = () => { const b = getSelectedBox(); if (!b) return; pushUndo(); b.polarity = $('boxPolarity').value; renderCurrent(); };
$('boxStrength').oninput = () => { const b = getSelectedBox(); if (!b) return; b.strength = Number($('boxStrength').value); $('lblStrength').textContent = `${b.strength.toFixed(2)}×`; renderCurrent(); };
$('boxFeather').oninput = () => { const b = getSelectedBox(); if (!b) return; b.feather = Number($('boxFeather').value); $('lblFeather').textContent = `${b.feather} px`; renderCurrent(); };
$('cloneOX').oninput = () => { const b = getSelectedBox(); if (!b) return; b.cloneOffsetX = Number($('cloneOX').value); $('lblCloneX').textContent = String(b.cloneOffsetX); renderCurrent(); };
$('cloneOY').oninput = () => { const b = getSelectedBox(); if (!b) return; b.cloneOffsetY = Number($('cloneOY').value); $('lblCloneY').textContent = String(b.cloneOffsetY); renderCurrent(); };
bindBoxNum('boxX', 'x'); bindBoxNum('boxY', 'y'); bindBoxNum('boxW', 'w'); bindBoxNum('boxH', 'h'); bindBoxNum('boxStart', 'start'); bindBoxNum('boxEnd', 'end');

const nudge = (dx, dy) => { const b = getSelectedBox(); const m = activeMedia(); if (!b || !m) return; b.x = clamp(b.x + dx, 0, Math.max(0, m.w - b.w)); b.y = clamp(b.y + dy, 0, Math.max(0, m.h - b.h)); syncAllControls(); renderCurrent(); };
$('nudgeL').onclick = () => nudge(-1, 0); $('nudgeR').onclick = () => nudge(1, 0); $('nudgeU').onclick = () => nudge(0, -1); $('nudgeD').onclick = () => nudge(0, 1);
$('btnDupBox').onclick = () => { const b = getSelectedBox(); const m = activeMedia(); if (!b || !m) return; pushUndo(); const c = makeBox({ ...b, label: `${b.label} copy`, x: clamp(b.x + 24, 0, m.w - b.w), y: clamp(b.y + 24, 0, m.h - b.h) }); m.boxes.push(c); state.selectedBoxId = c.id; syncAllControls(); renderCurrent(); };
$('btnToggleBox').onclick = () => { const b = getSelectedBox(); if (!b) return; pushUndo(); b.enabled = !b.enabled; syncAllControls(); renderCurrent(); };
$('btnDelBox').onclick = () => { const b = getSelectedBox(); const m = activeMedia(); if (!b || !m) return; pushUndo(); m.boxes = m.boxes.filter((x) => x.id !== b.id); if (m.kind === 'image') state.images[state.activeImgIdx].boxes = m.boxes; else state.video.boxes = m.boxes; state.selectedBoxId = m.boxes[0]?.id ?? null; syncAllControls(); renderCurrent(); };

// Add Watermark / Logo
function snapReplacementTo(preset = 'removed') {
  const m = activeMedia(); if (!m) return;
  const ref = getSelectedBox() || m.boxes[0] || null;
  pushUndo(); state.replacement.enabled = true;
  Object.assign(state.replacement, computeSnapRect(preset, ref, m.w, m.h, state.replacement.w, state.replacement.h));
  switchInsTab('replace'); syncAllControls(); renderCurrent();
}
$('btnQuickSnap').onclick = () => snapReplacementTo('removed');
$('btnSnapRemoved').onclick = () => snapReplacementTo('removed');
document.querySelectorAll('.snap-btn').forEach((btn) => { btn.onclick = () => snapReplacementTo(btn.dataset.snap); });
$('repEnabled').onchange = () => { pushUndo(); state.replacement.enabled = $('repEnabled').checked; renderCurrent(); };
$('repKindBadge').onclick = () => { state.replacement.kind = 'badge'; syncAllControls(); renderCurrent(); };
$('repKindImage').onclick = () => { state.replacement.kind = 'image'; syncAllControls(); renderCurrent(); };
$('repText').oninput = () => { state.replacement.text = $('repText').value; renderCurrent(); };
$('repTextColor').oninput = () => { state.replacement.textColor = $('repTextColor').value; renderCurrent(); };
$('repBgColor').oninput = () => { state.replacement.bgColor = $('repBgColor').value; renderCurrent(); };
$('repBgPill').onchange = () => { state.replacement.bgPill = $('repBgPill').checked; renderCurrent(); };
$('repScale').oninput = () => { state.replacement.scale = Number($('repScale').value); $('lblRepScale').textContent = `${Math.round(state.replacement.scale * 100)}%`; renderCurrent(); };
$('repOpacity').oninput = () => { state.replacement.opacity = Number($('repOpacity').value); $('lblRepOpacity').textContent = `${Math.round(state.replacement.opacity * 100)}%`; renderCurrent(); };
$('repPad').oninput = () => { state.replacement.padding = Number($('repPad').value); $('lblRepPad').textContent = `${state.replacement.padding} px`; renderCurrent(); };
$('repRadius').oninput = () => { state.replacement.radius = Number($('repRadius').value); $('lblRepRadius').textContent = `${state.replacement.radius} px`; renderCurrent(); };
$('repRot').oninput = () => { state.replacement.rotation = Number($('repRot').value); $('lblRepRot').textContent = `${state.replacement.rotation}°`; renderCurrent(); };
$('repBlend').onchange = () => { state.replacement.blendMode = $('repBlend').value; renderCurrent(); };
$('repShadow').onchange = () => { state.replacement.shadow = $('repShadow').checked; renderCurrent(); };
$('repFullVideo').onchange = () => { state.replacement.fullVideo = $('repFullVideo').checked; $('repCustomTimes').hidden = state.replacement.fullVideo; renderCurrent(); };
$('repStart').onchange = () => { state.replacement.start = Number($('repStart').value) || 0; renderCurrent(); };
$('repEnd').onchange = () => { state.replacement.end = Number($('repEnd').value) || 5; renderCurrent(); };
$('repFade').onchange = () => { state.replacement.fadeSec = Number($('repFade').value) || 0; renderCurrent(); };
$('btnUploadLogo').onclick = () => $('inputLogo').click();
$('inputLogo').onchange = () => {
  const f = $('inputLogo').files?.[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    const url = String(r.result); pushUndo();
    state.replacement.enabled = true; state.replacement.kind = 'image'; state.replacement.bgPill = false;
    state.replacement.logoDataUrl = url; state.replacement.logoName = f.name;
    const im = getCachedLogoImage(url); im.onload = () => renderCurrent();
    saveLogoToLibrary(f.name, url); renderSavedLogos(); syncAllControls(); renderCurrent();
  };
  r.readAsDataURL(f); $('inputLogo').value = '';
};

// Frame & Audio
$('aspectSel').onchange = () => { state.framing.aspect = $('aspectSel').value; renderCurrent(); };
$('bgFillSel').onchange = () => { state.framing.bgFill = $('bgFillSel').value; renderCurrent(); };
$('adjBright').oninput = () => { state.framing.bright = Number($('adjBright').value); $('lblBright').textContent = `${state.framing.bright}%`; renderCurrent(); };
$('adjContrast').oninput = () => { state.framing.contrast = Number($('adjContrast').value); $('lblContrast').textContent = `${state.framing.contrast}%`; renderCurrent(); };
$('extraEnabled').onchange = () => { state.extraOverlay.enabled = $('extraEnabled').checked; renderCurrent(); };
$('extraText').oninput = () => { state.extraOverlay.text = $('extraText').value; renderCurrent(); };
$('extraColor').oninput = () => { state.extraOverlay.textColor = $('extraColor').value; renderCurrent(); };
$('extraBg').oninput = () => { state.extraOverlay.bgColor = $('extraBg').value; renderCurrent(); };
$('keepAudio').onchange = () => { state.video.muted = !$('keepAudio').checked; state.video.clips.forEach((c) => { if (c.el) c.el.muted = state.video.muted; }); $('btnMute').textContent = state.video.muted ? 'Muted' : 'Audio ON'; };
$('vidVol').oninput = () => { state.video.volume = Number($('vidVol').value); state.video.clips.forEach((c) => { if (c.el) c.el.volume = state.video.volume; }); $('lblVol').textContent = `${Math.round(state.video.volume * 100)}%`; };

// =========================================================================
// Exports (Image PNG/JPG/WebP/ZIP + Multi-Clip Video MP4!)
// =========================================================================
function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
}
async function shareBlob(blob, filename) {
  if (!navigator.share) return triggerDownload(blob, filename);
  const file = new File([blob], filename, { type: blob.type });
  if (navigator.canShare && !navigator.canShare({ files: [file] })) return triggerDownload(blob, filename);
  try { await navigator.share({ files: [file], title: filename }); } catch (e) { if (e && e.name !== 'AbortError') triggerDownload(blob, filename); }
}
function buildCleanExportCanvasForItem(item, maxPx) {
  rawBuf.width = item.width; rawBuf.height = item.height; cleanBuf.width = item.width; cleanBuf.height = item.height;
  rawCtx.drawImage(item.origCanvas, 0, 0);
  const idata = rawCtx.getImageData(0, 0, item.width, item.height); applyBoxesToImageData(idata, item.boxes, null); cleanCtx.putImageData(idata, 0, 0);
  const { w: ow, h: oh } = getOutputSize(item.width, item.height);
  const full = document.createElement('canvas'); full.width = ow; full.height = oh;
  drawFramedOutput(full.getContext('2d'), ow, oh, cleanBuf, null, true);
  if (maxPx > 1 && Math.max(ow, oh) > maxPx) { const sc = maxPx / Math.max(ow, oh); const o = document.createElement('canvas'); o.width = Math.round(ow * sc); o.height = Math.round(oh * sc); o.getContext('2d').drawImage(full, 0, 0, o.width, o.height); return o; }
  return full;
}

$('imgQuality').oninput = () => { $('lblImgQ').textContent = `${$('imgQuality').value}%`; estimateImageSize(); };
$('imgFmt').onchange = estimateImageSize; $('loupeZoom').onchange = renderLoupe;
$('btnDownloadImg').onclick = () => {
  const item = state.images[state.activeImgIdx]; if (!item) return;
  const fmt = $('imgFmt').value, ext = fmt === 'image/jpeg' ? 'jpg' : fmt === 'image/webp' ? 'webp' : 'png';
  buildCleanExportCanvasForItem(item, Number($('imgRes').value) || 1).toBlob((b) => b && (triggerDownload(b, `${baseName(item.name)}-clean.${ext}`), toast('Exported!', 'ok')), fmt, Number($('imgQuality').value) / 100);
};
$('btnShareImg').onclick = () => {
  const item = state.images[state.activeImgIdx]; if (!item) return;
  const fmt = $('imgFmt').value, ext = fmt === 'image/jpeg' ? 'jpg' : fmt === 'image/webp' ? 'webp' : 'png';
  buildCleanExportCanvasForItem(item, Number($('imgRes').value) || 1).toBlob((b) => b && shareBlob(b, `${baseName(item.name)}-clean.${ext}`), fmt, Number($('imgQuality').value) / 100);
};
$('btnDownloadZip').onclick = async () => {
  const fmt = $('imgFmt').value, ext = fmt === 'image/jpeg' ? 'jpg' : fmt === 'image/webp' ? 'webp' : 'png';
  const entries = [];
  for (const item of state.images) {
    const blob = await new Promise((r) => buildCleanExportCanvasForItem(item, Number($('imgRes').value) || 1).toBlob(r, fmt, Number($('imgQuality').value) / 100));
    entries.push({ name: `${baseName(item.name)}-clean.${ext}`, bytes: new Uint8Array(await blob.arrayBuffer()) });
  }
  triggerDownload(buildZipBlob(entries), 'shreedesk-images.zip'); toast('ZIP downloaded!', 'ok');
};

// Multi-clip seamless video export!
$('btnExportVid').onclick = async () => {
  const first = state.video.clips[0]; if (!first) return;
  stopPlayback(); state.exportCancelled = false;
  $('vidProgBox').hidden = false; $('vidResultBox').hidden = true; $('btnExportVid').disabled = true;

  const { w: baseW, h: baseH } = getOutputSize(first.width, first.height);
  const preset = $('vidPreset').value;
  let ew = baseW, eh = baseH, br = 10_000_000;
  if (preset === '1080' && Math.max(ew, eh) > 1920) { const s = 1920 / Math.max(ew, eh); ew = Math.round(ew * s); eh = Math.round(eh * s); br = 8_000_000; }
  if (preset === '720' && Math.max(ew, eh) > 1280) { const s = 1280 / Math.max(ew, eh); ew = Math.round(ew * s); eh = Math.round(eh * s); br = 5_000_000; }

  const segments = [];
  let cursor = 0;
  for (const c of state.video.clips) {
    const d = Math.max(0.1, c.trimEnd - c.trimStart);
    segments.push({ clip: c, outStart: cursor, outEnd: cursor + d });
    cursor += d;
  }

  try {
    const res = await exportVideo({
      width: ew,
      height: eh,
      fps: 30,
      bitrate: br,
      trimStart: 0,
      trimEnd: cursor,
      keepAudio: $('keepAudio').checked && segments.length === 1,
      sourceFile: segments.length === 1 ? first.file : null,
      videoEl: first.el,
      isDemo: segments.length === 1 ? first.isDemo : false,
      renderFrameAt: async (ctx, w, h, globalT) => {
        const seg = segments.find((s) => globalT >= s.outStart && globalT <= s.outEnd) || segments[segments.length - 1];
        const localT = seg.clip.trimStart + clamp(globalT - seg.outStart, 0, seg.clip.trimEnd - seg.clip.trimStart);
        if (!seg.clip.isDemo) await seekClipTo(seg.clip, localT);
        captureRawSource(seg.clip, localT);
        const idata = rawCtx.getImageData(0, 0, seg.clip.width, seg.clip.height);
        applyBoxesToImageData(idata, state.video.boxes, localT);
        cleanCtx.putImageData(idata, 0, 0);
        if (w !== baseW || h !== baseH) {
          const full = document.createElement('canvas'); full.width = baseW; full.height = baseH;
          drawFramedOutput(full.getContext('2d'), baseW, baseH, cleanBuf, localT, true);
          ctx.clearRect(0, 0, w, h); ctx.drawImage(full, 0, 0, w, h);
        } else drawFramedOutput(ctx, w, h, cleanBuf, localT, true);
      },
      onProgress: (p) => {
        $('vidProgLbl').textContent = `Exporting · ${p.pct}%`;
        $('vidProgFill').style.width = `${p.pct}%`;
        $('vidProgMeta').textContent = `Frame ${p.frame}/${p.total} · ~${p.etaSec}s left`;
      },
      isCancelled: () => state.exportCancelled,
    });
    state.video.lastBlob = res.blob; state.video.lastExt = res.ext;
    $('vidResultPreview').src = URL.createObjectURL(res.blob);
    $('btnDownloadVid').textContent = `Download ${res.ext.toUpperCase()} (${(res.blob.size / 1048576).toFixed(2)} MB)`;
    $('vidResultBox').hidden = false; $('vidProgBox').hidden = true;
    toast('Video exported!', 'ok', 4000);
  } catch (err) {
    $('vidProgBox').hidden = true;
    toast(err.message === 'CANCELLED' ? 'Export cancelled.' : `Export error: ${err.message}`, err.message === 'CANCELLED' ? 'info' : 'err');
  } finally { $('btnExportVid').disabled = false; }
};
$('btnCancelVid').onclick = () => { state.exportCancelled = true; };
$('btnDownloadVid').onclick = () => state.video.lastBlob && triggerDownload(state.video.lastBlob, `${baseName(activeClip()?.name)}-edited.${state.video.lastExt}`);
$('btnShareVid').onclick = () => state.video.lastBlob && shareBlob(state.video.lastBlob, `${baseName(activeClip()?.name)}-edited.${state.video.lastExt}`);

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  const tag = (document.activeElement?.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
  if (e.code === 'Space' && state.mode === 'video' && state.video.active) { e.preventDefault(); togglePlay(); }
  else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); $('btnUndo').click(); }
  else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) { e.preventDefault(); $('btnRedo').click(); }
  else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key) && getSelectedBox()) {
    e.preventDefault(); const st = e.shiftKey ? 10 : 1;
    nudge(e.key === 'ArrowLeft' ? -st : e.key === 'ArrowRight' ? st : 0, e.key === 'ArrowUp' ? -st : e.key === 'ArrowDown' ? st : 0);
  }
});

// Init
updateEmptyCopy('video');
renderSavedLogos();
