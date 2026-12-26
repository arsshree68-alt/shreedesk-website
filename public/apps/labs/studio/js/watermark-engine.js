/**
 * ShreeDesk Media & Watermark Studio — 2-Tier Precision Watermark Removal Engine
 * Tier 1: Exact mathematical Reverse Alpha Blending (Gemini Legacy 48/96, Gemini 3.5+ half-scale, Veo/Flow)
 *         + Normalized Cross-Correlation (NCC) corner auto-detection.
 * Tier 2: General multi-region removal — Smart Delogo (bilinear border interpolation),
 *         Soft Texture Inpaint (multi-pass weighted feather blend), and Clone Patch.
 * 100% client-side, zero uploads, zero external dependencies.
 */

export const PROFILES = {
  auto: { id: 'auto', label: 'Auto-Detect (NCC)' },
  gemini_legacy_48: { id: 'gemini_legacy_48', label: 'Gemini Legacy (48×48)', size: 48, marginX: 32, marginY: 32, maxAlpha: 0.62, kind: 'star' },
  gemini_legacy_96: { id: 'gemini_legacy_96', label: 'Gemini Legacy HD (96×96)', size: 96, marginX: 64, marginY: 64, maxAlpha: 0.62, kind: 'star' },
  gemini_35_half: { id: 'gemini_35_half', label: 'Gemini 3.5+ / Half-Scale', size: 48, marginX: 28, marginY: 28, maxAlpha: 0.56, kind: 'star' },
  veo_1080: { id: 'veo_1080', label: 'Veo / Flow Sparkle (1080p)', size: 72, marginX: 40, marginY: 40, maxAlpha: 0.45, kind: 'star' },
  veo_720: { id: 'veo_720', label: 'Veo / Flow Compact (720p)', size: 54, marginX: 28, marginY: 28, maxAlpha: 0.45, kind: 'star' },
};

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

/**
 * Generates an analytical 4-point Gemini sparkle alpha template [0..1]
 * matching the smooth concave quadratic diamond curve.
 */
const alphaCache = new Map();
export function getSparkleTemplate(w, h) {
  const key = `${w}x${h}`;
  if (alphaCache.has(key)) return alphaCache.get(key);
  const out = new Float32Array(w * h);
  const cx = w * 0.5;
  const cy = h * 0.5;
  const r = Math.min(w, h) * 0.42;
  // Superellipse exponent ~0.58 produces the signature concave 4-point star
  const p = 0.58;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = Math.abs((x + 0.5 - cx) / r);
      const dy = Math.abs((y + 0.5 - cy) / r);
      const d = Math.pow(dx, p) + Math.pow(dy, p);
      // Soft anti-aliased edge transition
      const v = clamp((1.06 - d) / 0.16, 0, 1);
      // Gentle smoothstep
      out[y * w + x] = v * v * (3 - 2 * v);
    }
  }
  alphaCache.set(key, out);
  return out;
}

/**
 * Computes Normalized Cross-Correlation (NCC) between image luma patch and sparkle template.
 */
function scoreNcc(data, imgW, imgH, x0, y0, size) {
  const tmpl = getSparkleTemplate(size, size);
  const n = size * size;
  let sumI = 0, sumT = 0;
  for (let y = 0; y < size; y++) {
    const sy = y0 + y;
    if (sy < 0 || sy >= imgH) return -1;
    for (let x = 0; x < size; x++) {
      const sx = x0 + x;
      if (sx < 0 || sx >= imgW) return -1;
      const i = (sy * imgW + sx) * 4;
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      sumI += lum;
      sumT += tmpl[y * size + x];
    }
  }
  const meanI = sumI / n;
  const meanT = sumT / n;
  let num = 0, denI = 0, denT = 0;
  for (let y = 0; y < size; y++) {
    const sy = y0 + y;
    for (let x = 0; x < size; x++) {
      const sx = x0 + x;
      const i = (sy * imgW + sx) * 4;
      const di = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) - meanI;
      const dt = tmpl[y * size + x] - meanT;
      num += di * dt;
      denI += di * di;
      denT += dt * dt;
    }
  }
  const den = Math.sqrt(denI * denT);
  return den > 1e-4 ? num / den : 0;
}

/**
 * Returns default bounding box for a given calibrated profile & image dimensions.
 */
export function getProfileBox(profileId, imgW, imgH) {
  if (profileId === 'gemini_legacy_96' || (profileId === 'auto' && imgW >= 1600)) {
    const s = clamp(Math.round(Math.min(imgW, imgH) * 0.085), 64, 128);
    const m = Math.round(s * 0.55);
    return { x: Math.max(0, imgW - s - m), y: Math.max(0, imgH - s - m), w: s, h: s, profile: 'gemini_legacy_96' };
  }
  if (profileId === 'gemini_35_half') {
    const s = clamp(Math.round(Math.min(imgW, imgH) * 0.062), 36, 72);
    const mx = Math.round(s * 0.58);
    const my = Math.round(s * 0.58);
    return { x: Math.max(0, imgW - s - mx), y: Math.max(0, imgH - s - my), w: s, h: s, profile: 'gemini_35_half' };
  }
  if (profileId === 'veo_1080') {
    const s = clamp(Math.round(imgH * 0.078), 54, 96);
    const m = Math.round(s * 0.5);
    return { x: Math.max(0, imgW - s - m), y: Math.max(0, imgH - s - m), w: s, h: s, profile: 'veo_1080' };
  }
  if (profileId === 'veo_720') {
    const s = clamp(Math.round(imgH * 0.082), 40, 78);
    const m = Math.round(s * 0.45);
    return { x: Math.max(0, imgW - s - m), y: Math.max(0, imgH - s - m), w: s, h: s, profile: 'veo_720' };
  }
  const s = clamp(Math.round(Math.min(imgW, imgH) * 0.095), 44, 104);
  const m = Math.round(s * 0.42);
  return { x: Math.max(0, imgW - s - m), y: Math.max(0, imgH - s - m), w: s, h: s, profile: 'gemini_legacy_48' };
}

/**
 * Auto-detects bottom-right visible Gemini/Veo sparkle via coarse-to-fine NCC template matching.
 * Returns { found, confidence, profile, x, y, w, h }.
 */
export function autoDetectSparkle(imgData, imgW, imgH) {
  const data = imgData.data;
  const minDim = Math.min(imgW, imgH);
  const candidates = [
    Math.round(minDim * 0.105),
    Math.round(minDim * 0.085),
    Math.round(minDim * 0.068),
    48,
    72,
    96,
  ].filter((s, i, a) => s >= 28 && s <= Math.floor(minDim * 0.25) && a.indexOf(s) === i);

  let best = { score: -1, x: imgW - 84 - 34, y: imgH - 84 - 34, size: 84, profile: 'gemini_legacy_48' };

  // Search bottom-right quadrant region
  const startX = Math.max(0, Math.floor(imgW * 0.72));
  const startY = Math.max(0, Math.floor(imgH * 0.70));

  for (const size of candidates) {
    const step = Math.max(4, Math.floor(size / 9));
    for (let y = startY; y <= imgH - size - 4; y += step) {
      for (let x = startX; x <= imgW - size - 4; x += step) {
        const sc = scoreNcc(data, imgW, imgH, x, y, size);
        if (sc > best.score) {
          best = {
            score: sc,
            x,
            y,
            size,
            profile: size >= 82 ? 'gemini_legacy_96' : size <= 54 ? 'gemini_35_half' : 'gemini_legacy_48',
          };
        }
      }
    }
  }

  // Fine 2px refinement around best match
  const fx0 = Math.max(0, best.x - 10);
  const fy0 = Math.max(0, best.y - 10);
  const fx1 = Math.min(imgW - best.size, best.x + 10);
  const fy1 = Math.min(imgH - best.size, best.y + 10);
  for (let y = fy0; y <= fy1; y += 2) {
    for (let x = fx0; x <= fx1; x += 2) {
      const sc = scoreNcc(data, imgW, imgH, x, y, best.size);
      if (sc > best.score) {
        best.score = sc;
        best.x = x;
        best.y = y;
      }
    }
  }

  const found = best.score >= 0.34;
  return {
    found,
    confidence: Math.round(clamp(best.score, 0, 1) * 100),
    profile: best.profile,
    x: best.x,
    y: best.y,
    w: best.size,
    h: best.size,
  };
}

function edgeFeatherWeight(lx, ly, bw, bh, feather) {
  if (feather <= 0) return 1;
  const dx = Math.min(lx + 0.5, bw - lx - 0.5);
  const dy = Math.min(ly + 0.5, bh - ly - 0.5);
  const d = Math.min(dx, dy);
  if (d >= feather) return 1;
  const t = clamp(d / feather, 0, 1);
  return t * t * (3 - 2 * t);
}

function sampleOuter(src, imgW, imgH, x, y, radius = 2) {
  let r = 0, g = 0, b = 0, c = 0;
  for (let dy = -radius; dy <= radius; dy++) {
    const sy = clamp(y + dy, 0, imgH - 1);
    for (let dx = -radius; dx <= radius; dx++) {
      const sx = clamp(x + dx, 0, imgW - 1);
      const i = (sy * imgW + sx) * 4;
      r += src[i]; g += src[i + 1]; b += src[i + 2]; c++;
    }
  }
  return c ? [r / c, g / c, b / c] : [0, 0, 0];
}

function buildBorderEstimate(src, imgW, imgH, bx, by, bw, bh, band = 2) {
  const topR = new Float32Array(bw), topG = new Float32Array(bw), topB = new Float32Array(bw);
  const botR = new Float32Array(bw), botG = new Float32Array(bw), botB = new Float32Array(bw);
  const lftR = new Float32Array(bh), lftG = new Float32Array(bh), lftB = new Float32Array(bh);
  const rgtR = new Float32Array(bh), rgtG = new Float32Array(bh), rgtB = new Float32Array(bh);
  const hasTop = by > 0, hasBot = by + bh < imgH, hasLft = bx > 0, hasRgt = bx + bw < imgW;
  const ty = clamp(by - 2, 0, imgH - 1);
  const byOut = clamp(by + bh + 1, 0, imgH - 1);
  const lxOut = clamp(bx - 2, 0, imgW - 1);
  const rxOut = clamp(bx + bw + 1, 0, imgW - 1);

  for (let lx = 0; lx < bw; lx++) {
    const sx = bx + lx;
    const t = sampleOuter(src, imgW, imgH, sx, ty, band);
    const b = sampleOuter(src, imgW, imgH, sx, byOut, band);
    topR[lx] = t[0]; topG[lx] = t[1]; topB[lx] = t[2];
    botR[lx] = b[0]; botG[lx] = b[1]; botB[lx] = b[2];
  }
  for (let ly = 0; ly < bh; ly++) {
    const sy = by + ly;
    const l = sampleOuter(src, imgW, imgH, lxOut, sy, band);
    const r = sampleOuter(src, imgW, imgH, rxOut, sy, band);
    lftR[ly] = l[0]; lftG[ly] = l[1]; lftB[ly] = l[2];
    rgtR[ly] = r[0]; rgtG[ly] = r[1]; rgtB[ly] = r[2];
  }
  return { topR, topG, topB, botR, botG, botB, lftR, lftG, lftB, rgtR, rgtG, rgtB, hasTop, hasBot, hasLft, hasRgt };
}

function interpBorder(est, lx, ly, bw, bh) {
  const u = (lx + 0.5) / bw;
  const v = (ly + 0.5) / bh;
  const wt = est.hasTop ? 1 / Math.max(0.02, v) : 0;
  const wb = est.hasBot ? 1 / Math.max(0.02, 1 - v) : 0;
  const wl = est.hasLft ? 1 / Math.max(0.02, u) : 0;
  const wr = est.hasRgt ? 1 / Math.max(0.02, 1 - u) : 0;
  const sum = wt + wb + wl + wr;
  if (sum <= 0) return [est.topR[lx], est.topG[lx], est.topB[lx]];
  return [
    (wt * est.topR[lx] + wb * est.botR[lx] + wl * est.lftR[ly] + wr * est.rgtR[ly]) / sum,
    (wt * est.topG[lx] + wb * est.botG[lx] + wl * est.lftG[ly] + wr * est.rgtG[ly]) / sum,
    (wt * est.topB[lx] + wb * est.botB[lx] + wl * est.lftB[ly] + wr * est.rgtB[ly]) / sum,
  ];
}

/**
 * Tier 1: Reverse Alpha Blending — mathematically recovers:
 *   original = (watermarked - alpha * logoColor) / (1 - alpha)
 * Uses per-channel alpha estimation anchored to local clean border background
 * so zero black rectangles or ghosts appear around translucent sparkles.
 */
function applyReverseAlpha(dst, src, imgW, imgH, box) {
  const bx = clamp(Math.round(box.x), 0, imgW - 1);
  const by = clamp(Math.round(box.y), 0, imgH - 1);
  const bw = clamp(Math.round(box.w), 1, imgW - bx);
  const bh = clamp(Math.round(box.h), 1, imgH - by);
  const strength = clamp(Number(box.strength ?? 1.0), 0.5, 1.5);
  const feather = clamp(Number(box.feather ?? 2), 0, 20);
  const isDark = box.polarity === 'dark';
  const logoVal = isDark ? 0 : 255;

  const est = buildBorderEstimate(src, imgW, imgH, bx, by, bw, bh, 2);

  for (let ly = 0; ly < bh; ly++) {
    const sy = by + ly;
    for (let lx = 0; lx < bw; lx++) {
      const sx = bx + lx;
      const idx = (sy * imgW + sx) * 4;
      const r = src[idx], g = src[idx + 1], b = src[idx + 2];
      const [bgR, bgG, bgB] = interpBorder(est, lx, ly, bw, bh);

      const dr = isDark ? bgR - r : r - bgR;
      const dg = isDark ? bgG - g : g - bgG;
      const db = isDark ? bgB - b : b - bgB;
      const minEx = Math.min(dr, dg, db);
      const avgEx = (dr + dg + db) / 3;
      const score = Math.max(0, minEx * 0.68 + avgEx * 0.32);
      if (score <= 2.5 || minEx <= -4) continue;

      let aSum = 0, aCnt = 0, aMin = 1;
      const hr = isDark ? bgR : 255 - bgR;
      const hg = isDark ? bgG : 255 - bgG;
      const hb = isDark ? bgB : 255 - bgB;
      if (hr > 14) { const a = dr / hr; aSum += a; aCnt++; if (a < aMin) aMin = a; }
      if (hg > 14) { const a = dg / hg; aSum += a; aCnt++; if (a < aMin) aMin = a; }
      if (hb > 14) { const a = db / hb; aSum += a; aCnt++; if (a < aMin) aMin = a; }
      const rawA = clamp((aCnt ? aSum / aCnt : 0) * 0.45 + aMin * 0.55, 0, 0.96);
      if (rawA <= 0.012) continue;

      // Guard alpha < 0.99 against division blowup
      const alpha = clamp(rawA * strength, 0, 0.96);
      const denom = Math.max(0.04, 1 - alpha);
      let recR = clamp((r - alpha * logoVal) / denom, 0, 255);
      let recG = clamp((g - alpha * logoVal) / denom, 0, 255);
      let recB = clamp((b - alpha * logoVal) / denom, 0, 255);

      if (strength > 0.78) {
        const pull = clamp((strength - 0.78) / 0.45, 0, 1) * clamp(rawA * 1.15, 0, 0.85);
        recR += (bgR - recR) * pull;
        recG += (bgG - recG) * pull;
        recB += (bgB - recB) * pull;
      }

      const gate = clamp((score - 2.5) / 10, 0, 1);
      const w = edgeFeatherWeight(lx, ly, bw, bh, feather) * gate;
      dst[idx] = Math.round(r + (recR - r) * w);
      dst[idx + 1] = Math.round(g + (recG - g) * w);
      dst[idx + 2] = Math.round(b + (recB - b) * w);
    }
  }
}

/**
 * Tier 2A: Smart Delogo — smooth bilinear border interpolation (clean opaque logo removal).
 */
function applyDelogo(dst, src, imgW, imgH, box) {
  const bx = clamp(Math.round(box.x), 0, imgW - 1);
  const by = clamp(Math.round(box.y), 0, imgH - 1);
  const bw = clamp(Math.round(box.w), 1, imgW - bx);
  const bh = clamp(Math.round(box.h), 1, imgH - by);
  const feather = clamp(Number(box.feather ?? 5), 0, 20);
  const est = buildBorderEstimate(src, imgW, imgH, bx, by, bw, bh, 2);

  for (let ly = 0; ly < bh; ly++) {
    const sy = by + ly;
    for (let lx = 0; lx < bw; lx++) {
      const sx = bx + lx;
      const idx = (sy * imgW + sx) * 4;
      const [ir, ig, ib] = interpBorder(est, lx, ly, bw, bh);
      const fw = edgeFeatherWeight(lx, ly, bw, bh, feather);
      const grain = ((((sx * 374761393 + sy * 668265263) ^ (sx * sy)) & 255) / 255 - 0.5) * 1.4;
      dst[idx] = Math.round(clamp(src[idx] + (ir + grain - src[idx]) * fw, 0, 255));
      dst[idx + 1] = Math.round(clamp(src[idx + 1] + (ig + grain - src[idx + 1]) * fw, 0, 255));
      dst[idx + 2] = Math.round(clamp(src[idx + 2] + (ib + grain - src[idx + 2]) * fw, 0, 255));
    }
  }
}

/**
 * Tier 2B: Soft Texture Inpaint — harmonic border fill + neighborhood grain preservation.
 */
function applyInpaint(dst, src, imgW, imgH, box) {
  const bx = clamp(Math.round(box.x), 0, imgW - 1);
  const by = clamp(Math.round(box.y), 0, imgH - 1);
  const bw = clamp(Math.round(box.w), 1, imgW - bx);
  const bh = clamp(Math.round(box.h), 1, imgH - by);
  const feather = clamp(Number(box.feather ?? 8), 0, 20);

  // First seed with smooth border estimate, then run 18 fast Jacobi harmonic passes
  const est = buildBorderEstimate(src, imgW, imgH, bx, by, bw, bh, 2);
  const tmp = new Float32Array(bw * bh * 3);
  const nxt = new Float32Array(bw * bh * 3);

  for (let ly = 0; ly < bh; ly++) {
    for (let lx = 0; lx < bw; lx++) {
      const [r, g, b] = interpBorder(est, lx, ly, bw, bh);
      const p = (ly * bw + lx) * 3;
      tmp[p] = r; tmp[p + 1] = g; tmp[p + 2] = b;
    }
  }

  for (let iter = 0; iter < 14; iter++) {
    for (let ly = 0; ly < bh; ly++) {
      for (let lx = 0; lx < bw; lx++) {
        const p = (ly * bw + lx) * 3;
        if (lx === 0 || ly === 0 || lx === bw - 1 || ly === bh - 1) {
          const sx = bx + lx, sy = by + ly;
          const ox = lx === 0 ? clamp(sx - 2, 0, imgW - 1) : lx === bw - 1 ? clamp(sx + 2, 0, imgW - 1) : sx;
          const oy = ly === 0 ? clamp(sy - 2, 0, imgH - 1) : ly === bh - 1 ? clamp(sy + 2, 0, imgH - 1) : sy;
          const si = (oy * imgW + ox) * 4;
          nxt[p] = src[si]; nxt[p + 1] = src[si + 1]; nxt[p + 2] = src[si + 2];
          continue;
        }
        const up = p - bw * 3, dn = p + bw * 3, lt = p - 3, rt = p + 3;
        nxt[p] = (tmp[up] + tmp[dn] + tmp[lt] + tmp[rt]) * 0.25;
        nxt[p + 1] = (tmp[up + 1] + tmp[dn + 1] + tmp[lt + 1] + tmp[rt + 1]) * 0.25;
        nxt[p + 2] = (tmp[up + 2] + tmp[dn + 2] + tmp[lt + 2] + tmp[rt + 2]) * 0.25;
      }
    }
    tmp.set(nxt);
  }

  // Estimate border grain variance for realistic photographic blending
  let gSum = 0, gCnt = 0;
  for (let lx = 1; lx < bw - 1; lx += 2) {
    const sy = clamp(by - 2, 0, imgH - 1);
    const i1 = (sy * imgW + (bx + lx)) * 4;
    const i2 = (sy * imgW + (bx + lx + 1)) * 4;
    gSum += Math.abs(src[i1] - src[i2]);
    gCnt++;
  }
  const sigma = gCnt ? clamp((gSum / gCnt) * 0.75, 0.8, 6.0) : 1.5;

  for (let ly = 0; ly < bh; ly++) {
    const sy = by + ly;
    for (let lx = 0; lx < bw; lx++) {
      const sx = bx + lx;
      const idx = (sy * imgW + sx) * 4;
      const p = (ly * bw + lx) * 3;
      const fw = edgeFeatherWeight(lx, ly, bw, bh, feather);
      const n = ((((sx * 73856093) ^ (sy * 19349663)) & 255) / 255 - 0.5) * 2 * sigma;
      dst[idx] = Math.round(clamp(src[idx] + (tmp[p] + n - src[idx]) * fw, 0, 255));
      dst[idx + 1] = Math.round(clamp(src[idx + 1] + (tmp[p + 1] + n - src[idx + 1]) * fw, 0, 255));
      dst[idx + 2] = Math.round(clamp(src[idx + 2] + (tmp[p + 2] + n - src[idx + 2]) * fw, 0, 255));
    }
  }
}

/**
 * Tier 2C: Clone Patch — stamps pixels from user-draggable source ring (srcX/srcY offset).
 */
function applyClone(dst, src, imgW, imgH, box) {
  const bx = clamp(Math.round(box.x), 0, imgW - 1);
  const by = clamp(Math.round(box.y), 0, imgH - 1);
  const bw = clamp(Math.round(box.w), 1, imgW - bx);
  const bh = clamp(Math.round(box.h), 1, imgH - by);
  const feather = clamp(Number(box.feather ?? 8), 0, 20);
  const ox = Math.round(box.cloneOffsetX ?? -Math.max(bw + 16, 80));
  const oy = Math.round(box.cloneOffsetY ?? 0);

  for (let ly = 0; ly < bh; ly++) {
    const sy = by + ly;
    const cy = clamp(sy + oy, 0, imgH - 1);
    for (let lx = 0; lx < bw; lx++) {
      const sx = bx + lx;
      const cx = clamp(sx + ox, 0, imgW - 1);
      const dstI = (sy * imgW + sx) * 4;
      const srcI = (cy * imgW + cx) * 4;
      const fw = edgeFeatherWeight(lx, ly, bw, bh, feather);
      dst[dstI] = Math.round(src[dstI] + (src[srcI] - src[dstI]) * fw);
      dst[dstI + 1] = Math.round(src[dstI + 1] + (src[srcI + 1] - src[dstI + 1]) * fw);
      dst[dstI + 2] = Math.round(src[dstI + 2] + (src[srcI + 2] - src[dstI + 2]) * fw);
    }
  }
}

/**
 * Applies all active removal boxes onto an ImageData buffer in-place.
 * If timeSec is provided (Video mode), respects per-box start/end timing.
 */
export function applyBoxesToImageData(imgData, boxes, timeSec = null) {
  const { width: w, height: h, data } = imgData;
  const active = boxes.filter(b => {
    if (!b.enabled) return false;
    if (timeSec === null) return true;
    return timeSec >= (b.start ?? 0) && timeSec <= (b.end ?? Infinity);
  });
  if (!active.length) return imgData;

  for (const box of active) {
    const snapshot = new Uint8ClampedArray(data);
    if (box.method === 'reverse_alpha') applyReverseAlpha(data, snapshot, w, h, box);
    else if (box.method === 'delogo') applyDelogo(data, snapshot, w, h, box);
    else if (box.method === 'inpaint') applyInpaint(data, snapshot, w, h, box);
    else if (box.method === 'clone') applyClone(data, snapshot, w, h, box);
  }
  return imgData;
}
