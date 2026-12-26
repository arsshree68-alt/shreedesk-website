/**
 * ShreeDesk Studio — Overlay & "Replace Removed Logo" Manager
 * - Saves up to 5 recent custom logo PNG/WebP/SVG data URLs in localStorage
 * - Snaps custom logo or text badge to exact removed watermark bounding box (x, y, w, h)
 * - Supports transforms (scale, padding, opacity, rotation, blend mode) & video timing (fade in/out)
 */

const LOGO_STORE_KEY = 'sd_studio_logos_v1';
const MAX_SAVED_LOGOS = 5;

const imgCache = new Map();

export function loadSavedLogos() {
  try {
    const raw = localStorage.getItem(LOGO_STORE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_SAVED_LOGOS) : [];
  } catch {
    return [];
  }
}

export function saveLogoToLibrary(name, dataUrl) {
  if (!dataUrl || dataUrl.length > 1_800_000) return loadSavedLogos(); // Guard localStorage quota
  const list = loadSavedLogos().filter(item => item.dataUrl !== dataUrl);
  list.unshift({ id: 'lg_' + Date.now(), name: (name || 'Logo').slice(0, 32), dataUrl });
  const trimmed = list.slice(0, MAX_SAVED_LOGOS);
  try {
    localStorage.setItem(LOGO_STORE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore quota errors gracefully
  }
  return trimmed;
}

export function getCachedLogoImage(dataUrl) {
  if (!dataUrl) return null;
  if (imgCache.has(dataUrl)) return imgCache.get(dataUrl);
  const img = new Image();
  img.src = dataUrl;
  imgCache.set(dataUrl, img);
  return img;
}

export function createDefaultReplacement() {
  return {
    enabled: false,
    kind: 'badge', // 'image' | 'badge'
    logoDataUrl: '',
    logoName: '',
    text: '@shree_desk',
    font: 'Manrope',
    fontWeight: '800',
    textColor: '#ffffff',
    bgColor: '#1559ed',
    bgPill: true,
    shadow: true,
    padding: 10,
    radius: 12,
    x: 0,
    y: 0,
    w: 160,
    h: 48,
    scale: 1,
    opacity: 1,
    rotation: 0,
    blendMode: 'source-over',
    fullVideo: true,
    start: 0,
    end: 9999,
    fadeSec: 0.35,
  };
}

/**
 * Snaps overlay to an exact bounding box (e.g. removed watermark) or corner preset.
 */
export function computeSnapRect(preset, refBox, canvasW, canvasH, curW, curH) {
  const pad = Math.round(Math.min(canvasW, canvasH) * 0.03);
  if (preset === 'removed' && refBox) {
    return {
      x: Math.round(refBox.x),
      y: Math.round(refBox.y),
      w: Math.max(24, Math.round(refBox.w)),
      h: Math.max(24, Math.round(refBox.h)),
    };
  }
  if (preset === 'tl') return { x: pad, y: pad, w: curW, h: curH };
  if (preset === 'tr') return { x: Math.max(0, canvasW - curW - pad), y: pad, w: curW, h: curH };
  if (preset === 'bl') return { x: pad, y: Math.max(0, canvasH - curH - pad), w: curW, h: curH };
  if (preset === 'center') return { x: Math.round((canvasW - curW) / 2), y: Math.round((canvasH - curH) / 2), w: curW, h: curH };
  // Default BR
  return { x: Math.max(0, canvasW - curW - pad), y: Math.max(0, canvasH - curH - pad), w: curW, h: curH };
}

function roundRect(ctx, x, y, w, h, r) {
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

function timingAlpha(ov, timeSec, duration) {
  if (timeSec === null || ov.fullVideo) return 1;
  const start = ov.start ?? 0;
  const end = Math.min(duration || 9999, ov.end ?? 9999);
  if (timeSec < start || timeSec > end) return 0;
  const fade = Math.max(0, ov.fadeSec ?? 0);
  if (fade <= 0) return 1;
  const fi = Math.min(1, (timeSec - start) / fade);
  const fo = Math.min(1, (end - timeSec) / fade);
  return Math.max(0, Math.min(fi, fo));
}

/**
 * Renders one overlay (replacement logo OR extra text/badge) onto canvas ctx.
 */
export function drawOverlay(ctx, ov, timeSec = null, duration = 0) {
  if (!ov || !ov.enabled) return;
  const tAlpha = timingAlpha(ov, timeSec, duration);
  if (tAlpha <= 0.005) return;

  const w = Math.max(20, ov.w * (ov.scale ?? 1));
  const h = Math.max(20, ov.h * (ov.scale ?? 1));
  const cx = ov.x + ov.w / 2;
  const cy = ov.y + ov.h / 2;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, (ov.opacity ?? 1) * tAlpha));
  ctx.globalCompositeOperation = ov.blendMode || 'source-over';
  ctx.translate(cx, cy);
  if (ov.rotation) ctx.rotate((ov.rotation * Math.PI) / 180);

  if (ov.shadow) {
    ctx.shadowColor = 'rgba(12, 25, 51, 0.28)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 3;
  }

  if (ov.kind === 'image' && ov.logoDataUrl) {
    const img = getCachedLogoImage(ov.logoDataUrl);
    if (img && img.complete && img.naturalWidth > 0) {
      const pad = Math.max(0, Math.min(ov.padding ?? 0, Math.min(w, h) * 0.35));
      if (ov.bgPill) {
        ctx.fillStyle = ov.bgColor || '#ffffff';
        roundRect(ctx, -w / 2, -h / 2, w, h, ov.radius ?? 12);
        ctx.fill();
      }
      ctx.shadowColor = 'transparent';
      const iw = w - pad * 2;
      const ih = h - pad * 2;
      const ar = img.naturalWidth / img.naturalHeight;
      let dw = iw, dh = iw / ar;
      if (dh > ih) { dh = ih; dw = ih * ar; }
      ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    }
  } else {
    const txt = (ov.text || '@shree_desk').trim();
    if (ov.bgPill) {
      ctx.fillStyle = ov.bgColor || '#1559ed';
      roundRect(ctx, -w / 2, -h / 2, w, h, ov.radius ?? 12);
      ctx.fill();
    }
    ctx.shadowColor = ov.bgPill ? 'transparent' : 'rgba(0,0,0,0.45)';
    ctx.fillStyle = ov.textColor || '#ffffff';
    const pad = Math.max(4, ov.padding ?? 10);
    const fontSize = Math.max(10, Math.min(h * 0.56, ((w - pad * 2) / Math.max(3, txt.length)) * 1.85));
    ctx.font = `${ov.fontWeight || '800'} ${Math.round(fontSize)}px "${ov.font || 'Manrope'}", Inter, Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, 0, 1, Math.max(16, w - pad * 1.4));
  }

  ctx.restore();
}
