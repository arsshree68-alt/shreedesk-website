/**
 * ShreeDesk Studio — Mobile-Fixed Dual-Input Uploader
 * Fixes Android Chrome hijacking <input accept="image/*,video/*"> into Google Photos/Videos only.
 *  - Input 1 (Gallery / Photos): accept="image/*,video/*" (no capture attr -> never forces camera-only)
 *  - Input 2 (Browse Device Files): NO image/* or video/* wildcard -> opens real Android/iOS Files browser!
 * Also supports Drag & Drop, Ctrl+V clipboard image paste, iOS HEIC/MOV warnings, and >150MB mobile soft warning.
 */

const IMAGE_EXT = /\.(png|jpe?g|webp|gif|bmp)$/i;
const VIDEO_EXT = /\.(mp4|webm|mov|m4v|mkv)$/i;
const HEIC_EXT = /\.(heic|heif)$/i;

export function classifyFile(file) {
  const type = (file.type || '').toLowerCase();
  const name = file.name || '';
  if (type === 'image/heic' || type === 'image/heif' || HEIC_EXT.test(name)) {
    return { kind: 'heic', supported: false, reason: 'HEIC/HEIF is not supported by all browsers. Please export or convert to JPG/PNG first.' };
  }
  if (type.startsWith('image/') || IMAGE_EXT.test(name)) {
    return { kind: 'image', supported: true };
  }
  if (type.startsWith('video/') || VIDEO_EXT.test(name)) {
    return { kind: 'video', supported: true };
  }
  return { kind: 'unknown', supported: false, reason: `Unsupported file "${name}". Use PNG, JPG, WebP, MP4, WebM, or MOV.` };
}

export function isMobileDevice() {
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') || window.innerWidth <= 760;
}

export function checkMobileSizeWarning(file) {
  const mb = file.size / (1024 * 1024);
  if (isMobileDevice() && mb > 150) {
    return `Large file (${mb.toFixed(0)} MB). On mobile RAM, exporting may be slow or fall back to MediaRecorder. Keep this tab open.`;
  }
  return null;
}

export function wireUploader({
  galleryInput,
  filesInput,
  dropZone,
  onFiles,
  onError,
}) {
  const handleList = (fileList) => {
    const arr = Array.from(fileList || []);
    if (!arr.length) return;
    const valid = [];
    for (const f of arr) {
      const info = classifyFile(f);
      if (!info.supported) {
        onError && onError(info.reason);
        continue;
      }
      const warn = checkMobileSizeWarning(f);
      valid.push({ file: f, kind: info.kind, warning: warn });
    }
    if (valid.length && onFiles) onFiles(valid);
  };

  if (galleryInput) {
    galleryInput.addEventListener('change', () => {
      handleList(galleryInput.files);
      galleryInput.value = '';
    });
  }
  if (filesInput) {
    filesInput.addEventListener('change', () => {
      handleList(filesInput.files);
      filesInput.value = '';
    });
  }

  // Drag & Drop anywhere on zone
  if (dropZone) {
    dropZone.addEventListener('dragover', (e) => {
      if (e.dataTransfer && e.dataTransfer.types.includes('Files')) {
        e.preventDefault();
        e.stopPropagation();
        dropZone.classList.add('is-dragover');
      }
    });
    dropZone.addEventListener('dragleave', (e) => {
      if (!dropZone.contains(e.relatedTarget)) dropZone.classList.remove('is-dragover');
    });
    dropZone.addEventListener('drop', (e) => {
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
        e.preventDefault();
        e.stopPropagation();
        dropZone.classList.remove('is-dragover');
        handleList(e.dataTransfer.files);
      }
    });
  }

  // Ctrl+V clipboard paste (images / screenshots)
  window.addEventListener('paste', (e) => {
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    const items = Array.from(e.clipboardData?.items || []);
    const imgItems = items.filter(it => it.type && it.type.startsWith('image/'));
    if (!imgItems.length) return;
    e.preventDefault();
    const files = imgItems.map(it => it.getAsFile()).filter(Boolean);
    if (files.length) handleList(files);
  });
}
