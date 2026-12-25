'use strict'
if (tool === 'video-toolkit') {
  const DROP_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>'
  const bindDrop = (zone, input) => {
    if (!zone || !input) return
    ;['dragenter', 'dragover'].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); e.stopPropagation(); zone.classList.add('dragover') }))
    ;['dragleave', 'drop'].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); e.stopPropagation(); zone.classList.remove('dragover') }))
    zone.addEventListener('drop', e => {
      const files = [...(e.dataTransfer?.files || [])]
      if (!files.length) return
      const ok = files.filter(f => !input.accept || input.accept.split(',').some(a => a.startsWith('.') ? f.name.toLowerCase().endsWith(a) : f.type === a))
      if (!ok.length) { statusText('Unsupported file type.', true); return }
      const dt = new DataTransfer()
      ;(input.multiple ? ok : ok.slice(0, 1)).forEach(f => dt.items.add(f))
      input.files = dt.files
      input.dispatchEvent(new Event('change', { bubbles: true }))
    })
  }
  const fmtTime = s => {
    s = Number(s)
    if (!Number.isFinite(s) || s < 0) return '0:00.0'
    const m = Math.floor(s / 60), r = (s - m * 60).toFixed(1).padStart(4, '0')
    return m + ':' + r
  }
  const fmtSrtTime = (s, sep = ',') => {
    s = Math.max(0, Number(s) || 0)
    const ms = Math.round((s % 1) * 1000)
    const tot = Math.floor(s)
    const hh = String(Math.floor(tot / 3600)).padStart(2, '0')
    const mm = String(Math.floor((tot % 3600) / 60)).padStart(2, '0')
    const ss = String(tot % 60).padStart(2, '0')
    const mmm = String(ms === 1000 ? 999 : ms).padStart(3, '0')
    return `${hh}:${mm}:${ss}${sep}${mmm}`
  }
  const parseTimestamp = str => {
    const m = String(str || '').trim().match(/^(?:(\d+):)?(\d{1,2}):(\d{1,2})[,.](\d{1,3})$/)
    if (!m) return NaN
    const h = +(m[1] || 0), min = +m[2], sec = +m[3], ms = +m[4].padEnd(3, '0')
    return h * 3600 + min * 60 + sec + ms / 1000
  }

  setup(`<label id="dropVid" class="drop-pro">
<input type="file" class="sr" id="vid" accept="video/mp4,video/webm,video/quicktime">
<span class="drop-ico" aria-hidden="true">${DROP_SVG}</span>
<strong>Drop a video here to open the Editor Studio</strong>
<span class="drop-sub">MP4, WebM or MOV up to 250 MB · Waveform trim, cut middle, Reels/YouTube resize, offline Auto-Captions, WAV audio, looks &amp; watermark · Zero watermark export</span>
<span class="drop-cta">Choose Video</span>
</label>

<div id="vidWrap" class="vid-studio" hidden>
  <video id="pv" playsinline hidden></video>

  <!-- 1. Compact Top Studio Bar -->
  <div class="vid-topbar">
    <div class="vid-topbar-left">
      <span class="vid-file-pill" id="vidMeta" title="Loaded video info">—</span>
      <span class="vid-est" id="estSize">Est. —</span>
    </div>
    <div class="vid-topbar-center">
      <div class="presets vid-presets-mini" id="vPresets" role="group" aria-label="Quick presets">
        <button type="button" data-vp="reels" title="Reels / Shorts 9:16 1080p">9:16 Reels</button>
        <button type="button" data-vp="yt" title="YouTube 16:9 1080p">16:9 YT</button>
        <button type="button" data-vp="square" title="Instagram Square 1:1 720p">1:1</button>
        <button type="button" data-vp="wa" title="WhatsApp Small 480p 24fps">480p</button>
      </div>
    </div>
    <div class="vid-topbar-right">
      <button type="button" id="snapBtn" title="Save current frame as JPG">Snapshot JPG</button>
      <button type="button" id="extractWavBtn" title="Extract cut-aware 16-bit WAV audio">Extract WAV</button>
      <button type="button" id="exportBtn" class="primary">Export Video</button>
      <button type="button" id="changeVidBtn">Change Video</button>
    </div>
  </div>

  <!-- 2. Middle Docked Split Workspace -->
  <div class="vid-workspace">
    <!-- Left / Center Monitor Stage -->
    <div class="vid-monitor-col">
      <div class="vid-stage">
        <canvas id="pvCanvas" aria-label="Live video editor preview"></canvas>
        <div id="progBox" class="vid-prog-overlay" hidden>
          <div class="vid-prog-top">
            <p id="progTxt">Preparing export…</p>
            <button type="button" id="cancelBtn" hidden>Cancel</button>
          </div>
          <div class="prog-wrap"><div class="prog-fill" id="progFill"></div></div>
        </div>
      </div>

      <!-- Compact Transport Strip -->
      <div class="vid-transport">
        <div class="vid-tr-group">
          <button type="button" id="playBtn" class="primary" title="Play / Pause (Space)">▶ Play</button>
          <button type="button" id="loopClipBtn" title="Loop edited range">↻ Loop Edit</button>
          <button type="button" id="stepBackBtn" title="Step back 0.1s">-0.1s</button>
          <button type="button" id="stepFwdBtn" title="Step forward 0.1s">+0.1s</button>
          <span class="vid-time-readout"><b id="curTimeLbl">0:00.0</b> <span>/</span> <span id="totTimeLbl">0:00.0</span></span>
        </div>
        <div class="vid-tr-group">
          <button type="button" id="mutePvBtn" aria-pressed="false" title="Mute preview audio (does not mute export)">🔊 Preview</button>
          <button type="button" id="snapPngBtn" title="Save current frame as PNG">PNG</button>
          <span class="vid-aspect-badge" id="aspectBadge">Orig · 720p</span>
        </div>
      </div>
    </div>

    <!-- Right Docked Tabbed Inspector Panel -->
    <aside class="vid-inspector" aria-label="Editor Inspector">
      <div class="vid-insp-tabs" role="tablist" aria-label="Inspector tabs">
        <button type="button" role="tab" data-vtab="format" aria-selected="true" aria-controls="pane-format">Format</button>
        <button type="button" role="tab" data-vtab="audio" aria-selected="false" aria-controls="pane-audio">Audio</button>
        <button type="button" role="tab" data-vtab="captions" aria-selected="false" aria-controls="pane-captions">Captions</button>
        <button type="button" role="tab" data-vtab="overlay" aria-selected="false" aria-controls="pane-overlay">Overlay</button>
        <button type="button" role="tab" data-vtab="color" aria-selected="false" aria-controls="pane-color">Color</button>
      </div>

      <div class="vid-insp-body">
        <!-- Tab 1: Format -->
        <div class="vid-insp-pane" id="pane-format" role="tabpanel">
          <h4>Quick Presets <small id="estSizeFmt">Est. —</small></h4>
          <div class="presets vid-preset-grid" id="vPresetsPanel">
            <button type="button" data-vp="reels">Reels / Shorts 9:16</button>
            <button type="button" data-vp="yt">YouTube 16:9</button>
            <button type="button" data-vp="square">Square 1:1</button>
            <button type="button" data-vp="feed">Feed Portrait 4:5</button>
            <button type="button" data-vp="wa">WhatsApp 480p</button>
            <button type="button" data-vp="wav">Audio Only (WAV)</button>
          </div>

          <h4>Canvas &amp; Framing</h4>
          <div class="vid-grid-2">
            <label>Aspect Ratio<select id="aspect"><option value="orig">Original</option><option value="9:16">9:16 Reels / Shorts</option><option value="16:9">16:9 YouTube</option><option value="1:1">1:1 Square</option><option value="4:5">4:5 Instagram Feed</option></select></label>
            <label>Framing<select id="framing"><option value="blur">Fit + Blurred BG</option><option value="crop">Crop to Fill</option><option value="solid">Fit + Solid BG</option></select></label>
          </div>
          <div id="cropPanBox" hidden class="vid-grid-2">
            <div><div class="range-lbl"><span>Pan X</span><b id="panXV">0%</b></div><input id="panX" type="range" min="-50" max="50" value="0"></div>
            <div><div class="range-lbl"><span>Pan Y</span><b id="panYV">0%</b></div><input id="panY" type="range" min="-50" max="50" value="0"></div>
          </div>
          <div id="bgColBox" hidden>
            <label class="color-inline">Background Color <input type="color" id="bgCol" value="#091529"></label>
          </div>

          <h4>Quality &amp; Playback Speed</h4>
          <div class="vid-grid-3">
            <label>Resolution<select id="res"><option value="1080">1080p HD</option><option value="720" selected>720p</option><option value="480">480p</option><option value="360">360p</option></select></label>
            <label>FPS<select id="fps"><option value="30">30 fps</option><option value="24">24 fps</option><option value="15">15 fps</option></select></label>
            <label>Speed<select id="speed"><option value="0.25">0.25×</option><option value="0.5">0.5×</option><option value="0.75">0.75×</option><option value="1" selected>1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option><option value="2.5">2.5×</option></select></label>
          </div>
        </div>

        <!-- Tab 2: Audio -->
        <div class="vid-insp-pane" id="pane-audio" role="tabpanel" hidden>
          <h4>Export Audio Settings</h4>
          <label>Audio Mode<select id="audioMode"><option value="keep">Keep audio</option><option value="mute">Mute audio</option><option value="wav">Audio Only (WAV)</option></select></label>
          <div><div class="range-lbl"><span>Volume Gain</span><b id="volV">100%</b></div><input id="vol" type="range" min="0" max="200" value="100"></div>
          <div class="vid-grid-2">
            <div><div class="range-lbl"><span>Fade In</span><b id="fiV">0.0s</b></div><input id="fadeIn" type="range" min="0" max="3.0" step="0.1" value="0"></div>
            <div><div class="range-lbl"><span>Fade Out</span><b id="foV">0.0s</b></div><input id="fadeOut" type="range" min="0" max="3.0" step="0.1" value="0"></div>
          </div>
          <label class="color-inline" style="margin-top:2px"><input type="checkbox" id="normWav"> Peak-normalize WAV extraction</label>

          <div class="vid-wav-card">
            <div>
              <strong>Extract &amp; Download Audio (WAV)</strong>
              <p>Slices the exact kept samples respecting your trim range and cut-middle section into 16-bit PCM WAV.</p>
            </div>
            <button type="button" id="extractWavBtn2" class="primary">Extract &amp; Download Audio (WAV)</button>
            <div id="inlineWavSlot" class="vid-inline-wav"></div>
          </div>
        </div>

        <!-- Tab 3: Captions -->
        <div class="vid-insp-pane" id="pane-captions" role="tabpanel" hidden>
          <h4>Offline Auto-Captions <small id="capStats">0 cues · offline</small></h4>
          <div class="cap-toolbar">
            <button type="button" id="autoCapBtn" class="primary">Auto-Generate VAD</button>
            <button type="button" id="addCueBtn">+ Add Cue</button>
            <button type="button" id="dictateBtn">Dictate</button>
            <label class="btn" style="margin:0"><input type="file" id="importCap" accept=".srt,.vtt,text/vtt,text/plain" hidden> Import</label>
            <button type="button" id="dlSrtBtn">.SRT</button>
            <button type="button" id="dlVttBtn">.VTT</button>
            <button type="button" id="clrCapBtn">Clear</button>
          </div>
          <p class="cap-notice" id="capNotice">Click <strong>Auto-Generate VAD</strong> to detect speech segments from the waveform (silent clips get starter cues), or paste a script below.</p>

          <div class="cap-align-box">
            <label>Transcript Auto-Aligner
              <textarea id="transcriptBox" rows="2" placeholder="Paste script lines (one caption per line or sentence)…"></textarea>
            </label>
            <button type="button" id="alignScriptBtn" style="margin-top:6px;min-height:30px;padding:4px 10px;font-size:12px;width:100%">Auto-Align Script to Speech Segments</button>
          </div>

          <div id="cueList" class="cap-list"></div>

          <h4>Burn-In Subtitle Style</h4>
          <div class="checks" style="margin:0;gap:10px">
            <label class="color-inline"><input type="checkbox" id="capBurn" checked> Burn captions</label>
            <label class="color-inline"><input type="checkbox" id="capUpper"> UPPERCASE</label>
          </div>
          <div class="vid-grid-3">
            <label>Style<select id="capStyle"><option value="pill">Dark Pill</option><option value="yellow">Yellow Outline</option><option value="minimal">Minimal</option></select></label>
            <label>Position<select id="capPos"><option value="bottom">Bottom</option><option value="center">Center</option><option value="top">Top</option></select></label>
            <label>Size (px)<input id="capSize" type="number" min="18" max="72" value="34"></label>
          </div>
        </div>

        <!-- Tab 4: Overlay -->
        <div class="vid-insp-pane" id="pane-overlay" role="tabpanel" hidden>
          <h4>Text / Handle Watermark <small>Optional</small></h4>
          <label>Text / Handle overlay<input id="ovText" type="text" maxlength="60" placeholder="e.g. @shree_desk"></label>
          <div class="vid-grid-2">
            <label>Position<select id="ovPos"><option value="br">Bottom Right</option><option value="bl">Bottom Left</option><option value="bc">Bottom Center</option><option value="tr">Top Right</option><option value="tl">Top Left</option><option value="tc">Top Center</option><option value="c">Center</option></select></label>
            <label>Text Size (px)<input id="ovSize" type="number" min="14" max="96" value="28"></label>
          </div>
          <div class="checks" style="margin:2px 0;gap:12px">
            <label class="color-inline">Colour <input type="color" id="ovCol" value="#ffffff"></label>
            <label class="color-inline"><input type="checkbox" id="ovBg" checked> Dark pill backdrop</label>
          </div>

          <h4>Logo Stamp</h4>
          <div class="checks" style="margin:0;gap:8px">
            <label class="btn" style="margin:0;cursor:pointer;min-height:34px;padding:5px 11px;font-size:12.5px"><input type="file" id="logoFile" accept="image/png,image/webp,image/jpeg" hidden> + Upload Logo PNG/JPG</label>
            <button type="button" id="clrLogo" hidden style="min-height:34px;padding:5px 10px;font-size:12px">Remove Logo</button>
          </div>
          <div id="logoOpts" hidden class="vid-grid-2">
            <div><div class="range-lbl"><span>Logo Size</span><b id="lsV">14%</b></div><input id="logoSize" type="range" min="5" max="35" value="14"></div>
            <div><div class="range-lbl"><span>Opacity</span><b id="loV">85%</b></div><input id="logoOp" type="range" min="15" max="100" value="85"></div>
          </div>
        </div>

        <!-- Tab 5: Color -->
        <div class="vid-insp-pane" id="pane-color" role="tabpanel" hidden>
          <h4>Look Presets <small>Live</small></h4>
          <div class="presets vid-look-grid" id="lookPresets">
            <button type="button" class="picked" data-look="orig">Original</button>
            <button type="button" data-look="vivid">Vivid</button>
            <button type="button" data-look="warm">Warm</button>
            <button type="button" data-look="cool">Cool</button>
            <button type="button" data-look="noir">B&amp;W Noir</button>
            <button type="button" data-look="high">Contrast</button>
          </div>

          <h4>Tone &amp; Grading</h4>
          <div><div class="range-lbl"><span>Brightness</span><b id="brV">100%</b></div><input id="br" type="range" min="40" max="180" value="100"></div>
          <div><div class="range-lbl"><span>Contrast</span><b id="ctV">100%</b></div><input id="ct" type="range" min="40" max="180" value="100"></div>
          <div><div class="range-lbl"><span>Saturation</span><b id="saV">100%</b></div><input id="sa" type="range" min="0" max="200" value="100"></div>
          <div class="vid-grid-2">
            <div><div class="range-lbl"><span>Warmth</span><b id="wmV">0%</b></div><input id="wm" type="range" min="0" max="100" value="0"></div>
            <div><div class="range-lbl"><span>Vignette</span><b id="vgV">0%</b></div><input id="vg" type="range" min="0" max="80" value="0"></div>
          </div>

          <h4>Transform &amp; Video Fades</h4>
          <div class="checks" style="margin:0;gap:10px">
            <label class="color-inline"><input type="checkbox" id="bw"> B&amp;W</label>
            <label class="color-inline"><input type="checkbox" id="mir"> Mirror H</label>
          </div>
          <div class="vid-grid-2">
            <button type="button" id="vRotBtn" style="min-height:32px;font-size:12px">↻ Rotate 90° (<span id="vRotV">0°</span>)</button>
            <button type="button" id="lookReset" style="min-height:32px;font-size:12px">Reset Look</button>
          </div>
          <p class="cap-notice">Video Fade In/Out shares the Fade In &amp; Fade Out sliders inside the <strong>Audio</strong> tab.</p>
        </div>
      </div>
    </aside>
  </div>

  <!-- 3. Bottom Compact Timeline Dock -->
  <div class="vid-timeline-dock">
    <div class="vid-tl-head">
      <div class="vid-tl-title">
        <span>Timeline &amp; Waveform</span>
        <span class="vid-tl-chip" id="clipDur">0:00.0 kept</span>
      </div>
      <span class="vid-audio-lbl" id="audioTrackLbl">Decoding audio…</span>
    </div>
    <div class="vid-track-wrap" id="trkWrap" title="Click or drag waveform to seek">
      <canvas id="trkWave" aria-label="Interactive audio waveform timeline"></canvas>
    </div>
    <input id="seekBar" class="vid-seek-mini" type="range" min="0" max="100" step="0.05" value="0" aria-label="Seek video">
    <div class="vid-tl-controls">
      <div class="vid-tl-btns">
        <button type="button" id="setStart" title="Set trim start at playhead">Set In</button>
        <button type="button" id="setEnd" title="Set trim end at playhead">Set Out</button>
        <button type="button" id="setCutStart" title="Mark middle cut start at playhead">Cut In</button>
        <button type="button" id="setCutEnd" title="Mark middle cut end at playhead">Cut Out</button>
        <button type="button" id="cutMiddleBtn">Toggle Cut Middle</button>
        <button type="button" id="resetTrimBtn">Reset Trim</button>
      </div>
      <div class="vid-tl-inputs">
        <label>In <input id="from" type="number" min="0" step="0.1" value="0" aria-label="Trim start seconds">s</label>
        <label>Out <input id="to" type="number" min="0" step="0.1" value="0" aria-label="Trim end seconds">s</label>
        <label class="color-inline"><input type="checkbox" id="cutOn"> Cut middle</label>
        <span id="cutFields" class="vid-cut-fields-inline" hidden>
          <label>from <input id="cutA" type="number" min="0" step="0.1" value="0" aria-label="Cut start seconds"></label>
          <label>to <input id="cutB" type="number" min="0" step="0.1" value="0" aria-label="Cut end seconds"></label>
        </span>
      </div>
    </div>
  </div>

  <!-- 4. Output Drawer (compact banner below studio after export / WAV extraction) -->
  <div id="output" class="vid-output-drawer"></div>
</div>`)

  const v = $('pv'), cv = $('pvCanvas'), cg = cv.getContext('2d')
  const waveCv = $('trkWave'), wg = waveCv.getContext('2d')
  let file = null, busy = false, cancelFlag = false, ac = null, srcNode = null, gainNode = null, dest = null
  let vRot = 0, rafId = null, loopClip = false, logoImg = null, vidUrl = null, outUrl = null, wavUrl = null
  let decodedAudio = null, hasAudio = false, wavePeaks = [], cues = [], selectedCueIdx = -1, decodeSeq = 0
  let activeRec = null, durationResolved = false, userEditedTrim = false, previewMuted = false

  bindDrop($('dropVid'), $('vid'))

  // Inspector Tab Switching
  const setActiveTab = name => {
    workspace.querySelectorAll('.vid-insp-tabs button[data-vtab]').forEach(btn => {
      const on = btn.dataset.vtab === name
      btn.setAttribute('aria-selected', on ? 'true' : 'false')
    })
    workspace.querySelectorAll('.vid-insp-pane').forEach(pane => {
      pane.hidden = pane.id !== `pane-${name}`
    })
  }
  workspace.querySelectorAll('.vid-insp-tabs button[data-vtab]').forEach(btn => {
    btn.onclick = () => setActiveTab(btn.dataset.vtab)
  })

  const bitrates = { 1080: 65e5, 720: 32e5, 480: 14e5, 360: 75e4 }
  const getDuration = () => {
    if (Number.isFinite(v.duration) && v.duration > 0) return v.duration
    if (decodedAudio && Number.isFinite(decodedAudio.duration) && decodedAudio.duration > 0) return decodedAudio.duration
    return 0
  }

  const calcDim = () => {
    const vw = v.videoWidth || 1280, vh = v.videoHeight || 720
    const swap = vRot === 90 || vRot === 270
    const srcW = swap ? vh : vw, srcH = swap ? vw : vh
    const asp = $('aspect').value
    const targetRatio = asp === 'orig' ? srcW / srcH : ({ '9:16': 9 / 16, '16:9': 16 / 9, '1:1': 1, '4:5': 4 / 5 }[asp])
    const cap = +$('res').value
    let cw, ch
    if (targetRatio >= 1) {
      ch = Math.min(cap, Math.max(240, srcH)); cw = Math.round(ch * targetRatio)
    } else {
      cw = Math.min(cap, Math.max(240, srcW)); ch = Math.round(cw / targetRatio)
    }
    return { cw: Math.max(2, Math.round(cw / 2) * 2), ch: Math.max(2, Math.round(ch / 2) * 2), vw, vh }
  }

  const getCut = () => {
    if (!$('cutOn').checked) return null
    const a = +$('from').value || 0, b = +$('to').value || getDuration()
    const ca = +$('cutA').value || 0, cb = +$('cutB').value || 0
    if (cb > ca && ca >= a && cb <= b) return [ca, cb]
    return null
  }

  const getKeptIntervals = (a, b, cut) => {
    if (!cut) return [[a, b]]
    const out = []
    if (cut[0] > a) out.push([a, cut[0]])
    if (b > cut[1]) out.push([cut[1], b])
    return out
  }

  const buildWavePeaks = buf => {
    if (!buf || !buf.length) return []
    const bars = 200
    const chData = buf.getChannelData(0)
    const step = Math.max(1, Math.floor(chData.length / bars))
    const peaks = new Array(bars).fill(0)
    let maxP = 0.001
    for (let i = 0; i < bars; i++) {
      const s = i * step, e = Math.min(chData.length, s + step)
      let pk = 0
      for (let j = s; j < e; j += Math.max(1, Math.floor(step / 24))) {
        const val = Math.abs(chData[j])
        if (val > pk) pk = val
      }
      peaks[i] = pk
      if (pk > maxP) maxP = pk
    }
    return peaks.map(p => p / maxP)
  }

  const drawWaveform = () => {
    const rect = waveCv.getBoundingClientRect()
    const w = Math.max(280, Math.round(rect.width || 600))
    const h = Math.max(54, Math.round(rect.height || 64))
    if (waveCv.width !== w || waveCv.height !== h) { waveCv.width = w; waveCv.height = h }
    wg.clearRect(0, 0, w, h)
    wg.fillStyle = '#eef4fc'
    wg.fillRect(0, 0, w, h)

    const dur = getDuration()
    const a = Math.max(0, +$('from').value || 0)
    const b = Math.min(dur, +$('to').value || dur)
    const cut = getCut()

    if (dur > 0) {
      const ax = (a / dur) * w, bx = (b / dur) * w
      wg.fillStyle = '#ffffff'
      wg.fillRect(ax, 0, Math.max(0, bx - ax), h)
      wg.fillStyle = 'rgba(12, 32, 66, 0.14)'
      if (ax > 0) wg.fillRect(0, 0, ax, h)
      if (bx < w) wg.fillRect(bx, 0, w - bx, h)
    }

    const midY = h / 2
    if (wavePeaks.length) {
      const bw = w / wavePeaks.length
      for (let i = 0; i < wavePeaks.length; i++) {
        const t = dur > 0 ? ((i + 0.5) / wavePeaks.length) * dur : 0
        const inRange = dur <= 0 || (t >= a && t <= b && !(cut && t >= cut[0] && t <= cut[1]))
        wg.fillStyle = inRange ? '#076baf' : '#9eb3ce'
        const bh = Math.max(3, wavePeaks[i] * (h - 18))
        wg.fillRect(i * bw + 0.5, midY - bh / 2, Math.max(1.5, bw - 1.5), bh)
      }
    } else {
      wg.strokeStyle = '#b9c9df'
      wg.lineWidth = 2
      wg.beginPath()
      wg.moveTo(0, midY)
      wg.lineTo(w, midY)
      wg.stroke()
    }

    if (dur > 0 && cut) {
      const cx1 = (cut[0] / dur) * w, cx2 = (cut[1] / dur) * w
      wg.fillStyle = 'rgba(220, 38, 38, 0.25)'
      wg.fillRect(cx1, 0, Math.max(2, cx2 - cx1), h)
      wg.strokeStyle = '#dc2626'
      wg.lineWidth = 1.5
      wg.strokeRect(cx1, 1, Math.max(2, cx2 - cx1), h - 2)
    }

    // Subtle caption cue ticks along bottom edge
    if (dur > 0 && cues.length) {
      for (let i = 0; i < cues.length; i++) {
        const c = cues[i]
        const x1 = Math.max(0, (c.start / dur) * w), x2 = Math.min(w, (c.end / dur) * w)
        wg.fillStyle = i === selectedCueIdx ? '#f97316' : '#008c6e'
        wg.fillRect(x1, h - 6, Math.max(2, x2 - x1), 4)
      }
    }

    if (dur > 0) {
      const ax = (a / dur) * w, bx = (b / dur) * w
      wg.fillStyle = '#076baf'
      wg.fillRect(Math.max(0, ax - 1), 0, 3, h)
      wg.fillRect(Math.min(w - 3, bx - 1), 0, 3, h)

      const px = Math.max(0, Math.min(w - 3, ((v.currentTime || 0) / dur) * w))
      wg.fillStyle = '#ff6a00'
      wg.fillRect(px, 0, 3, h)
    }
  }

  const updateMeta = () => {
    const dur = getDuration()
    const a = Math.max(0, +$('from').value || 0)
    const b = Math.min(dur, +$('to').value || dur)
    const cut = getCut(), cutLen = cut ? (cut[1] - cut[0]) : 0
    const sp = +$('speed').value || 1
    const sel = Math.max(0, b - a - cutLen), outDur = sel / sp
    $('clipDur').textContent = `${fmtTime(sel)} kept${cutLen ? ' (cut ' + fmtTime(cutLen) + ')' : ''} · ${fmtTime(outDur)} at ${sp}×`
    $('curTimeLbl').textContent = fmtTime(v.currentTime || 0)
    $('totTimeLbl').textContent = fmtTime(dur)
    const aspVal = $('aspect').value
    const aspLbl = aspVal === 'orig' ? 'Orig' : aspVal
    $('aspectBadge').textContent = $('audioMode').value === 'wav' ? 'Audio WAV' : `${aspLbl} · ${$('res').value}p`
    const br = bitrates[$('res').value] || 32e5, aud = $('audioMode').value === 'mute' ? 0 : 128e3
    const estTxt = $('audioMode').value === 'wav'
      ? `Est. ~${((sel * 48000 * 4) / 1048576).toFixed(1)} MB WAV`
      : `Est. ~${((outDur * (br + aud) / 8) / 1048576).toFixed(1)} MB`
    $('estSize').textContent = estTxt
    $('estSizeFmt').textContent = estTxt
    drawWaveform()
  }

  const wrapCaptionLines = (text, maxW, ctx) => {
    const words = text.trim().split(/\s+/).filter(Boolean)
    if (!words.length) return []
    const lines = []
    let line = words[0]
    for (let i = 1; i < words.length; i++) {
      const test = line + ' ' + words[i]
      if (ctx.measureText(test).width <= maxW) line = test
      else { lines.push(line); line = words[i] }
    }
    lines.push(line)
    return lines.slice(0, 3)
  }

  const drawCaptions = (cw, ch) => {
    if (!$('capBurn').checked || !cues.length) return
    const t = v.currentTime || 0
    const active = cues.find(c => t >= c.start && t <= c.end)
    if (!active || !active.text.trim()) return
    let txt = active.text.trim()
    if ($('capUpper').checked) txt = txt.toUpperCase()

    const fs = Math.max(14, Math.round((+$('capSize').value || 34) * (Math.min(cw, ch) / 720)))
    const style = $('capStyle').value
    const pos = $('capPos').value
    const maxW = cw * 0.86
    cg.save()
    cg.font = `800 ${fs}px Manrope, Inter, Arial, sans-serif`
    cg.textAlign = 'center'
    cg.textBaseline = 'middle'
    const lines = wrapCaptionLines(txt, maxW, cg)
    if (!lines.length) { cg.restore(); return }
    const lineH = Math.round(fs * 1.28)
    const blockH = lines.length * lineH
    const marginY = Math.round(ch * 0.08)
    const startY = pos === 'top' ? marginY + lineH / 2
      : pos === 'center' ? (ch - blockH) / 2 + lineH / 2
      : ch - marginY - blockH + lineH / 2

    lines.forEach((line, idx) => {
      const ly = startY + idx * lineH
      const lw = cg.measureText(line).width
      if (style === 'pill') {
        const px = Math.round(fs * 0.55), py = Math.round(fs * 0.25)
        const bx = (cw - lw) / 2 - px, by = ly - fs * 0.55 - py / 2
        const bw = lw + px * 2, bh = fs * 1.1 + py
        cg.fillStyle = 'rgba(9, 21, 41, 0.82)'
        cg.beginPath()
        if (cg.roundRect) cg.roundRect(bx, by, bw, bh, Math.round(bh * 0.35))
        else cg.rect(bx, by, bw, bh)
        cg.fill()
        cg.fillStyle = '#ffffff'
        cg.fillText(line, cw / 2, ly)
      } else if (style === 'yellow') {
        cg.lineWidth = Math.max(3, Math.round(fs * 0.16))
        cg.strokeStyle = '#091529'
        cg.lineJoin = 'round'
        cg.strokeText(line, cw / 2, ly)
        cg.fillStyle = '#fde047'
        cg.fillText(line, cw / 2, ly)
      } else {
        cg.shadowColor = 'rgba(0, 0, 0, 0.9)'
        cg.shadowBlur = Math.max(6, Math.round(fs * 0.25))
        cg.shadowOffsetY = 2
        cg.fillStyle = '#ffffff'
        cg.fillText(line, cw / 2, ly)
      }
    })
    cg.restore()
  }

  const drawOverlay = (cw, ch) => {
    const pad = Math.round(Math.min(cw, ch) * 0.04)
    const pos = $('ovPos').value
    if (logoImg) {
      const lw = Math.round(cw * (+$('logoSize').value / 100))
      const lh = Math.round(lw * (logoImg.naturalHeight / Math.max(1, logoImg.naturalWidth)))
      const lx = pos.includes('l') ? pad : pos.includes('r') ? cw - lw - pad : (cw - lw) / 2
      const ly = pos.includes('t') ? pad : pos.includes('b') ? ch - lh - pad : (ch - lh) / 2
      cg.save(); cg.globalAlpha = +$('logoOp').value / 100; cg.drawImage(logoImg, lx, ly, lw, lh); cg.restore()
    }
    const txt = $('ovText').value.trim()
    if (txt) {
      const fs = Math.max(12, Math.round((+$('ovSize').value || 28) * (Math.min(cw, ch) / 720)))
      cg.save(); cg.font = `800 ${fs}px Manrope, Inter, Arial, sans-serif`; cg.textBaseline = 'middle'
      const tw = cg.measureText(txt).width, px = Math.round(fs * 0.55), py = Math.round(fs * 0.35)
      const bw = tw + px * 2, bh = fs + py * 2
      const x = pos.includes('l') ? pad : pos.includes('r') ? cw - bw - pad : (cw - bw) / 2
      const y = pos.includes('t') ? pad : pos.includes('b') ? ch - bh - pad - (logoImg ? Math.round(cw * (+$('logoSize').value / 100) * 0.8) + 8 : 0) : (ch - bh) / 2
      if ($('ovBg').checked) {
        cg.fillStyle = 'rgba(9, 21, 41, 0.72)'
        cg.beginPath()
        if (cg.roundRect) cg.roundRect(x, y, bw, bh, Math.round(bh / 2))
        else cg.rect(x, y, bw, bh)
        cg.fill()
      }
      cg.fillStyle = $('ovCol').value || '#ffffff'; cg.textAlign = 'center'; cg.fillText(txt, x + bw / 2, y + bh / 2)
      cg.restore()
    }
  }

  const paintFrame = () => {
    if (!v.videoWidth) return
    const { cw, ch, vw, vh } = calcDim()
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch }
    const sep = +$('wm').value || 0
    const filter = `brightness(${$('br').value}%) contrast(${$('ct').value}%) saturate(${$('bw').checked ? 0 : $('sa').value}%) sepia(${sep}%)`
    const swap = vRot === 90 || vRot === 270, sw = swap ? vh : vw, sh = swap ? vw : vh, mode = $('framing').value
    cg.save()
    cg.fillStyle = mode === 'solid' ? ($('bgCol').value || '#091529') : '#091529'
    cg.fillRect(0, 0, cw, ch)
    if (mode === 'blur') {
      const kb = Math.max(cw / sw, ch / sh), bw = vw * kb, bh = vh * kb
      cg.save(); cg.filter = filter + ' blur(20px) brightness(0.65)'
      cg.translate(cw / 2, ch / 2); if ($('mir').checked) cg.scale(-1, 1); if (vRot) cg.rotate(vRot * Math.PI / 180)
      cg.drawImage(v, -bw / 2, -bh / 2, bw, bh); cg.restore()
    }
    cg.save()
    const k = (mode === 'crop' ? Math.max : Math.min)(cw / sw, ch / sh), dw = vw * k, dh = vh * k
    const panX = mode === 'crop' ? ((+$('panX').value || 0) / 100) * Math.max(0, dw - cw) : 0
    const panY = mode === 'crop' ? ((+$('panY').value || 0) / 100) * Math.max(0, dh - ch) : 0
    cg.filter = filter
    cg.translate(cw / 2 - panX, ch / 2 - panY)
    if ($('mir').checked) cg.scale(-1, 1)
    if (vRot) cg.rotate(vRot * Math.PI / 180)
    cg.drawImage(v, -dw / 2, -dh / 2, dw, dh)
    cg.restore()

    const vig = +$('vg').value || 0
    if (vig > 0) {
      const rad = Math.hypot(cw, ch) * 0.55
      const grad = cg.createRadialGradient(cw / 2, ch / 2, rad * 0.35, cw / 2, ch / 2, rad)
      grad.addColorStop(0, 'rgba(0,0,0,0)')
      grad.addColorStop(1, `rgba(0,0,0,${(vig / 100).toFixed(2)})`)
      cg.fillStyle = grad
      cg.fillRect(0, 0, cw, ch)
    }

    drawOverlay(cw, ch)
    drawCaptions(cw, ch)

    const a = +$('from').value || 0, b = +$('to').value || getDuration()
    const fi = +$('fadeIn').value || 0, fo = +$('fadeOut').value || 0, t = v.currentTime || 0
    let dark = 0
    if (fi > 0 && t >= a && t < a + fi) dark = Math.max(dark, 1 - (t - a) / fi)
    if (fo > 0 && t <= b && t > b - fo) dark = Math.max(dark, 1 - (b - t) / fo)
    if (dark > 0.01) { cg.fillStyle = `rgba(0,0,0,${Math.min(1, dark)})`; cg.fillRect(0, 0, cw, ch) }
    cg.restore()
  }

  const previewGainAt = t => {
    const base = (previewMuted || $('audioMode').value === 'mute') ? 0 : (+$('vol').value || 100) / 100
    const a = +$('from').value || 0, b = +$('to').value || getDuration()
    const fi = +$('fadeIn').value || 0, fo = +$('fadeOut').value || 0
    let mul = 1
    if (fi > 0 && t >= a && t < a + fi) mul = Math.min(mul, Math.max(0, (t - a) / fi))
    if (fo > 0 && t <= b && t > b - fo) mul = Math.min(mul, Math.max(0, (b - t) / fo))
    return Math.max(0, base * mul)
  }

  const syncPreviewAudio = () => {
    if (gainNode && ac) gainNode.gain.setValueAtTime(previewGainAt(v.currentTime), ac.currentTime)
    else v.muted = previewMuted || $('audioMode').value === 'mute'
  }

  const tickPreview = () => {
    if (v.paused || v.ended) { $('playBtn').textContent = '▶ Play'; return }
    const cut = getCut()
    if (cut && v.currentTime >= cut[0] && v.currentTime < cut[1]) v.currentTime = cut[1]
    $('seekBar').value = v.currentTime
    if (loopClip && v.currentTime >= +$('to').value) v.currentTime = +$('from').value
    syncPreviewAudio()
    paintFrame(); updateMeta()
    rafId = requestAnimationFrame(tickPreview)
  }

  // Cue Editor & Captions Logic
  const renderCueList = () => {
    const box = $('cueList')
    box.replaceChildren()
    $('capStats').textContent = `${cues.length} ${cues.length === 1 ? 'cue' : 'cues'} · offline`
    if (!cues.length) {
      box.append(el('div', 'No cues yet. Click Auto-Generate VAD, + Add Cue, or Import .SRT/.VTT.', 'cap-empty'))
      drawWaveform()
      return
    }
    cues.forEach((c, idx) => {
      const row = el('div', '', 'cap-row' + (idx === selectedCueIdx ? ' active' : ''))
      const seekB = button('▶', () => {
        selectedCueIdx = idx
        if (file) { v.currentTime = c.start; $('seekBar').value = c.start }
        renderCueList(); paintFrame(); updateMeta()
      })
      seekB.className = 'cap-seek'
      seekB.title = 'Seek & select cue'

      const sIn = el('input'); sIn.type = 'number'; sIn.className = 'cap-s'; sIn.step = '0.1'; sIn.min = '0'; sIn.value = c.start.toFixed(1); sIn.ariaLabel = 'Cue start seconds'
      const eIn = el('input'); eIn.type = 'number'; eIn.className = 'cap-e'; eIn.step = '0.1'; eIn.min = '0'; eIn.value = c.end.toFixed(1); eIn.ariaLabel = 'Cue end seconds'
      const tIn = el('input'); tIn.type = 'text'; tIn.className = 'cap-text'; tIn.value = c.text; tIn.placeholder = 'Caption text…'; tIn.ariaLabel = 'Caption text'
      const delB = button('×', () => { cues.splice(idx, 1); if (selectedCueIdx === idx) selectedCueIdx = -1; renderCueList(); paintFrame() })
      delB.className = 'cap-del'
      delB.title = 'Delete cue'

      sIn.onchange = () => { c.start = Math.max(0, +sIn.value || 0); if (c.end <= c.start) { c.end = +(c.start + 1).toFixed(1); eIn.value = c.end }; paintFrame(); drawWaveform() }
      eIn.onchange = () => { c.end = Math.max(c.start + 0.2, +eIn.value || c.start + 1); paintFrame(); drawWaveform() }
      tIn.onfocus = () => { selectedCueIdx = idx; box.querySelectorAll('.cap-row').forEach((r, ri) => r.classList.toggle('active', ri === idx)) }
      tIn.oninput = () => { c.text = tIn.value; paintFrame() }

      row.append(seekB, sIn, eIn, delB, tIn)
      box.append(row)
    })
    drawWaveform()
  }

  const detectSpeechSegments = () => {
    const dur = getDuration()
    const a = Math.max(0, +$('from').value || 0)
    const b = Math.min(dur, +$('to').value || dur)
    const cut = getCut()
    const intervals = getKeptIntervals(a, b, cut)
    if (!decodedAudio || !hasAudio) return { segments: [], silent: true }

    const sr = decodedAudio.sampleRate
    const ch = decodedAudio.getChannelData(0)
    const winSec = 0.05
    const winSamples = Math.max(1, Math.floor(sr * winSec))
    const segments = []

    for (const [ivStart, ivEnd] of intervals) {
      const sFrame = Math.floor(ivStart / winSec)
      const eFrame = Math.floor(ivEnd / winSec)
      const rmsArr = []
      for (let f = sFrame; f < eFrame; f++) {
        const idx0 = Math.max(0, f * winSamples)
        const idx1 = Math.min(ch.length, idx0 + winSamples)
        if (idx1 <= idx0) { rmsArr.push(0); continue }
        let sum = 0
        for (let j = idx0; j < idx1; j++) sum += ch[j] * ch[j]
        rmsArr.push(Math.sqrt(sum / (idx1 - idx0)))
      }
      if (!rmsArr.length) continue
      const sorted = [...rmsArr].sort((x, y) => x - y)
      const p20 = sorted[Math.floor(sorted.length * 0.2)] || 0
      const p85 = sorted[Math.floor(sorted.length * 0.85)] || 0
      const threshold = Math.max(0.012, p20 * 2.2, p85 * 0.22)
      if (p85 < 0.006) continue

      let inSpeech = false, segStartF = 0, silenceCount = 0
      const maxGapFrames = 7
      const maxSegFrames = 70

      for (let i = 0; i < rmsArr.length; i++) {
        const voiced = rmsArr[i] >= threshold
        if (voiced) {
          if (!inSpeech) { inSpeech = true; segStartF = i }
          silenceCount = 0
          if (i - segStartF >= maxSegFrames) {
            const st = +(ivStart + segStartF * winSec).toFixed(1)
            const en = +(ivStart + (i + 1) * winSec).toFixed(1)
            if (en - st >= 0.3) segments.push([st, Math.min(ivEnd, en)])
            segStartF = i + 1
          }
        } else if (inSpeech) {
          silenceCount++
          if (silenceCount >= maxGapFrames) {
            const endF = i - silenceCount + 1
            const st = +(ivStart + segStartF * winSec).toFixed(1)
            const en = +(ivStart + Math.max(segStartF + 2, endF) * winSec).toFixed(1)
            if (en - st >= 0.25) segments.push([st, Math.min(ivEnd, en)])
            inSpeech = false
            silenceCount = 0
          }
        }
      }
      if (inSpeech) {
        const st = +(ivStart + segStartF * winSec).toFixed(1)
        const en = +(Math.min(ivEnd, ivStart + rmsArr.length * winSec)).toFixed(1)
        if (en - st >= 0.25) segments.push([st, en])
      }
    }
    return { segments, silent: segments.length === 0 }
  }

  const buildFallbackSlots = (countTarget = 0) => {
    const dur = getDuration()
    const a = Math.max(0, +$('from').value || 0)
    const b = Math.min(dur, +$('to').value || dur)
    const intervals = getKeptIntervals(a, b, getCut())
    const totalKept = intervals.reduce((acc, [s, e]) => acc + Math.max(0, e - s), 0)
    if (totalKept <= 0.1) return []
    const count = countTarget > 0 ? countTarget : Math.max(1, Math.min(40, Math.round(totalKept / 2.6)))
    const chunk = totalKept / count
    const slots = []
    let ivIdx = 0, cursor = intervals[0][0]
    for (let i = 0; i < count; i++) {
      let rem = chunk
      const st = cursor
      let en = st
      while (rem > 0.001 && ivIdx < intervals.length) {
        const ivEnd = intervals[ivIdx][1]
        const avail = ivEnd - cursor
        if (avail >= rem - 0.001) {
          en = cursor + rem
          cursor = en
          rem = 0
        } else {
          rem -= avail
          ivIdx++
          if (ivIdx < intervals.length) cursor = intervals[ivIdx][0]
          en = ivEnd
        }
      }
      if (en > st + 0.1) slots.push([+st.toFixed(1), +en.toFixed(1)])
    }
    return slots
  }

  $('autoCapBtn').onclick = guard(() => {
    if (!file || getDuration() <= 0) throw Error('Load a video first.')
    const res = detectSpeechSegments()
    const slots = res.segments.length ? res.segments : buildFallbackSlots()
    if (!slots.length) throw Error('Selected range is too short to generate captions.')
    cues = slots.map(([s, e], i) => ({ start: s, end: e, text: `Caption ${i + 1}` }))
    selectedCueIdx = cues.length ? 0 : -1
    renderCueList()
    paintFrame()
    if (res.silent) {
      $('capNotice').textContent = `Silent or low-volume audio detected — generated ${cues.length} evenly spaced starter caption slots. Edit text inline or paste a script below to auto-align.`
      statusText(`Generated ${cues.length} starter caption slots (silent fallback).`)
    } else {
      $('capNotice').textContent = `Detected ${cues.length} speech segments from audio waveform. Edit text inline, paste a script to auto-align, or export .SRT/.VTT.`
      statusText(`Auto-generated ${cues.length} speech-synced caption cues.`)
    }
  })

  $('alignScriptBtn').onclick = guard(() => {
    const dur = getDuration()
    if (!file || dur <= 0) throw Error('Load a video first.')
    const raw = $('transcriptBox').value.trim()
    if (!raw) throw Error('Paste your script or transcript lines first.')
    let lines = raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean)
    if (lines.length === 1 && lines[0].length > 55) {
      lines = lines[0].split(/(?<=[.!?।])\s+/).map(s => s.trim()).filter(Boolean)
    }
    if (!lines.length) throw Error('Enter at least one caption line.')
    const vad = detectSpeechSegments()
    let slots
    if (vad.segments.length >= lines.length) {
      slots = []
      for (let i = 0; i < lines.length; i++) {
        const i0 = Math.floor((i * vad.segments.length) / lines.length)
        const i1 = Math.max(i0, Math.floor(((i + 1) * vad.segments.length) / lines.length) - 1)
        slots.push([vad.segments[i0][0], vad.segments[i1][1]])
      }
    } else if (vad.segments.length > 0) {
      const weights = lines.map(l => Math.max(3, l.length))
      const totalW = weights.reduce((a, b) => a + b, 0)
      const speechDur = vad.segments.reduce((a, [s, e]) => a + (e - s), 0)
      slots = []
      let segIdx = 0, cur = vad.segments[0][0]
      for (let i = 0; i < lines.length; i++) {
        let rem = speechDur * (weights[i] / totalW)
        const st = cur
        let en = st
        while (rem > 0.001 && segIdx < vad.segments.length) {
          const segEnd = vad.segments[segIdx][1]
          const avail = segEnd - cur
          if (avail >= rem - 0.001) { en = cur + rem; cur = en; rem = 0 }
          else { rem -= avail; segIdx++; if (segIdx < vad.segments.length) cur = vad.segments[segIdx][0]; en = segEnd }
        }
        slots.push([+st.toFixed(1), +Math.max(st + 0.3, en).toFixed(1)])
      }
    } else {
      slots = buildFallbackSlots(lines.length)
    }
    cues = lines.map((text, i) => ({
      start: slots[i]?.[0] ?? 0,
      end: slots[i]?.[1] ?? Math.min(dur, (slots[i]?.[0] ?? 0) + 2),
      text
    }))
    selectedCueIdx = 0
    renderCueList()
    paintFrame()
    $('capNotice').textContent = `Aligned ${cues.length} transcript lines across ${vad.segments.length ? 'detected speech segments' : 'clip duration'}.`
    statusText(`Aligned ${cues.length} caption cues from transcript.`)
  })

  $('addCueBtn').onclick = () => {
    const dur = getDuration()
    if (!file || dur <= 0) { statusText('Load a video first.', true); return }
    const t = +(v.currentTime || 0).toFixed(1)
    const end = +Math.min(dur, t + 2.5).toFixed(1)
    cues.push({ start: t, end: Math.max(t + 0.4, end), text: 'New caption' })
    cues.sort((x, y) => x.start - y.start)
    selectedCueIdx = cues.findIndex(c => c.start === t)
    renderCueList(); paintFrame()
  }

  $('dictateBtn').onclick = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) {
      $('capNotice').textContent = 'Live browser dictation is unavailable in this browser. Use Auto-Generate VAD, Transcript Auto-Aligner, or Import .SRT/.VTT.'
      return
    }
    try {
      const rec = new SR()
      rec.lang = 'en-IN'
      rec.interimResults = false
      rec.maxAlternatives = 1
      $('dictateBtn').textContent = 'Listening…'
      rec.onresult = ev => {
        const spoken = ev.results?.[0]?.[0]?.transcript?.trim()
        if (spoken) {
          if (selectedCueIdx >= 0 && cues[selectedCueIdx]) cues[selectedCueIdx].text = spoken
          else {
            const st = +(v.currentTime || 0).toFixed(1)
            const dur = getDuration() || st + 2.5
            cues.push({ start: st, end: +Math.min(dur, st + 2.5).toFixed(1), text: spoken })
            cues.sort((a, b) => a.start - b.start)
          }
          renderCueList(); paintFrame()
        }
      }
      rec.onerror = ev => {
        $('dictateBtn').textContent = 'Dictate'
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          $('capNotice').textContent = 'Microphone access is blocked by site privacy policy (Permissions-Policy: microphone=()). Use offline Auto-Generate VAD or Transcript Auto-Aligner instead.'
        } else {
          $('capNotice').textContent = `Dictation stopped (${ev.error || 'unavailable'}). Use offline Auto-Generate VAD or Transcript Auto-Aligner.`
        }
      }
      rec.onend = () => { $('dictateBtn').textContent = 'Dictate' }
      rec.start()
    } catch {
      $('dictateBtn').textContent = 'Dictate'
      $('capNotice').textContent = 'Microphone dictation is blocked by privacy policy. Use offline Auto-Generate VAD or Transcript Auto-Aligner.'
    }
  }

  $('importCap').onchange = guard(async e => {
    const f = e.target.files[0]; if (!f) return
    const txt = await f.text()
    e.target.value = ''
    const blocks = txt.replace(/\r\n/g, '\n').split(/\n\s*\n/)
    const parsed = []
    for (const blk of blocks) {
      const lines = blk.split('\n').map(l => l.trim()).filter(Boolean)
      if (!lines.length || /^WEBVTT/i.test(lines[0]) || /^NOTE/i.test(lines[0]) || /^STYLE/i.test(lines[0])) continue
      const arrowIdx = lines.findIndex(l => l.includes('-->'))
      if (arrowIdx < 0) continue
      const [rawS, rawE] = lines[arrowIdx].split('-->').map(p => p.trim().split(/\s+/)[0])
      const s = parseTimestamp(rawS), en = parseTimestamp(rawE)
      if (!Number.isFinite(s) || !Number.isFinite(en) || en <= s) continue
      const body = lines.slice(arrowIdx + 1).join(' ').replace(/<[^>]*>/g, '').trim()
      if (body) parsed.push({ start: +s.toFixed(1), end: +en.toFixed(1), text: body })
    }
    if (!parsed.length) throw Error('No valid SRT/VTT caption cues found in that file.')
    cues = parsed.sort((a, b) => a.start - b.start)
    selectedCueIdx = 0
    renderCueList(); paintFrame()
    statusText(`Imported ${cues.length} caption cues.`)
  })

  $('dlSrtBtn').onclick = guard(() => {
    if (!cues.length) throw Error('Generate or add captions first.')
    const out = cues.map((c, i) => `${i + 1}\n${fmtSrtTime(c.start, ',')} --> ${fmtSrtTime(c.end, ',')}\n${c.text.trim()}`).join('\n\n') + '\n'
    download(out, 'captions.srt', 'text/plain;charset=utf-8')
    statusText('Downloaded captions.srt.')
  })

  $('dlVttBtn').onclick = guard(() => {
    if (!cues.length) throw Error('Generate or add captions first.')
    const out = 'WEBVTT\n\n' + cues.map((c, i) => `${i + 1}\n${fmtSrtTime(c.start, '.')} --> ${fmtSrtTime(c.end, '.')}\n${c.text.trim()}`).join('\n\n') + '\n'
    download(out, 'captions.vtt', 'text/vtt;charset=utf-8')
    statusText('Downloaded captions.vtt.')
  })

  $('clrCapBtn').onclick = () => { cues = []; selectedCueIdx = -1; renderCueList(); paintFrame() }

  // Presets (synced between top studio bar & Format inspector tab)
  const applyPreset = (k, labelTxt) => {
    workspace.querySelectorAll('#vPresets button, #vPresetsPanel button').forEach(x => {
      x.classList.toggle('picked', x.dataset.vp === k)
    })
    if (k === 'reels') { $('aspect').value = '9:16'; $('framing').value = 'blur'; $('res').value = '1080'; $('fps').value = '30'; $('audioMode').value = 'keep' }
    if (k === 'yt') { $('aspect').value = '16:9'; $('framing').value = 'crop'; $('res').value = '1080'; $('fps').value = '30'; $('audioMode').value = 'keep' }
    if (k === 'square') { $('aspect').value = '1:1'; $('framing').value = 'blur'; $('res').value = '720'; $('fps').value = '30'; $('audioMode').value = 'keep' }
    if (k === 'feed') { $('aspect').value = '4:5'; $('framing').value = 'blur'; $('res').value = '1080'; $('fps').value = '30'; $('audioMode').value = 'keep' }
    if (k === 'wa') { $('aspect').value = 'orig'; $('res').value = '480'; $('fps').value = '24'; $('audioMode').value = 'keep' }
    if (k === 'wav') { $('audioMode').value = 'wav'; setActiveTab('audio') }
    syncFramingUI(); syncPreviewAudio(); paintFrame(); updateMeta()
    statusText(`Preset applied: ${labelTxt || k}`)
  }
  for (const b of workspace.querySelectorAll('#vPresets button, #vPresetsPanel button')) {
    b.onclick = () => applyPreset(b.dataset.vp, b.textContent)
  }

  // Color looks
  const LOOKS = {
    orig: { br: 100, ct: 100, sa: 100, wm: 0, vg: 0, bw: false },
    vivid: { br: 104, ct: 114, sa: 132, wm: 0, vg: 10, bw: false },
    warm: { br: 102, ct: 110, sa: 112, wm: 28, vg: 22, bw: false },
    cool: { br: 103, ct: 108, sa: 92, wm: 0, vg: 12, bw: false },
    noir: { br: 98, ct: 132, sa: 0, wm: 0, vg: 34, bw: true },
    high: { br: 100, ct: 140, sa: 118, wm: 0, vg: 16, bw: false }
  }
  for (const b of workspace.querySelectorAll('#lookPresets button')) b.onclick = () => {
    workspace.querySelectorAll('#lookPresets button').forEach(x => x.classList.remove('picked')); b.classList.add('picked')
    const p = LOOKS[b.dataset.look] || LOOKS.orig
    $('br').value = p.br; $('ct').value = p.ct; $('sa').value = p.sa; $('wm').value = p.wm; $('vg').value = p.vg; $('bw').checked = p.bw
    $('brV').textContent = p.br + '%'; $('ctV').textContent = p.ct + '%'; $('saV').textContent = p.sa + '%'
    $('wmV').textContent = p.wm + '%'; $('vgV').textContent = p.vg + '%'
    paintFrame()
  }

  const syncFramingUI = () => {
    const f = $('framing').value
    $('cropPanBox').hidden = f !== 'crop'
    $('bgColBox').hidden = f !== 'solid'
  }

  ;['br', 'ct', 'sa', 'wm', 'vg', 'panX', 'panY'].forEach(id => $(id).oninput = () => {
    const map = { br: 'brV', ct: 'ctV', sa: 'saV', wm: 'wmV', vg: 'vgV', panX: 'panXV', panY: 'panYV' }
    $(map[id]).textContent = $(id).value + '%'
    paintFrame()
  })
  $('vol').oninput = () => {
    $('volV').textContent = $('vol').value + '%'
    syncPreviewAudio()
  }
  ;['fadeIn', 'fadeOut'].forEach(id => $(id).oninput = () => { $(id === 'fadeIn' ? 'fiV' : 'foV').textContent = (+$(id).value).toFixed(1) + 's'; paintFrame() })
  ;['logoSize', 'logoOp'].forEach(id => $(id).oninput = () => { $(id === 'logoSize' ? 'lsV' : 'loV').textContent = $(id).value + '%'; paintFrame() })
  ;['aspect', 'framing', 'res', 'bw', 'mir', 'ovPos', 'ovBg', 'ovCol', 'ovSize', 'cutOn', 'capBurn', 'capUpper', 'capStyle', 'capPos', 'bgCol'].forEach(id => $(id).onchange = () => {
    $('cutFields').hidden = !$('cutOn').checked
    syncFramingUI()
    paintFrame(); updateMeta()
  })
  ;['ovText', 'from', 'to', 'cutA', 'cutB', 'speed', 'audioMode', 'fps', 'capSize'].forEach(id => $(id).oninput = () => {
    if (id === 'from' || id === 'to' || id === 'cutA' || id === 'cutB') userEditedTrim = true
    if (id === 'audioMode') syncPreviewAudio()
    paintFrame(); updateMeta()
  })
  $('speed').onchange = () => { v.playbackRate = +$('speed').value; updateMeta() }
  $('vRotBtn').onclick = () => { vRot = (vRot + 90) % 360; $('vRotV').textContent = vRot + '°'; paintFrame() }
  $('lookReset').onclick = () => {
    workspace.querySelector('#lookPresets button[data-look="orig"]')?.click()
    $('mir').checked = false; vRot = 0; $('vRotV').textContent = '0°'; paintFrame()
  }
  $('logoFile').onchange = guard(async e => {
    const f = e.target.files[0]; if (!f) return
    logoImg = await imageFrom(f); $('logoOpts').hidden = false; $('clrLogo').hidden = false
    paintFrame(); statusText('Logo stamp added.')
  })
  $('clrLogo').onclick = () => { logoImg = null; $('logoFile').value = ''; $('logoOpts').hidden = true; $('clrLogo').hidden = true; paintFrame() }
  $('changeVidBtn').onclick = () => $('vid').click()

  // Timeline playhead controls
  $('setStart').onclick = () => {
    const dur = getDuration()
    if (!file || dur <= 0) return
    userEditedTrim = true
    $('from').value = (Math.floor((v.currentTime || 0) * 10) / 10).toFixed(1)
    if (+$('to').value <= +$('from').value) $('to').value = Math.min(dur, +$('from').value + 1).toFixed(1)
    updateMeta(); paintFrame()
  }
  $('setEnd').onclick = () => {
    const dur = getDuration()
    if (!file || dur <= 0) return
    userEditedTrim = true
    $('to').value = Math.min(dur, Math.floor((v.currentTime || 0) * 10) / 10).toFixed(1)
    if (+$('to').value <= +$('from').value) $('from').value = Math.max(0, +$('to').value - 1).toFixed(1)
    updateMeta(); paintFrame()
  }
  $('setCutStart').onclick = () => {
    const dur = getDuration()
    if (!file || dur <= 0) return
    userEditedTrim = true
    $('cutOn').checked = true; $('cutFields').hidden = false
    $('cutA').value = (Math.floor((v.currentTime || 0) * 10) / 10).toFixed(1)
    if (+$('cutB').value <= +$('cutA').value) $('cutB').value = Math.min(+$('to').value || dur, +$('cutA').value + 1).toFixed(1)
    updateMeta()
  }
  $('setCutEnd').onclick = () => {
    const dur = getDuration()
    if (!file || dur <= 0) return
    userEditedTrim = true
    $('cutOn').checked = true; $('cutFields').hidden = false
    $('cutB').value = Math.min(+$('to').value || dur, Math.floor((v.currentTime || 0) * 10) / 10).toFixed(1)
    if (+$('cutB').value <= +$('cutA').value) $('cutA').value = Math.max(+$('from').value || 0, +$('cutB').value - 1).toFixed(1)
    updateMeta()
  }
  $('cutMiddleBtn').onclick = () => {
    if (!file) return
    $('cutOn').checked = !$('cutOn').checked
    $('cutFields').hidden = !$('cutOn').checked
    updateMeta()
    statusText($('cutOn').checked ? 'Middle section cut active.' : 'Middle section cut turned off.')
  }
  $('resetTrimBtn').onclick = () => {
    const dur = getDuration()
    if (!file || dur <= 0) return
    userEditedTrim = false
    $('from').value = 0
    const capped = Math.min(dur, 300)
    $('to').value = (dur < 0.5 ? capped : Math.floor(capped * 10) / 10).toFixed(dur < 0.5 ? 2 : 1)
    $('cutOn').checked = false; $('cutFields').hidden = true
    $('cutA').value = (Math.floor(dur * 0.35 * 10) / 10).toFixed(1)
    $('cutB').value = (Math.floor(dur * 0.55 * 10) / 10).toFixed(1)
    updateMeta(); paintFrame()
    statusText('Trim and middle cut reset.')
  }

  // Transport nudge & preview mute
  $('stepBackBtn').onclick = () => {
    if (!file) return
    const t = Math.max(0, (v.currentTime || 0) - 0.1)
    v.currentTime = t; $('seekBar').value = t; updateMeta()
  }
  $('stepFwdBtn').onclick = () => {
    const dur = getDuration()
    if (!file || dur <= 0) return
    const t = Math.min(dur, (v.currentTime || 0) + 0.1)
    v.currentTime = t; $('seekBar').value = t; updateMeta()
  }
  $('mutePvBtn').onclick = () => {
    previewMuted = !previewMuted
    $('mutePvBtn').setAttribute('aria-pressed', previewMuted ? 'true' : 'false')
    $('mutePvBtn').textContent = previewMuted ? '🔇 Muted' : '🔊 Preview'
    syncPreviewAudio()
  }

  // Spacebar play/pause shortcut when not typing in inputs
  document.addEventListener('keydown', e => {
    if (e.code !== 'Space' || !file || busy) return
    const tag = document.activeElement?.tagName
    if (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'SUMMARY', 'A'].includes(tag)) return
    e.preventDefault()
    $('playBtn').click()
  })

  // Keep waveform crisp on resize
  window.addEventListener('resize', () => { if (file) drawWaveform() })

  // Waveform scrub interaction
  let draggingWave = false
  const seekFromPointer = clientX => {
    const dur = getDuration()
    if (!file || dur <= 0) return
    const rect = waveCv.getBoundingClientRect()
    const frac = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)))
    const t = frac * dur
    v.currentTime = t
    $('seekBar').value = t
    updateMeta()
  }
  waveCv.addEventListener('pointerdown', e => {
    if (!file) return
    draggingWave = true
    waveCv.setPointerCapture?.(e.pointerId)
    seekFromPointer(e.clientX)
  })
  waveCv.addEventListener('pointermove', e => { if (draggingWave) seekFromPointer(e.clientX) })
  waveCv.addEventListener('pointerup', e => { draggingWave = false; waveCv.releasePointerCapture?.(e.pointerId) })
  waveCv.addEventListener('pointercancel', () => { draggingWave = false })

  $('seekBar').oninput = () => { if (!file) return; v.currentTime = +$('seekBar').value; updateMeta() }
  v.addEventListener('seeked', () => { paintFrame(); updateMeta() })

  const ensureAudioGraph = () => {
    v.muted = false
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext
      ac = new AC()
      srcNode = ac.createMediaElementSource(v)
      gainNode = ac.createGain()
      dest = ac.createMediaStreamDestination()
      srcNode.connect(gainNode)
      gainNode.connect(ac.destination)
      gainNode.connect(dest)
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {})
  }

  $('playBtn').onclick = () => {
    if (!file) return
    loopClip = false
    if (v.paused) {
      if (ac) ensureAudioGraph()
      syncPreviewAudio()
      v.playbackRate = +$('speed').value
      v.play().catch(() => {})
      $('playBtn').textContent = '⏸ Pause'
      cancelAnimationFrame(rafId)
      tickPreview()
    } else {
      v.pause()
      $('playBtn').textContent = '▶ Play'
    }
  }

  $('loopClipBtn').onclick = () => {
    if (!file) return
    loopClip = true
    if (ac) ensureAudioGraph()
    syncPreviewAudio()
    v.currentTime = +$('from').value || 0
    v.playbackRate = +$('speed').value
    v.play().catch(() => {})
    $('playBtn').textContent = '⏸ Pause'
    cancelAnimationFrame(rafId)
    tickPreview()
  }

  $('snapBtn').onclick = guard(async () => {
    if (!file || !v.videoWidth) throw Error('Load a video first.')
    paintFrame()
    const blob = await canvasBlob(cv, 'image/jpeg', 0.93)
    download(blob, `snapshot-${Math.round(v.currentTime)}s.jpg`)
    statusText(`Saved JPG snapshot at ${fmtTime(v.currentTime)} (${formatSize(blob.size)}).`)
  })
  $('snapPngBtn').onclick = guard(async () => {
    if (!file || !v.videoWidth) throw Error('Load a video first.')
    paintFrame()
    const blob = await canvasBlob(cv, 'image/png')
    download(blob, `snapshot-${Math.round(v.currentTime)}s.png`)
    statusText(`Saved PNG snapshot at ${fmtTime(v.currentTime)} (${formatSize(blob.size)}).`)
  })

  const applyResolvedDuration = dur => {
    if (!file || !Number.isFinite(dur) || dur <= 0) return
    $('seekBar').max = dur
    if (!durationResolved || !userEditedTrim) {
      $('from').value = 0
      const capped = Math.min(dur, 300)
      $('to').value = (dur < 0.5 ? capped : Math.floor(capped * 10) / 10).toFixed(dur < 0.5 ? 2 : 1)
      $('cutA').value = (Math.floor(dur * 0.35 * 10) / 10).toFixed(1)
      $('cutB').value = (Math.floor(dur * 0.55 * 10) / 10).toFixed(1)
    }
    durationResolved = true
    if (!busy && v.currentTime > dur) v.currentTime = Math.min(0.1, dur / 2)
    $('vidMeta').textContent = `${file.name} · ${v.videoWidth}×${v.videoHeight} · ${fmtTime(dur)} · ${formatSize(file.size)}`
    updateMeta()
    paintFrame()
  }

  v.addEventListener('durationchange', () => {
    if (!file) return
    if (Number.isFinite(v.duration) && v.duration > 0) applyResolvedDuration(v.duration)
  })

  const decodeVideoAudio = async (f, seq) => {
    decodedAudio = null; hasAudio = false; wavePeaks = []
    $('audioTrackLbl').textContent = 'Analyzing audio waveform…'
    let tmpCtx = null
    try {
      const AC = window.AudioContext || window.webkitAudioContext
      tmpCtx = new AC()
      const arr = await f.arrayBuffer()
      const buf = await tmpCtx.decodeAudioData(arr)
      if (seq !== decodeSeq) return
      if (buf && buf.numberOfChannels > 0 && buf.length > 0) {
        decodedAudio = buf
        hasAudio = true
        wavePeaks = buildWavePeaks(buf)
        $('audioTrackLbl').textContent = `${buf.sampleRate} Hz · ${buf.numberOfChannels}ch audio`
        if (!durationResolved && Number.isFinite(buf.duration) && buf.duration > 0) {
          applyResolvedDuration(buf.duration)
        }
      } else {
        $('audioTrackLbl').textContent = 'Silent / no audio track'
      }
    } catch {
      if (seq !== decodeSeq) return
      hasAudio = !!(v.audioTracks?.length > 0 || v.webkitAudioDecodedByteCount > 0)
      $('audioTrackLbl').textContent = hasAudio ? 'Audio track present (waveform unavailable)' : 'Silent / no audio track'
    } finally {
      if (tmpCtx) tmpCtx.close().catch(() => {})
      drawWaveform()
    }
  }

  $('vid').onchange = guard(async e => {
    const f = e.target.files[0]; if (!f) return
    if (f.size > 250e6) throw Error('Choose a video under 250 MB.')
    file = f
    if (vidUrl) URL.revokeObjectURL(vidUrl)
    vidUrl = URL.createObjectURL(f)
    cues = []; selectedCueIdx = -1; decodedAudio = null; hasAudio = false; wavePeaks = []
    durationResolved = false; userEditedTrim = false
    v.muted = previewMuted
    $('output').replaceChildren(); $('inlineWavSlot').replaceChildren()
    $('dropVid').style.display = 'none'; $('vidWrap').hidden = false
    $('progBox').hidden = true
    document.body.classList.add('vid-editing')
    const seq = ++decodeSeq
    v.src = vidUrl
    v.onloadedmetadata = () => {
      if (seq !== decodeSeq) return
      if (Number.isFinite(v.duration) && v.duration > 0) {
        applyResolvedDuration(v.duration)
        v.currentTime = Math.min(0.1, v.duration / 2)
      } else {
        $('seekBar').max = 0
        $('from').value = 0; $('to').value = 0; $('cutA').value = 0; $('cutB').value = 0
        $('vidMeta').textContent = `${f.name} · ${v.videoWidth}×${v.videoHeight} · ${fmtTime(v.duration)} · ${formatSize(f.size)}`
        const onProbeDone = () => {
          if (seq !== decodeSeq) return
          if (Number.isFinite(v.duration) && v.duration > 0) {
            applyResolvedDuration(v.duration)
            v.currentTime = Math.min(0.1, v.duration / 2)
          } else {
            v.currentTime = 0
          }
        }
        v.addEventListener('seeked', onProbeDone, { once: true })
        v.currentTime = 1e101
      }
      renderCueList(); paintFrame(); updateMeta()
      statusText('Studio ready — trim waveform, switch inspector tabs, extract WAV, or export with no watermark.')
    }
    v.onerror = () => statusText('This browser cannot decode that video file.', true)
    decodeVideoAudio(f, seq)
  })

  const getRange = () => {
    const dur = getDuration()
    const a = +$('from').value, b = +$('to').value
    if (!file || dur <= 0) throw Error('Load a video first.')
    if (!(a >= 0 && b > a && b <= dur + 0.25)) throw Error('Check start and end times.')
    if (b - a > 300) throw Error('Export at most 5 minutes at a time.')
    return [a, Math.min(b, dur)]
  }

  // Dedicated Cut-Aware Clamped WAV Extraction
  const extractWavAudio = async () => {
    if (!file) throw Error('Load a video first.')
    statusText('Extracting WAV audio…')
    let buf = decodedAudio
    if (!buf) {
      const AC = window.AudioContext || window.webkitAudioContext
      const actx = new AC()
      try { buf = await actx.decodeAudioData(await file.arrayBuffer()) }
      catch { throw Error('No readable audio track found in this video.') }
      finally { actx.close().catch(() => {}) }
      if (buf && buf.numberOfChannels > 0 && buf.length > 0) {
        decodedAudio = buf
        hasAudio = true
        if (!durationResolved && Number.isFinite(buf.duration) && buf.duration > 0) applyResolvedDuration(buf.duration)
      }
    }
    if (!buf || !buf.length || buf.numberOfChannels < 1) throw Error('No readable audio samples found.')
    const [a, b] = getRange()
    const cut = getCut()

    const r = buf.sampleRate
    const ch = Math.min(buf.numberOfChannels, 2)
    const rawIntervals = getKeptIntervals(a, b, cut)
    const sampleSlices = []
    let totalSamples = 0
    for (const [ivS, ivE] of rawIntervals) {
      const s = Math.max(0, Math.min(buf.length, Math.floor(ivS * r)))
      const e = Math.max(0, Math.min(buf.length, Math.floor(ivE * r)))
      if (e > s) {
        sampleSlices.push([s, e])
        totalSamples += (e - s)
      }
    }
    if (totalSamples <= 0) throw Error('Selected audio range is empty.')

    const volGain = (+$('vol').value || 100) / 100
    const fiSamples = Math.min(totalSamples, Math.floor((+$('fadeIn').value || 0) * r))
    const foSamples = Math.min(totalSamples, Math.floor((+$('fadeOut').value || 0) * r))
    let peak = 0
    if ($('normWav').checked) {
      for (let c = 0; c < ch; c++) {
        const data = buf.getChannelData(c)
        for (const [s, e] of sampleSlices) {
          for (let i = s; i < e; i++) {
            const val = Math.abs(data[i])
            if (val > peak) peak = val
          }
        }
      }
    }
    const normMul = ($('normWav').checked && peak > 0.0001) ? (0.98 / peak) : volGain

    const byteLen = totalSamples * ch * 2
    const d = new DataView(new ArrayBuffer(44 + byteLen))
    const wStr = (o, t) => [...t].forEach((x, i) => d.setUint8(o + i, x.charCodeAt(0)))
    wStr(0, 'RIFF'); d.setUint32(4, 36 + byteLen, true); wStr(8, 'WAVEfmt ')
    d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, ch, true)
    d.setUint32(24, r, true); d.setUint32(28, r * ch * 2, true)
    d.setUint16(32, ch * 2, true); d.setUint16(34, 16, true)
    wStr(36, 'data'); d.setUint32(40, byteLen, true)

    for (let c = 0; c < ch; c++) {
      const src = buf.getChannelData(c)
      let outIdx = 0
      for (const [s, e] of sampleSlices) {
        for (let i = s; i < e; i++) {
          let env = 1
          if (fiSamples > 0 && outIdx < fiSamples) env *= outIdx / fiSamples
          if (foSamples > 0 && outIdx >= totalSamples - foSamples) env *= (totalSamples - 1 - outIdx) / foSamples
          const sample = Math.max(-1, Math.min(1, src[i] * normMul * env))
          d.setInt16(44 + (outIdx * ch + c) * 2, Math.round(sample * 32767), true)
          outIdx++
        }
      }
    }

    const blob = new Blob([d], { type: 'audio/wav' })
    if (wavUrl) URL.revokeObjectURL(wavUrl)
    wavUrl = URL.createObjectURL(blob)

    const baseName = (file.name || 'audio').replace(/\.[^.]+$/, '')

    // Populate compact inline player inside Audio inspector tab
    const inlineAud = el('audio'); inlineAud.controls = true; inlineAud.src = wavUrl
    const inlineDl = button(`Download WAV · ${formatSize(blob.size)}`, () => download(blob, `${baseName}-audio.wav`))
    inlineDl.className = 'wav-dl-btn'
    $('inlineWavSlot').replaceChildren(inlineAud, inlineDl)

    // Populate output drawer banner below studio
    const aud = el('audio'); aud.controls = true; aud.src = wavUrl; aud.style.width = '100%'
    const metrics = el('div', '', 'metrics')
    for (const [val, lbl] of [[fmtTime(totalSamples / r), 'Duration'], [`${r} Hz`, 'Sample Rate'], [`${ch}ch 16-bit`, 'PCM WAV'], [formatSize(blob.size), 'File Size']]) {
      const bx = el('div', lbl); bx.prepend(el('strong', val)); metrics.append(bx)
    }
    const dl = button(`Download Audio (.wav) · ${formatSize(blob.size)}`, () => download(blob, `${baseName}-audio.wav`))
    dl.className = 'primary'
    const box = el('div', '', 'subcard')
    box.append(metrics, aud, el('div', '', 'buttons'))
    box.lastChild.append(dl)
    $('output').replaceChildren(box)
    statusText(`WAV audio extracted locally (${formatSize(blob.size)}).`)
  }

  $('extractWavBtn').onclick = guard(extractWavAudio)
  $('extractWavBtn2').onclick = guard(extractWavAudio)

  $('cancelBtn').onclick = () => {
    cancelFlag = true
    v.pause()
    if (activeRec && activeRec.state !== 'inactive') {
      try { activeRec.stop() } catch {}
    }
  }

  $('exportBtn').onclick = guard(async () => {
    if (busy) return
    if (file && getDuration() <= 0) {
      await new Promise(r => {
        const onD = () => { clearTimeout(t); r() }
        const t = setTimeout(() => { v.removeEventListener('durationchange', onD); r() }, 1000)
        v.addEventListener('durationchange', onD, { once: true })
      })
    }
    const [a, b] = getRange(), cut = getCut()
    if ($('audioMode').value === 'wav') {
      await extractWavAudio()
      return
    }
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
      throw Error('This browser cannot export video. Try recent Chrome or Edge.')
    }
    busy = true; cancelFlag = false; loopClip = false
    $('cancelBtn').hidden = false; $('progBox').hidden = false; $('output').replaceChildren()
    $('progFill').style.width = '0%'; $('progTxt').textContent = 'Preparing export…'

    const wantsAudio = $('audioMode').value === 'keep' && hasAudio
    try {
      if (wantsAudio || ac) {
        ensureAudioGraph()
        try { gainNode.disconnect(ac.destination) } catch {}
      }

      v.pause()
      if (Math.abs(v.currentTime - a) > 0.02) {
        await new Promise(r => {
          const onS = () => { clearTimeout(t); r() }
          const t = setTimeout(() => { v.removeEventListener('seeked', onS); r() }, 1500)
          v.addEventListener('seeked', onS, { once: true })
          v.currentTime = a
        })
      }

      const sp = +$('speed').value || 1
      v.playbackRate = sp
      paintFrame()

      const stream = cv.captureStream(+$('fps').value || 30)
      if (wantsAudio && dest) {
        const tracks = dest.stream.getAudioTracks()
        if (tracks.length > 0) tracks.forEach(t => stream.addTrack(t))
      }

      const hasStreamAudio = stream.getAudioTracks().length > 0
      const candidates = hasStreamAudio
        ? ['video/mp4;codecs=avc1,mp4a', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
        : ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']
      const type = candidates.find(t => MediaRecorder.isTypeSupported(t)) || ''

      const recOpts = { videoBitsPerSecond: bitrates[$('res').value] || 32e5 }
      if (type) recOpts.mimeType = type
      const rec = new MediaRecorder(stream, recOpts)
      activeRec = rec
      const parts = []
      rec.ondataavailable = e => { if (e.data?.size) parts.push(e.data) }
      const done = new Promise(r => { rec.onstop = r })

      if (gainNode && ac) {
        const baseVol = wantsAudio ? (+$('vol').value || 100) / 100 : 0
        const fi = +$('fadeIn').value || 0, fo = +$('fadeOut').value || 0
        const totalRealDur = Math.max(0.05, (b - a - (cut ? cut[1] - cut[0] : 0)) / sp)
        const now = ac.currentTime
        gainNode.gain.cancelScheduledValues(now)
        if (fi > 0 && baseVol > 0) {
          gainNode.gain.setValueAtTime(0.0001, now)
          gainNode.gain.linearRampToValueAtTime(baseVol, now + Math.min(fi / sp, totalRealDur * 0.45))
        } else {
          gainNode.gain.setValueAtTime(baseVol, now)
        }
        if (fo > 0 && baseVol > 0) {
          const foStart = Math.max(now + 0.02, now + totalRealDur - fo / sp)
          gainNode.gain.setValueAtTime(baseVol, foStart)
          gainNode.gain.linearRampToValueAtTime(0.0001, now + totalRealDur)
        }
      } else {
        v.muted = !wantsAudio
      }

      statusText('Exporting — keep this tab open & visible.')
      rec.start(250)
      await v.play()

      await new Promise(r => {
        const tick = () => {
          if (cut && v.currentTime >= cut[0] && v.currentTime < cut[1]) v.currentTime = cut[1]
          paintFrame()
          const pct = Math.min(100, Math.round(((v.currentTime - a) / Math.max(0.01, b - a)) * 100))
          $('progFill').style.width = pct + '%'
          $('progTxt').textContent = `Exporting… ${pct}% (${fmtTime(v.currentTime - a)} / ${fmtTime(b - a)})`
          if (cancelFlag || v.currentTime >= b - 0.02 || v.ended || v.paused) r()
          else requestAnimationFrame(tick)
        }
        tick()
      })

      v.pause()
      if (rec.state !== 'inactive') rec.stop()
      await done

      if (cancelFlag) {
        $('progBox').hidden = true
        statusText('Export cancelled.')
        return
      }

      const mimeOut = (rec.mimeType || type || 'video/webm').split(';')[0]
      const out = new Blob(parts, { type: mimeOut })
      const ext = mimeOut.includes('mp4') ? 'mp4' : 'webm'
      if (outUrl) URL.revokeObjectURL(outUrl)
      outUrl = URL.createObjectURL(out)

      const pvOut = el('video'); pvOut.controls = true; pvOut.playsInline = true; pvOut.src = outUrl; pvOut.className = 'preview'
      const diff = file.size - out.size, pct = Math.round((diff / Math.max(1, file.size)) * 100)
      const badge = el('p', `Done: ${cv.width}×${cv.height} · ${formatSize(out.size)} (${diff > 0 ? pct + '% smaller' : 'from ' + formatSize(file.size)})`, 'result')
      const dl = button(`Download ${ext.toUpperCase()} · ${formatSize(out.size)}`, () => download(out, `shreedesk-video.${ext}`))
      dl.className = 'primary'
      const box = el('div', '', 'subcard'); box.append(badge, pvOut, el('div', '', 'buttons')); box.lastChild.append(dl)
      $('output').replaceChildren(box)
      $('progFill').style.width = '100%'
      $('progTxt').textContent = 'Export complete — ready to download!'
      setTimeout(() => { if (!busy) $('progBox').hidden = true }, 2200)
      statusText('Video exported locally — no watermark added.')
    } finally {
      busy = false; activeRec = null
      $('cancelBtn').hidden = true
      $('playBtn').textContent = '▶ Play'
      if (gainNode && ac) {
        try {
          gainNode.gain.cancelScheduledValues(ac.currentTime)
          gainNode.gain.setValueAtTime(previewGainAt(v.currentTime), ac.currentTime)
          gainNode.connect(ac.destination)
        } catch {}
      }
    }
  })
}
