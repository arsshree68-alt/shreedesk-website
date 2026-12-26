/**
 * ShreeDesk Studio — Video Timeline Scrubber & Lazy Filmstrip Generator
 */

export function formatTime(sec) {
  const s = Math.max(0, Number(sec) || 0);
  const m = Math.floor(s / 60);
  const r = (s - m * 60).toFixed(1).padStart(4, '0');
  return `${String(m).padStart(2, '0')}:${r}`;
}

/**
 * Generates a lightweight thumbnail strip onto `canvas` asynchronously without blocking UI.
 */
export async function buildFilmstrip(canvas, videoEl, duration, drawDemoFn = null, count = 10) {
  if (!canvas || !duration) return;
  const cw = canvas.clientWidth || 640;
  const ch = canvas.clientHeight || 56;
  canvas.width = Math.max(240, Math.round(cw));
  canvas.height = Math.max(40, Math.round(ch));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const slotW = canvas.width / count;

  if (drawDemoFn) {
    const tmp = document.createElement('canvas');
    tmp.width = 160;
    tmp.height = 90;
    const tctx = tmp.getContext('2d');
    for (let i = 0; i < count; i++) {
      drawDemoFn(tctx, tmp.width, tmp.height, (i / count) * duration);
      ctx.drawImage(tmp, i * slotW, 0, slotW + 1, canvas.height);
    }
    return;
  }

  if (!videoEl || !videoEl.src) return;
  const clone = document.createElement('video');
  clone.src = videoEl.src;
  clone.muted = true;
  clone.playsInline = true;
  clone.preload = 'auto';

  await new Promise((res) => {
    clone.onloadedmetadata = res;
    clone.onerror = res;
    setTimeout(res, 2500);
  });
  if (!clone.videoWidth) return;

  for (let i = 0; i < count; i++) {
    const t = Math.min(duration - 0.05, (i + 0.5) * (duration / count));
    await new Promise((res) => {
      const done = () => res();
      clone.onseeked = done;
      clone.currentTime = Math.max(0, t);
      setTimeout(done, 700);
    });
    try {
      ctx.drawImage(clone, i * slotW, 0, slotW + 1, canvas.height);
    } catch {
      // Ignore transient decode failure
    }
  }
  clone.src = '';
}
