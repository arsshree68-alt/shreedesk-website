'use strict'
;(() => {
  if (document.body.dataset.tool !== 'typing-test') return

  const byId = id => document.getElementById(id)
  const makeEl = (tag, text = '', cls = '') => {
    const node = document.createElement(tag)
    if (cls) node.className = cls
    if (text !== '') node.textContent = text
    return node
  }
  const shuffle = arr => {
    const copy = arr.slice()
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[copy[i], copy[j]] = [copy[j], copy[i]]
    }
    return copy
  }
  const normNFC = s => String(s || '').normalize('NFC')
  const fmtClock = sec => {
    const s = Math.max(0, Math.ceil(sec))
    const m = Math.floor(s / 60)
    const r = s % 60
    return m > 0 ? `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${r}s`
  }

  // Grapheme segmentation so Devanagari conjuncts & matras stay intact visually
  const segmenter =
    typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
      ? new Intl.Segmenter('hi', { granularity: 'grapheme' })
      : null

  function splitGraphemes(text) {
    const clean = normNFC(text)
    if (segmenter) {
      return [...segmenter.segment(clean)].map(s => s.segment)
    }
    return [...clean]
  }

  // ---------------------------------------------------------------------------
  // Content Banks (100% original, client-side, zero network requests)
  // ---------------------------------------------------------------------------
  const COMMON_WORDS = (
    'the be to of and a in that have it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us focus speed skill practice typing rhythm finger steady clear accuracy progress daily calm learn build strong simple smart habit score goal train desk office india exam test paper time word key space'
  ).split(' ')

  const CODE_SNIPPETS = [
    'const avg = nums => nums.reduce((a, b) => a + b, 0) / (nums.length || 1);',
    'function debounce(fn, wait = 200) { let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); }; }',
    'async function loadJson(path) { const res = await fetch(path); if (!res.ok) throw new Error(res.statusText); return res.json(); }',
    'for (const [key, value] of Object.entries(config)) { if (value !== null) target.setAttribute(key, String(value)); }',
    'const unique = items => [...new Set(items.map(s => s.trim().toLowerCase()).filter(Boolean))];',
    'if (elapsedSec > 0) { const netWpm = Math.round((correctChars / 5) / (elapsedSec / 60)); console.log({ netWpm }); }',
    'SELECT department, COUNT(*) AS staff FROM employees WHERE active = 1 GROUP BY department ORDER BY staff DESC LIMIT 10;',
    'export function clamp(val, min = 0, max = 100) { return Math.min(max, Math.max(min, val)); }',
    'const rows = data.filter(row => row.accuracy >= 95 && row.wpm >= 35).sort((a, b) => b.wpm - a.wpm);'
  ]

  const NUMBERS_SYMBOLS = [
    'Invoice #SD-2026/048: Qty 14 x Rs. 1,275.50 = Rs. 17,857.00 (GST @18%: Rs. 3,214.26; Total: Rs. 21,071.26).',
    'PIN 462003 | Ref: MP/CPCT/2026-09 | Roll No: 74082195 | Time: 10:30 AM - 10:45 AM | Target: >= 30 NWPM.',
    'Order IDs: [1049, 2087, 3156, 4290, 5812] — discount = 12.5% -> net payable: $4,392.75 & tax: $219.64.',
    'Server 192.168.10.24:8080 | Latency: 14.8ms | CPU: 42% | RAM: 6.4/16.0 GB | Uptime: 99.98% (24/7).',
    'Batch (A+B) = 385 + 619 = 1,004 | Ratio 7:3 | Rate 8.75% p.a. | EMI: Rs. 14,620/mo on 05-08-2026.',
    'Shortcuts: Ctrl+S (save), Ctrl+Shift+P (palette), Alt+Tab (switch), 100% accuracy > 50% speed!'
  ]

  const QUOTES = [
    'Simplicity is prerequisite for reliability. Keep moving parts small, observable, and easy to verify before expanding.',
    'Steady rhythm beats frantic bursts. Accurate keystrokes save far more time than stopping repeatedly to fix careless mistakes.',
    'Consistency compounds quietly: fifteen focused minutes of deliberate practice every day outperforms a single hurried marathon.',
    'Good software respects human attention. Clear layout, predictable shortcuts, and fast feedback turn routine effort into calm focus.',
    'Do not measure speed in isolation. Look two words ahead, relax your shoulders, and let accuracy carry your pace upward.',
    'Strong fundamentals make difficult exams feel ordinary. Master the home row first and speed follows naturally over time.'
  ]

  const GOVT_ENGLISH_PASSAGES = [
    'Digital governance has transformed how citizens access public records, apply for essential certificates, and track service requests without standing in long queues. Offices across India increasingly rely on accurate data entry, structured correspondence, and timely verification so that public welfare schemes reach eligible families transparently. A skilled assistant or clerk who combines steady typing speed with high accuracy reduces revision cycles and keeps administrative files dependable under strict deadlines.',
    'Public libraries, community colleges, and rural service centres play an important role in building digital literacy for students and first-time job applicants. Access to reliable computers, local-language typing tools, and structured practice tests enables learners from every district to compete fairly in national examinations. Regular self-assessment helps candidates recognize weak keys early, maintain calm posture during timed sessions, and improve consistency across long ten-minute and fifteen-minute passages.',
    'Clean office correspondence begins with clear thinking, correct spelling, and careful attention to dates, reference numbers, and official designations. In government departments, even a single misplaced digit in a sanction order or treasury bill can delay payment and require formal correction. Therefore, clerical skill tests evaluate not only how quickly a candidate can press keys, but also how faithfully the typed copy preserves every comma, capital letter, and paragraph structure.',
    'Energy conservation and sustainable transport have become central priorities for growing cities. Expanding electric buses, upgrading street lighting, encouraging rooftop solar panels, and protecting urban water bodies help lower operating costs while improving air quality for residents. Citizens can support these initiatives through simple daily habits such as separating dry and wet waste, using public transit where convenient, and minimizing avoidable paper printing inside workplaces.'
  ]

  const HINDI_PASSAGES = {
    civic: [
      'डिजिटल इंडिया अभियान के माध्यम से देश के नागरिकों को अनेक सरकारी सेवाएं अब ऑनलाइन उपलब्ध कराई जा रही हैं। जन्म और मृत्यु प्रमाण पत्र, आय प्रमाण पत्र, तथा छात्रवृत्ति के आवेदन घर बैठे जमा किए जा सकते हैं। इससे समय और धन दोनों की बचत होती है और प्रशासनिक कार्य में पारदर्शिता भी बढ़ती है।',
      'किसी भी कार्यालय में कुशल लिपिक की भूमिका अत्यंत महत्वपूर्ण होती है। पत्र व्यवहार को समय पर तैयार करना, अभिलेखों को व्यवस्थित रखना, और आंकड़ों को बिना त्रुटि के दर्ज करना एक सफल कर्मचारी की पहचान है। नियमित अभ्यास से हिन्दी यूनिकोड टाइपिंग में गति और शुद्धता दोनों में निरंतर सुधार होता है।',
      'पर्यावरण की सुरक्षा प्रत्येक नागरिक का नैतिक कर्तव्य है। जल संरक्षण, वृक्षारोपण, और प्लास्टिक के सीमित उपयोग से हम आने वाली पीढ़ी को स्वच्छ भविष्य दे सकते हैं। छोटे छोटे प्रयास जब सामूहिक रूप से किए जाते हैं, तब उनका सकारात्मक प्रभाव पूरे समाज पर स्पष्ट दिखाई देता है।'
    ],
    news: [
      'राष्ट्रीय स्तर पर शिक्षा और कौशल विकास को बढ़ावा देने के लिए नए प्रशिक्षण केंद्र स्थापित किए जा रहे हैं। युवाओं को कंप्यूटर संचालन, भाषा दक्षता, और कार्यालय प्रबंधन का व्यावहारिक ज्ञान दिया जा रहा है ताकि वे रोजगार के बेहतर अवसर प्राप्त कर सकें।',
      'भारतीय रेल देश की जीवन रेखा मानी जाती है जो प्रतिदिन लाखों यात्रियों और आवश्यक वस्तुओं को एक शहर से दूसरे शहर पहुंचाती है। आधुनिक सिग्नल प्रणाली, स्वच्छ स्टेशन, और समयबद्ध परिचालन से यात्री सुविधा में लगातार प्रगति हो रही है।',
      'स्वस्थ जीवन शैली के लिए संतुलित आहार, पर्याप्त नींद, और नियमित व्यायाम आवश्यक है। काम के बीच थोड़ी देर टहलने और आंखों को विश्राम देने से कार्य क्षमता बढ़ती है तथा तनाव कम होता है। सही मुद्रा में बैठकर टाइप करने से हाथों की थकान भी घटती है।'
    ],
    exam: [
      'सरकारी प्रतियोगी परीक्षाओं में कौशल परीक्षण का मुख्य उद्देश्य अभ्यर्थी की वास्तविक कार्य क्षमता और धैर्य की जांच करना होता है। निर्धारित समय सीमा में गद्यांश को शांत मन से पढ़कर सटीक रूप से टाइप करना सफलता की कुंजी है। अनावश्यक जल्दबाजी करने से त्रुटियां बढ़ती हैं और अंतिम गति पर प्रतिकूल प्रभाव पड़ता है।',
      'ग्रामीण क्षेत्रों में पंचायत स्तर पर डिजिटल साक्षरता बढ़ाने के प्रयास तेज किए गए हैं। इंटरनेट सुविधा और स्थानीय भाषा में उपलब्ध उपयोगी संसाधनों के कारण किसान मौसम की जानकारी, फसल बाजार भाव, और सरकारी योजनाओं का लाभ समय पर ले पा रहे हैं। इससे स्थानीय अर्थव्यवस्था को भी नई मजबूती मिली है।',
      'कार्यालयीन टिप्पण और प्रारूपण में भाषा सरल, स्पष्ट, और तथ्यात्मक होनी चाहिए। संख्याओं, तिथियों, और संदर्भ क्रमांक को जांचना आवश्यक माना जाता है। एक सचेत टंकक अपनी अंगुलियों को आधार पंक्ति पर रखते हुए स्क्रीन पर ध्यान केंद्रित करता है और प्रत्येक शब्द को सावधानीपूर्वक पूर्ण करता है।'
    ]
  }

  const HINGLISH_PASSAGES = [
    'Rozana sirf das se pandrah minute ka focus practice aapki typing speed aur accuracy ko bahut tezi se badha sakta hai. Jaldi karne ke bajay shanti se sahi key dabane ki aadat banayein, kyunki galti sudharne mein zyada waqt lagta hai. Jab ungliyan home row par set ho jaati hain to speed apne aap aati hai.',
    'Aajkal sarkari aur private dono jobs mein acchi typing skill zaroori ho gayi hai. Chahe SSC CHSL ho, CPCT ho ya office email likhna ho, agar aapki rhythm steady hai to aap bina thake lambe samay tak kaam kar sakte hain. Har test ke baad apne weak keys zaroor check karein aur unka chhota drill karein.',
    'Digital tools ne padhai aur office work ko kaafi aasaan bana diya hai. Ab koi bhi student apne browser mein bina software install kiye mock test de sakta hai, apna score card save kar sakta hai aur apni progress track kar sakta hai. Seedhi posture aur halki lighting lambi practice mein bahut madad karti hai.'
  ]

  // ---------------------------------------------------------------------------
  // Official Exam Simulator Configurations
  // ---------------------------------------------------------------------------
  const EXAMS = {
    'ssc-chsl': {
      name: 'SSC CHSL (LDC / JSA)',
      short: 'SSC CHSL',
      officialSec: 600,
      languages: ['en', 'hi'],
      targetWpm: { en: 35, hi: 30 },
      targetKdph: { en: 10500, hi: 9000 },
      backspace: true,
      ruleSummary: {
        en: 'English: 35 WPM (10,500 KDPH) · 10 min · Backspace ON',
        hi: 'Hindi: 30 WPM (9,000 KDPH) · 10 min · Backspace ON'
      },
      formula: 'Standard Net WPM = (Correct Keystrokes ÷ 5) ÷ Minutes; KDPH = Correct Keystrokes × 60 ÷ Minutes'
    },
    'ssc-cgl': {
      name: 'SSC CGL DEST',
      short: 'SSC CGL DEST',
      officialSec: 900,
      languages: ['en'],
      targetWpm: { en: 27 },
      targetKdph: { en: 8000 },
      backspace: true,
      ruleSummary: {
        en: 'English only: 8,000 KDPH (~27 WPM) · 15 min · Backspace ON'
      },
      formula: 'Evaluated on Key Depressions Per Hour (KDPH): Target 8,000 KDPH (2,000 key depressions in 15 min).'
    },
    'mp-cpct': {
      name: 'MP CPCT',
      short: 'MP CPCT',
      officialSec: 900,
      languages: ['en', 'hi'],
      targetWpm: { en: 30, hi: 20 },
      targetKdph: { en: 9000, hi: 6000 },
      backspace: true,
      ruleSummary: {
        en: 'English: 30 NWPM · 15 min · Backspace ON',
        hi: 'Hindi Unicode: 20 NWPM · 15 min · Backspace ON'
      },
      formula: 'Net Words Per Minute (NWPM) = (Correct Words / Keystrokes ÷ 5) ÷ Minutes.'
    },
    'rrb-ntpc': {
      name: 'RRB NTPC (CBTST)',
      short: 'RRB NTPC',
      officialSec: 600,
      languages: ['en', 'hi'],
      targetWpm: { en: 30, hi: 25 },
      targetKdph: { en: 9000, hi: 7500 },
      backspace: false,
      ruleSummary: {
        en: 'English: 30 WPM · 10 min · Backspace DISABLED · 5% grace, 10-word deduction',
        hi: 'Hindi: 25 WPM · 10 min · Backspace DISABLED · 5% grace, 10-word deduction'
      },
      formula: '5% of total words typed are ignored. Extra mistakes × 10 words deducted from total words ÷ minutes.'
    }
  }

  // ---------------------------------------------------------------------------
  // Virtual Keyboard Layouts (English QWERTY + Standard Hindi Inscript)
  // ---------------------------------------------------------------------------
  // Each row entry: [code, enNormal, enShift, hiNormal, hiShift, fingerZone, widthClass]
  const KB_ROWS = [
    [
      ['`', '`', '~', 'ॊ', 'ऒ', 'lp'],
      ['1', '1', '!', '1', 'ऍ', 'lp'],
      ['2', '2', '@', '2', 'ॅ', 'lr'],
      ['3', '3', '#', '3', '्र', 'lm'],
      ['4', '4', '$', '4', 'र्', 'li'],
      ['5', '5', '%', '5', 'ज्ञ', 'li'],
      ['6', '6', '^', '6', 'त्र', 'ri'],
      ['7', '7', '&', '7', 'क्ष', 'ri'],
      ['8', '8', '*', '8', 'श्र', 'rm'],
      ['9', '9', '(', '9', '(', 'rr'],
      ['0', '0', ')', '0', ')', 'rp'],
      ['-', '-', '_', '-', 'ः', 'rp'],
      ['=', '=', '+', 'ृ', 'ऋ', 'rp'],
      ['BS', '⌫', '', '⌫', '', 'rp', 'w-18']
    ],
    [
      ['TAB', 'Tab', '', 'Tab', '', 'lp', 'w-15'],
      ['q', 'q', 'Q', 'ौ', 'औ', 'lp'],
      ['w', 'w', 'W', 'ै', 'ऐ', 'lr'],
      ['e', 'e', 'E', 'ा', 'आ', 'lm'],
      ['r', 'r', 'R', 'ी', 'ई', 'li'],
      ['t', 't', 'T', 'ू', 'ऊ', 'li'],
      ['y', 'y', 'Y', 'ब', 'भ', 'ri'],
      ['u', 'u', 'U', 'ह', 'ङ', 'ri'],
      ['i', 'i', 'I', 'ग', 'घ', 'rm'],
      ['o', 'o', 'O', 'द', 'ध', 'rr'],
      ['p', 'p', 'P', 'ज', 'झ', 'rp'],
      ['[', '[', '{', 'ड', 'ढ', 'rp'],
      [']', ']', '}', '़', 'ञ', 'rp'],
      ['\\', '\\', '|', 'ॉ', 'ऑ', 'rp', 'w-15']
    ],
    [
      ['CAPS', 'Caps', '', 'Caps', '', 'lp', 'w-18'],
      ['a', 'a', 'A', 'ो', 'ओ', 'lp'],
      ['s', 's', 'S', 'े', 'ए', 'lr'],
      ['d', 'd', 'D', '्', 'अ', 'lm'],
      ['f', 'f', 'F', 'ि', 'इ', 'li'],
      ['g', 'g', 'G', 'ु', 'उ', 'li'],
      ['h', 'h', 'H', 'प', 'फ', 'ri'],
      ['j', 'j', 'J', 'र', 'ऱ', 'ri'],
      ['k', 'k', 'K', 'क', 'ख', 'rm'],
      ['l', 'l', 'L', 'त', 'थ', 'rr'],
      [';', ';', ':', 'च', 'छ', 'rp'],
      ["'", "'", '"', 'ट', 'ठ', 'rp'],
      ['ENTER', 'Enter', '', 'Enter', '', 'rp', 'w-20']
    ],
    [
      ['SHIFT_L', 'Shift', '', 'Shift', '', 'lp', 'w-23'],
      ['z', 'z', 'Z', 'ॆ', 'ऎ', 'lp'],
      ['x', 'x', 'X', 'ं', 'ँ', 'lr'],
      ['c', 'c', 'C', 'म', 'ण', 'lm'],
      ['v', 'v', 'V', 'न', 'ऩ', 'li'],
      ['b', 'b', 'B', 'व', 'ळ', 'li'],
      ['n', 'n', 'N', 'ल', 'ळ', 'ri'],
      ['m', 'm', 'M', 'स', 'श', 'ri'],
      [',', ',', '<', ',', 'ष', 'rm'],
      ['.', '.', '>', '.', '।', 'rr'],
      ['/', '/', '?', 'य', 'य़', 'rp'],
      ['SHIFT_R', 'Shift', '', 'Shift', '', 'rp', 'w-23']
    ],
    [['SPACE', 'Space', '', 'Space', '', 'th', 'w-space']]
  ]

  // Lookup maps from character -> { code, shift }
  const EN_KEY_MAP = new Map()
  const HI_KEY_MAP = new Map()
  for (const row of KB_ROWS) {
    for (const def of row) {
      const [code, enN, enS, hiN, hiS] = def
      if (['BS', 'TAB', 'CAPS', 'ENTER', 'SHIFT_L', 'SHIFT_R'].includes(code)) continue
      if (code === 'SPACE') {
        EN_KEY_MAP.set(' ', { code: 'SPACE', shift: false })
        HI_KEY_MAP.set(' ', { code: 'SPACE', shift: false })
        continue
      }
      if (enN && !EN_KEY_MAP.has(enN)) EN_KEY_MAP.set(enN, { code, shift: false })
      if (enS && !EN_KEY_MAP.has(enS)) EN_KEY_MAP.set(enS, { code, shift: true })
      if (hiN && !HI_KEY_MAP.has(hiN)) HI_KEY_MAP.set(hiN, { code, shift: false })
      if (hiS && !HI_KEY_MAP.has(hiS)) HI_KEY_MAP.set(hiS, { code, shift: true })
    }
  }
  // Extra Inscript multi-codepoint ligature shortcuts
  HI_KEY_MAP.set('क्ष', { code: '7', shift: true })
  HI_KEY_MAP.set('त्र', { code: '6', shift: true })
  HI_KEY_MAP.set('ज्ञ', { code: '5', shift: true })
  HI_KEY_MAP.set('श्र', { code: '8', shift: true })
  HI_KEY_MAP.set('्र', { code: '3', shift: true })
  HI_KEY_MAP.set('र्', { code: '4', shift: true })

  // ---------------------------------------------------------------------------
  // Storage Helpers
  // ---------------------------------------------------------------------------
  const HISTORY_KEY = 'shreedesk-typing-history'
  const WEAK_KEY = 'shreedesk-typing-weak-keys'
  const PREFS_KEY = 'shreedesk-typing-prefs'

  function loadJsonStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key)
      if (!raw) return fallback
      return JSON.parse(raw)
    } catch {
      return fallback
    }
  }

  function saveJsonStorage(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val))
    } catch {}
  }

  function setBestMax(key, val) {
    try {
      const cur = Number(localStorage.getItem('shreedesk-best-' + key))
      if (!Number.isFinite(cur) || val > cur) {
        localStorage.setItem('shreedesk-best-' + key, String(val))
      }
    } catch {}
  }

  // ---------------------------------------------------------------------------
  // Web Audio API Mechanical Key Click Synthesizer (zero external audio files)
  // ---------------------------------------------------------------------------
  let audioCtx = null
  function playKeySound(kind = 'key') {
    if (!state.soundOn) return
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext
        if (!Ctx) return
        audioCtx = new Ctx()
      }
      if (audioCtx.state === 'suspended') audioCtx.resume()
      const now = audioCtx.currentTime
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      if (kind === 'error') {
        osc.type = 'sawtooth'
        osc.frequency.setValueAtTime(165, now)
        osc.frequency.exponentialRampToValueAtTime(95, now + 0.065)
        gain.gain.setValueAtTime(0.055, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07)
        osc.connect(gain)
        gain.connect(audioCtx.destination)
        osc.start(now)
        osc.stop(now + 0.075)
      } else if (kind === 'done') {
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(523.25, now)
        osc.frequency.setValueAtTime(659.25, now + 0.07)
        osc.frequency.setValueAtTime(783.99, now + 0.14)
        gain.gain.setValueAtTime(0.07, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3)
        osc.connect(gain)
        gain.connect(audioCtx.destination)
        osc.start(now)
        osc.stop(now + 0.31)
      } else {
        // Crisp short tactile click
        osc.type = 'triangle'
        const base = kind === 'space' ? 190 : 320 + Math.random() * 55
        osc.frequency.setValueAtTime(base, now)
        osc.frequency.exponentialRampToValueAtTime(75, now + 0.028)
        gain.gain.setValueAtTime(kind === 'space' ? 0.06 : 0.045, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032)
        osc.connect(gain)
        gain.connect(audioCtx.destination)
        osc.start(now)
        osc.stop(now + 0.036)
      }
    } catch {}
  }

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------
  const savedPrefs = loadJsonStorage(PREFS_KEY, {})
  const state = {
    category: 'english', // english | hindi | hinglish | custom | exam
    enSub: 'common', // common | code | numbers | quotes | govt
    hiSub: 'exam', // civic | news | exam
    practiceMode: 'time', // time | words | passage
    durationSec: 60,
    customDurationSec: 90,
    wordCount: 50,
    examId: 'ssc-chsl',
    examLang: 'en',
    examTrial1m: false,
    customText: '',
    isWeakDrill: false,
    weakDrillChars: [],
    soundOn: Boolean(savedPrefs.soundOn),
    kbOn: savedPrefs.kbOn !== false,
    kbLayout: savedPrefs.kbLayout === 'hi' ? 'hi' : 'en',
    darkFocus: Boolean(savedPrefs.darkFocus),
    historyFilter: 'all',

    // Runtime
    targetText: '',
    targetGraphemes: [],
    startedAt: 0,
    finished: false,
    timerId: null,
    sampleTimerId: null,
    composing: false,
    backspaceCount: 0,
    lastCommittedLen: 0,
    lastCommittedText: '',
    lastSampleSec: 0,
    timeline: [], // { t, netWpm, rawWpm, errors }
    secErrors: 0,
    totalErrorsAtStart: 0,
    sessionMissed: {}, // grapheme -> count
    sessionSeen: {}, // grapheme -> count
    prevTypedCount: 0,
    lastResult: null,
    clearConfirmArmed: false
  }

  // ---------------------------------------------------------------------------
  // DOM Refs
  // ---------------------------------------------------------------------------
  const studio = byId('ttStudio')
  const displayEl = byId('ttDisplay')
  const inputEl = byId('ttInput')
  const progressFill = byId('ttProgress')
  const statusEl = byId('ttStatus')
  const subBarEl = byId('ttSubBar')
  const ruleStripEl = byId('ttRuleStrip')
  const customDrawer = byId('ttCustomDrawer')
  const customArea = byId('ttCustomText')
  const resultsEl = byId('ttResults')
  const kbPanel = byId('ttKbPanel')
  const kbGrid = byId('ttKbGrid')
  const kbTitle = byId('ttKbTitle')

  const mWpm = byId('mWpm')
  const mRaw = byId('mRaw')
  const mKdph = byId('mKdph')
  const mAcc = byId('mAcc')
  const mCons = byId('mCons')
  const mErr = byId('mErr')
  const mTime = byId('mTime')

  // ---------------------------------------------------------------------------
  // Text Generation
  // ---------------------------------------------------------------------------
  function activeScript() {
    if (state.category === 'hindi') return 'hi'
    if (state.category === 'exam') return state.examLang
    return 'en'
  }

  function effectiveDuration() {
    if (state.category === 'exam') {
      return state.examTrial1m ? 60 : EXAMS[state.examId].officialSec
    }
    if (state.practiceMode === 'time') return state.durationSec
    return 0
  }

  function isBackspaceBlocked() {
    return state.category === 'exam' && EXAMS[state.examId].backspace === false
  }

  function buildWordBank(count) {
    const out = []
    while (out.length < count) {
      out.push(...shuffle(COMMON_WORDS))
    }
    return out.slice(0, count).join(' ')
  }

  function repeatPassages(list, minChars) {
    let text = ''
    let guard = 0
    while (text.length < minChars && guard++ < 25) {
      const batch = shuffle(list).join(' ')
      text = text ? text + ' ' + batch : batch
    }
    return text.trim()
  }

  function buildWeakKeyDrill(chars) {
    const pool = chars.filter(c => c && c !== ' ').slice(0, 6)
    if (!pool.length) return buildWordBank(35)
    const isHindi = activeScript() === 'hi'
    if (isHindi) {
      const all = [...HINDI_PASSAGES.exam, ...HINDI_PASSAGES.civic, ...HINDI_PASSAGES.news].join(' ')
      const words = all.split(/\s+/).filter(w => pool.some(c => w.includes(c)))
      if (words.length >= 8) return shuffle(words).slice(0, 32).join(' ')
      const reps = []
      for (let i = 0; i < 24; i++) reps.push(pool[i % pool.length] + pool[(i + 1) % pool.length])
      return reps.join(' ')
    }
    // Filter English words containing weak keys
    const matchWords = COMMON_WORDS.filter(w => pool.some(c => w.toLowerCase().includes(c.toLowerCase())))
    const combined = []
    for (let i = 0; i < 36; i++) {
      if (matchWords.length && i % 2 === 0) {
        combined.push(matchWords[Math.floor(Math.random() * matchWords.length)])
      } else {
        const a = pool[i % pool.length]
        const b = pool[(i + 2) % pool.length]
        combined.push(a + b + a + b)
      }
    }
    return combined.join(' ')
  }

  function generateTargetText() {
    if (state.isWeakDrill) {
      return buildWeakKeyDrill(state.weakDrillChars)
    }

    if (state.category === 'custom') {
      const trimmed = normNFC(state.customText).replace(/\s+/g, ' ').trim()
      return trimmed || 'Paste any paragraph, study notes, or article text in the Custom Text box above and click Load text to start practicing.'
    }

    if (state.category === 'exam') {
      const dur = effectiveDuration()
      const minChars = state.examLang === 'hi' ? Math.max(450, Math.round(dur * 3.8)) : Math.max(600, Math.round(dur * 5.2))
      if (state.examLang === 'hi') {
        return repeatPassages([...HINDI_PASSAGES.exam, ...HINDI_PASSAGES.civic, ...HINDI_PASSAGES.news], minChars)
      }
      return repeatPassages(GOVT_ENGLISH_PASSAGES, minChars)
    }

    if (state.category === 'hindi') {
      const src = HINDI_PASSAGES[state.hiSub] || HINDI_PASSAGES.exam
      if (state.practiceMode === 'passage') return shuffle(src)[0]
      if (state.practiceMode === 'words') {
        const words = repeatPassages(src, 1400).split(/\s+/)
        return words.slice(0, state.wordCount).join(' ')
      }
      return repeatPassages(src, Math.max(500, state.durationSec * 4))
    }

    if (state.category === 'hinglish') {
      if (state.practiceMode === 'passage') return shuffle(HINGLISH_PASSAGES)[0]
      if (state.practiceMode === 'words') {
        const words = repeatPassages(HINGLISH_PASSAGES, 1600).split(/\s+/)
        return words.slice(0, state.wordCount).join(' ')
      }
      return repeatPassages(HINGLISH_PASSAGES, Math.max(600, state.durationSec * 5))
    }

    // English
    if (state.enSub === 'common') {
      if (state.practiceMode === 'words') return buildWordBank(state.wordCount)
      if (state.practiceMode === 'passage') return buildWordBank(45)
      return buildWordBank(Math.max(70, Math.round(state.durationSec * 1.8)))
    }
    if (state.enSub === 'code') {
      if (state.practiceMode === 'passage') return shuffle(CODE_SNIPPETS)[0]
      return repeatPassages(CODE_SNIPPETS, state.practiceMode === 'words' ? state.wordCount * 7 : Math.max(450, state.durationSec * 5))
    }
    if (state.enSub === 'numbers') {
      if (state.practiceMode === 'passage') return shuffle(NUMBERS_SYMBOLS)[0]
      return repeatPassages(NUMBERS_SYMBOLS, state.practiceMode === 'words' ? state.wordCount * 7 : Math.max(450, state.durationSec * 4.5))
    }
    if (state.enSub === 'quotes') {
      if (state.practiceMode === 'passage') return shuffle(QUOTES)[0]
      return repeatPassages(QUOTES, state.practiceMode === 'words' ? state.wordCount * 6 : Math.max(500, state.durationSec * 4.5))
    }
    // Govt Exam Passages
    if (state.practiceMode === 'passage') return shuffle(GOVT_ENGLISH_PASSAGES)[0]
    if (state.practiceMode === 'words') {
      return repeatPassages(GOVT_ENGLISH_PASSAGES, state.wordCount * 8).split(/\s+/).slice(0, state.wordCount).join(' ')
    }
    return repeatPassages(GOVT_ENGLISH_PASSAGES, Math.max(650, state.durationSec * 5.2))
  }

  // ---------------------------------------------------------------------------
  // Calculation Helpers
  // ---------------------------------------------------------------------------
  function levenshtein(a, b) {
    if (a === b) return 0
    if (!a.length) return b.length
    if (!b.length) return a.length
    const dp = Array(b.length + 1)
    for (let j = 0; j <= b.length; j++) dp[j] = j
    for (let i = 1; i <= a.length; i++) {
      let prev = dp[0]
      dp[0] = i
      for (let j = 1; j <= b.length; j++) {
        const tmp = dp[j]
        dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
        prev = tmp
      }
    }
    return dp[b.length]
  }

  function computeConsistency(samples) {
    if (samples.length < 2) return 100
    const vals = samples.map(s => s.rawWpm).filter(v => v >= 0)
    if (vals.length < 2) return 100
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length
    if (mean <= 0) return 100
    const variance = vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length
    const sd = Math.sqrt(variance)
    const score = Math.round(Math.max(0, Math.min(100, (1 - sd / Math.max(mean, 1)) * 100)))
    return score
  }

  function computeRrbEvaluation(targetText, typedText, elapsedSec) {
    const tClean = normNFC(targetText).trim()
    const yClean = normNFC(typedText).trim()
    const tWords = tClean ? tClean.split(/\s+/) : []
    const yWords = yClean ? yClean.split(/\s+/) : []
    const totalTypedWords = normNFC(typedText).length / 5
    let fullMistakes = 0
    let halfMistakes = 0
    for (let i = 0; i < yWords.length; i++) {
      const tw = tWords[i] || ''
      const yw = yWords[i] || ''
      if (tw === yw) continue
      if (tw.toLowerCase() === yw.toLowerCase()) {
        halfMistakes += 1
      } else {
        const dist = levenshtein(splitGraphemes(tw), splitGraphemes(yw))
        if (tw.length >= 3 && dist === 1) halfMistakes += 1
        else fullMistakes += 1
      }
    }
    const mistakes = Number((fullMistakes + halfMistakes * 0.5).toFixed(2))
    const grace = Number((totalTypedWords * 0.05).toFixed(2))
    const extraMistakes = Number(Math.max(0, mistakes - grace).toFixed(2))
    const deduction = Number((extraMistakes * 10).toFixed(2))
    const netWords = Number(Math.max(0, totalTypedWords - deduction).toFixed(2))
    const mins = Math.max(elapsedSec / 60, 1 / 60)
    const netWpm = Math.round(netWords / mins)
    return {
      totalTypedWords: Number(totalTypedWords.toFixed(1)),
      fullMistakes,
      halfMistakes,
      mistakes,
      grace,
      extraMistakes,
      deduction,
      netWords,
      netWpm
    }
  }

  function computeLiveMetrics(typedStr, elapsedSec) {
    const tG = state.targetGraphemes
    const yG = splitGraphemes(typedStr)
    const len = Math.min(tG.length, yG.length)
    let correctG = 0
    let wrongG = 0
    let correctCodeLen = 0

    for (let i = 0; i < len; i++) {
      if (yG[i] === tG[i]) {
        correctG++
        correctCodeLen += tG[i].length
      } else if (i === yG.length - 1 && tG[i].startsWith(yG[i]) && yG[i].length < tG[i].length) {
        // Partial Devanagari grapheme currently being composed (not counted as error yet)
      } else {
        wrongG++
      }
    }
    if (yG.length > tG.length) {
      wrongG += yG.length - tG.length
    }

    const totalCodeLen = normNFC(typedStr).length
    const mins = elapsedSec > 0 ? elapsedSec / 60 : 0
    const accDenom = correctG + wrongG
    const accuracy = accDenom === 0 ? 100 : Math.round((correctG / accDenom) * 100)
    const rawWpm = mins > 0 ? Math.round((totalCodeLen / 5) / mins) : 0
    const netWpm = mins > 0 ? Math.round((correctCodeLen / 5) / mins) : 0
    const kdph = mins > 0 ? Math.round(correctCodeLen / mins * 60) : 0
    const consistency = computeConsistency(state.timeline)

    return {
      typedGraphemes: yG,
      correctG,
      wrongG,
      correctCodeLen,
      totalCodeLen,
      accuracy,
      rawWpm,
      netWpm,
      kdph,
      consistency
    }
  }

  function elapsedSeconds() {
    if (!state.startedAt) return 0
    return Math.max(0.25, (Date.now() - state.startedAt) / 1000)
  }

  // ---------------------------------------------------------------------------
  // Virtual Keyboard Rendering & Next-Key Highlight
  // ---------------------------------------------------------------------------
  function savePrefs() {
    saveJsonStorage(PREFS_KEY, {
      soundOn: state.soundOn,
      kbOn: state.kbOn,
      kbLayout: state.kbLayout,
      darkFocus: state.darkFocus
    })
  }

  function buildKeyboardDOM() {
    const isHi = state.kbLayout === 'hi'
    kbTitle.textContent = isHi
      ? 'On-Screen Virtual Keyboard · Hindi Inscript (Mangal Guide)'
      : 'On-Screen Virtual Keyboard · English QWERTY'
    byId('btnKbLang').textContent = isHi ? 'Layout: Hindi Inscript' : 'Layout: English QWERTY'
    byId('btnKbLang').setAttribute('aria-pressed', String(isHi))

    const rows = KB_ROWS.map(row => {
      const rEl = makeEl('div', '', 'tt-kb-row')
      for (const def of row) {
        const [code, enN, enS, hiN, hiS, fz, wCls] = def
        const kEl = makeEl('div', '', `tt-key fz-${fz}${wCls ? ' ' + wCls : ''}${isHi ? ' hindi-key' : ''}`)
        kEl.dataset.keyCode = code
        if (isHi && !['BS', 'TAB', 'CAPS', 'ENTER', 'SHIFT_L', 'SHIFT_R', 'SPACE'].includes(code)) {
          if (hiS) kEl.append(makeEl('span', hiS, 'tt-k-shift'))
          kEl.append(makeEl('span', hiN || enN, 'tt-k-main'))
          kEl.append(makeEl('small', enN.toUpperCase()))
        } else {
          if (!isHi && enS && !/[A-Z]/.test(enS)) {
            kEl.append(makeEl('small', enS))
          }
          kEl.append(makeEl('span', isHi ? hiN : enN, 'tt-k-main'))
        }
        rEl.append(kEl)
      }
      return rEl
    })
    kbGrid.replaceChildren(...rows)
    highlightNextKey(inputEl.value)
  }

  function findNextExpectedKeyInfo(typedStr) {
    if (state.finished) return null
    const tG = state.targetGraphemes
    const yG = splitGraphemes(typedStr)
    const idx = yG.length
    if (idx >= tG.length) return null

    let expected = tG[idx]
    // If previous grapheme is partially typed (Devanagari), guide the next code point inside it!
    if (idx > 0 && tG[idx - 1].startsWith(yG[idx - 1]) && yG[idx - 1].length < tG[idx - 1].length) {
      expected = tG[idx - 1].slice(yG[idx - 1].length)
    }

    const isHi = state.kbLayout === 'hi'
    const map = isHi ? HI_KEY_MAP : EN_KEY_MAP

    if (map.has(expected)) return map.get(expected)
    const firstCp = [...expected][0]
    if (firstCp && map.has(firstCp)) return map.get(firstCp)
    if (firstCp && firstCp === '\n') return { code: 'ENTER', shift: false }
    return null
  }

  function highlightNextKey(typedStr) {
    if (!state.kbOn) return
    kbGrid.querySelectorAll('.target-key').forEach(n => n.classList.remove('target-key'))
    const info = findNextExpectedKeyInfo(typedStr)
    if (!info) return
    const keyNode = kbGrid.querySelector(`[data-key-code="${CSS.escape(info.code)}"]`)
    if (keyNode) keyNode.classList.add('target-key')
    if (info.shift) {
      kbGrid.querySelector('[data-key-code="SHIFT_L"]')?.classList.add('target-key')
      kbGrid.querySelector('[data-key-code="SHIFT_R"]')?.classList.add('target-key')
    }
  }

  function flashPhysicalKey(ch, ok) {
    if (!state.kbOn || !ch) return
    const map = state.kbLayout === 'hi' ? HI_KEY_MAP : EN_KEY_MAP
    const mapped = map.get(ch) || map.get([...ch][0]) || EN_KEY_MAP.get(ch)
    const keyCode = mapped ? mapped.code : ch === ' ' ? 'SPACE' : ch.length === 1 ? ch.toLowerCase() : ''
    if (!keyCode) return
    const node = kbGrid.querySelector(`[data-key-code="${CSS.escape(keyCode)}"]`)
    if (!node) return
    const cls = ok ? 'hit-ok' : 'hit-bad'
    node.classList.add(cls)
    setTimeout(() => node.classList.remove(cls), 140)
  }

  // ---------------------------------------------------------------------------
  // Prompt Rendering
  // ---------------------------------------------------------------------------
  let promptSpans = []
  function mountPromptSpans() {
    const tG = state.targetGraphemes
    const frag = document.createDocumentFragment()
    promptSpans = tG.map(ch => {
      const s = document.createElement('span')
      s.textContent = ch
      s.className = 'ch-rem'
      frag.append(s)
      return s
    })
    displayEl.replaceChildren(frag)
    displayEl.scrollTop = 0
  }

  function updatePromptClasses(yG) {
    const tG = state.targetGraphemes
    const curIdx = yG.length
    let activeSpan = null

    for (let i = 0; i < promptSpans.length; i++) {
      let cls = 'ch-rem'
      if (i < yG.length) {
        if (yG[i] === tG[i]) {
          cls = 'ch-ok'
        } else if (i === yG.length - 1 && tG[i].startsWith(yG[i]) && yG[i].length < tG[i].length) {
          cls = 'ch-partial'
        } else {
          cls = 'ch-bad'
        }
      } else if (i === curIdx && !state.finished) {
        cls = 'ch-cur'
        activeSpan = promptSpans[i]
      }
      if (promptSpans[i].className !== cls) {
        promptSpans[i].className = cls
      }
    }

    if (activeSpan) {
      const top = activeSpan.offsetTop
      const lineBottom = top + activeSpan.offsetHeight
      const viewTop = displayEl.scrollTop
      const viewHeight = displayEl.clientHeight
      if (lineBottom > viewTop + viewHeight - 36 || top < viewTop + 12) {
        displayEl.scrollTop = Math.max(0, top - Math.round(viewHeight * 0.32))
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Control Bar Rendering
  // ---------------------------------------------------------------------------
  function renderControls() {
    // Top category pills
    document.querySelectorAll('[data-cat]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.cat === state.category))
    })

    // Utility toggle states
    studio.classList.toggle('focus-dark', state.darkFocus)
    byId('btnSound').setAttribute('aria-pressed', String(state.soundOn))
    byId('btnSound').textContent = state.soundOn ? 'Sound: On' : 'Sound: Off'
    byId('btnKb').setAttribute('aria-pressed', String(state.kbOn))
    byId('btnKb').textContent = state.kbOn ? 'Keyboard: On' : 'Keyboard: Off'
    byId('btnDark').setAttribute('aria-pressed', String(state.darkFocus))
    byId('btnDark').textContent = state.darkFocus ? 'Focus: Dark' : 'Focus: Light'
    kbPanel.hidden = !state.kbOn

    // Custom drawer visibility
    customDrawer.hidden = state.category !== 'custom'

    // Script font classes
    const script = activeScript()
    displayEl.classList.toggle('script-hindi', script === 'hi')
    inputEl.classList.toggle('script-hindi', script === 'hi')
    displayEl.classList.toggle('script-hinglish', state.category === 'hinglish')
    inputEl.classList.toggle('script-hinglish', state.category === 'hinglish')
    displayEl.classList.toggle(
      'script-prose',
      state.category === 'english' && (state.enSub === 'quotes' || state.enSub === 'govt')
    )
    inputEl.classList.toggle(
      'script-prose',
      state.category === 'english' && (state.enSub === 'quotes' || state.enSub === 'govt')
    )

    // Contextual sub-controls
    subBarEl.replaceChildren()
    ruleStripEl.hidden = true
    ruleStripEl.className = 'tt-rule-strip'

    if (state.category === 'exam') {
      const examGrp = makeEl('div', '', 'tt-group')
      examGrp.append(makeEl('span', 'Exam', 'tt-group-label'))
      for (const [id, cfg] of Object.entries(EXAMS)) {
        const b = makeEl('button', cfg.short, 'tt-pill exam-pill')
        b.type = 'button'
        b.setAttribute('aria-pressed', String(state.examId === id))
        b.onclick = () => {
          state.examId = id
          if (!cfg.languages.includes(state.examLang)) state.examLang = cfg.languages[0]
          state.kbLayout = state.examLang === 'hi' ? 'hi' : 'en'
          savePrefs()
          buildKeyboardDOM()
          restartTest(true)
        }
        examGrp.append(b)
      }
      subBarEl.append(examGrp)

      const exam = EXAMS[state.examId]
      const langGrp = makeEl('div', '', 'tt-group')
      langGrp.append(makeEl('span', 'Language', 'tt-group-label'))
      for (const lc of exam.languages) {
        const b = makeEl('button', lc === 'hi' ? 'Hindi Unicode' : 'English', 'tt-pill')
        b.type = 'button'
        b.setAttribute('aria-pressed', String(state.examLang === lc))
        b.onclick = () => {
          state.examLang = lc
          state.kbLayout = lc === 'hi' ? 'hi' : 'en'
          savePrefs()
          buildKeyboardDOM()
          restartTest(true)
        }
        langGrp.append(b)
      }
      subBarEl.append(langGrp)

      const durGrp = makeEl('div', '', 'tt-group')
      durGrp.append(makeEl('span', 'Duration', 'tt-group-label'))
      const offBtn = makeEl('button', `Official (${exam.officialSec / 60}m)`, 'tt-pill')
      offBtn.type = 'button'
      offBtn.setAttribute('aria-pressed', String(!state.examTrial1m))
      offBtn.onclick = () => {
        state.examTrial1m = false
        restartTest(true)
      }
      const trialBtn = makeEl('button', 'Quick 1m Trial', 'tt-pill')
      trialBtn.type = 'button'
      trialBtn.setAttribute('aria-pressed', String(state.examTrial1m))
      trialBtn.onclick = () => {
        state.examTrial1m = true
        restartTest(true)
      }
      durGrp.append(offBtn, trialBtn)
      subBarEl.append(durGrp)

      // Authentic Exam Rule Strip
      ruleStripEl.hidden = false
      if (!exam.backspace) ruleStripEl.classList.add('danger')
      ruleStripEl.replaceChildren()
      const left = makeEl('div')
      left.append(makeEl('strong', `${exam.name} Rules: `), document.createTextNode(exam.ruleSummary[state.examLang]))
      const tags = makeEl('div', '', 'tt-rule-tags')
      tags.append(
        makeEl('span', `Target: ${exam.targetWpm[state.examLang]} WPM`, 'tt-tag'),
        makeEl('span', `${exam.targetKdph[state.examLang].toLocaleString('en-IN')} KDPH`, 'tt-tag'),
        makeEl('span', exam.backspace ? 'Backspace: ON' : 'Backspace: DISABLED', `tt-tag ${exam.backspace ? 'on' : 'off'}`),
        makeEl('span', 'Paste: Blocked', 'tt-tag')
      )
      ruleStripEl.append(left, tags)
      return
    }

    if (state.category === 'english') {
      const subGrp = makeEl('div', '', 'tt-group')
      subGrp.append(makeEl('span', 'Pack', 'tt-group-label'))
      const packs = [
        ['common', 'Common Words'],
        ['code', 'Tech & Code'],
        ['numbers', 'Numbers & Symbols'],
        ['quotes', 'Classic Quotes'],
        ['govt', 'Govt Exam Passages']
      ]
      for (const [id, lbl] of packs) {
        const b = makeEl('button', lbl, 'tt-pill')
        b.type = 'button'
        b.setAttribute('aria-pressed', String(state.enSub === id))
        b.onclick = () => {
          state.enSub = id
          state.isWeakDrill = false
          restartTest(true)
        }
        subGrp.append(b)
      }
      subBarEl.append(subGrp)
    } else if (state.category === 'hindi') {
      const subGrp = makeEl('div', '', 'tt-group')
      subGrp.append(makeEl('span', 'Topic', 'tt-group-label'))
      const packs = [
        ['exam', 'SSC / CPCT Exam'],
        ['civic', 'Civic & Admin'],
        ['news', 'News & Society']
      ]
      for (const [id, lbl] of packs) {
        const b = makeEl('button', lbl, 'tt-pill')
        b.type = 'button'
        b.setAttribute('aria-pressed', String(state.hiSub === id))
        b.onclick = () => {
          state.hiSub = id
          state.isWeakDrill = false
          restartTest(true)
        }
        subGrp.append(b)
      }
      subBarEl.append(subGrp)

      ruleStripEl.hidden = false
      ruleStripEl.classList.add('warn')
      ruleStripEl.replaceChildren(
        makeEl(
          'div',
          'Hindi Unicode tip: Switch your OS keyboard to Hindi Inscript (Mangal) or Hindi Phonetic/IME. The virtual keyboard below shows the exact Inscript key & Shift guide for every character.'
        )
      )
    }

    // Practice Mode (Time / Words / Passage)
    const modeGrp = makeEl('div', '', 'tt-group')
    modeGrp.append(makeEl('span', 'Mode', 'tt-group-label'))
    for (const [id, lbl] of [
      ['time', 'Time'],
      ['words', 'Words'],
      ['passage', 'Passage / Quote']
    ]) {
      const b = makeEl('button', lbl, 'tt-pill')
      b.type = 'button'
      b.setAttribute('aria-pressed', String(state.practiceMode === id))
      b.onclick = () => {
        state.practiceMode = id
        state.isWeakDrill = false
        restartTest(true)
      }
      modeGrp.append(b)
    }
    subBarEl.append(modeGrp)

    if (state.practiceMode === 'time') {
      const durGrp = makeEl('div', '', 'tt-group')
      for (const sec of [15, 30, 60, 120, 300, 600]) {
        const lbl = sec >= 60 ? `${sec / 60}m` : `${sec}s`
        const b = makeEl('button', lbl, 'tt-pill')
        b.type = 'button'
        b.setAttribute('aria-pressed', String(state.durationSec === sec))
        b.onclick = () => {
          state.durationSec = sec
          state.isWeakDrill = false
          restartTest(true)
        }
        durGrp.append(b)
      }
      const cInp = document.createElement('input')
      cInp.type = 'number'
      cInp.min = '10'
      cInp.max = '1800'
      cInp.className = 'tt-custom-dur'
      cInp.placeholder = 'Sec'
      cInp.ariaLabel = 'Custom duration in seconds'
      cInp.value = [15, 30, 60, 120, 300, 600].includes(state.durationSec) ? '' : String(state.durationSec)
      cInp.onchange = () => {
        const v = Math.max(10, Math.min(1800, Math.round(Number(cInp.value) || 60)))
        state.durationSec = v
        cInp.value = String(v)
        restartTest(true)
      }
      durGrp.append(cInp)
      subBarEl.append(durGrp)
    } else if (state.practiceMode === 'words') {
      const wGrp = makeEl('div', '', 'tt-group')
      for (const wc of [25, 50, 100]) {
        const b = makeEl('button', `${wc} words`, 'tt-pill')
        b.type = 'button'
        b.setAttribute('aria-pressed', String(state.wordCount === wc))
        b.onclick = () => {
          state.wordCount = wc
          state.isWeakDrill = false
          restartTest(true)
        }
        wGrp.append(b)
      }
      subBarEl.append(wGrp)
    }
  }

  // ---------------------------------------------------------------------------
  // Live Stats & Timers
  // ---------------------------------------------------------------------------
  function updateMetricDOM(m, sec) {
    mWpm.textContent = String(m.netWpm)
    mRaw.textContent = String(m.rawWpm)
    mKdph.textContent = m.kdph.toLocaleString('en-IN')
    mAcc.textContent = m.accuracy + '%'
    mCons.textContent = m.consistency + '%'
    mErr.textContent = `${m.wrongG} / ${state.backspaceCount}`

    const dur = effectiveDuration()
    if (dur > 0) {
      const rem = state.startedAt ? Math.max(0, dur - sec) : dur
      mTime.textContent = fmtClock(rem)
      const pct = state.startedAt ? Math.min(100, (sec / dur) * 100) : 0
      progressFill.style.width = `${pct}%`
    } else {
      mTime.textContent = fmtClock(sec)
      const pct = state.targetGraphemes.length
        ? Math.min(100, (m.typedGraphemes.length / state.targetGraphemes.length) * 100)
        : 0
      progressFill.style.width = `${pct}%`
    }
  }

  function recordTimelineSample(sec) {
    const wholeSec = Math.floor(sec)
    if (wholeSec <= state.lastSampleSec || wholeSec < 1) return
    const m = computeLiveMetrics(inputEl.value, sec)
    state.timeline.push({
      t: wholeSec,
      netWpm: m.netWpm,
      rawWpm: m.rawWpm,
      errors: state.secErrors
    })
    state.secErrors = 0
    state.lastSampleSec = wholeSec
  }

  function startTimers() {
    clearInterval(state.timerId)
    const dur = effectiveDuration()
    state.timerId = setInterval(() => {
      if (state.finished || !state.startedAt) return
      const sec = elapsedSeconds()
      recordTimelineSample(sec)
      const m = computeLiveMetrics(inputEl.value, sec)
      updateMetricDOM(m, sec)
      if (dur > 0 && sec >= dur) {
        finishTest(dur)
      }
    }, 200)
  }

  // ---------------------------------------------------------------------------
  // End-of-Test SVG Chart
  // ---------------------------------------------------------------------------
  function buildSpeedChartSVG(samples, targetWpmLine) {
    const ns = 'http://www.w3.org/2000/svg'
    const svg = document.createElementNS(ns, 'svg')
    const W = 600
    const H = 220
    const padL = 44
    const padR = 16
    const padT = 18
    const padB = 34
    const plotW = W - padL - padR
    const plotH = H - padT - padB
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`)
    svg.setAttribute('role', 'img')
    svg.setAttribute('aria-label', 'Net WPM and Raw WPM over time chart')

    const pts = samples.length
      ? samples
      : [{ t: 1, netWpm: state.lastResult?.netWpm || 0, rawWpm: state.lastResult?.rawWpm || 0, errors: state.lastResult?.errors || 0 }]

    const maxVal = Math.max(
      40,
      targetWpmLine ? targetWpmLine + 10 : 0,
      ...pts.map(p => Math.max(p.netWpm, p.rawWpm))
    )
    const yMax = Math.ceil(maxVal / 10) * 10
    const maxT = Math.max(2, pts[pts.length - 1].t)
    const xOf = t => (pts.length === 1 ? padL + plotW / 2 : padL + ((t - pts[0].t) / Math.max(1, maxT - pts[0].t)) * plotW)
    const yOf = v => padT + plotH - (Math.max(0, v) / yMax) * plotH

    const gridColor = state.darkFocus ? '#2a3a5c' : '#dde6f3'
    const textColor = state.darkFocus ? '#9fb0ce' : '#4d5d74'
    const netColor = state.darkFocus ? '#a78bfa' : '#703cd2'
    const rawColor = state.darkFocus ? '#60a5fa' : '#1559ed'
    const errColor = state.darkFocus ? '#f87171' : '#dc2626'

    // Horizontal gridlines
    for (let i = 0; i <= 4; i++) {
      const val = Math.round((yMax / 4) * i)
      const y = yOf(val)
      const line = document.createElementNS(ns, 'line')
      line.setAttribute('x1', String(padL))
      line.setAttribute('x2', String(W - padR))
      line.setAttribute('y1', String(y))
      line.setAttribute('y2', String(y))
      line.setAttribute('stroke', gridColor)
      line.setAttribute('stroke-width', '1')
      svg.append(line)

      const lbl = document.createElementNS(ns, 'text')
      lbl.setAttribute('x', String(padL - 8))
      lbl.setAttribute('y', String(y + 4))
      lbl.setAttribute('text-anchor', 'end')
      lbl.setAttribute('font-size', '11')
      lbl.setAttribute('fill', textColor)
      lbl.textContent = String(val)
      svg.append(lbl)
    }

    // X-axis tick labels
    const tickCount = Math.min(6, pts.length)
    for (let i = 0; i < tickCount; i++) {
      const idx = tickCount === 1 ? 0 : Math.round((i / (tickCount - 1)) * (pts.length - 1))
      const p = pts[idx]
      const x = xOf(p.t)
      const lbl = document.createElementNS(ns, 'text')
      lbl.setAttribute('x', String(x))
      lbl.setAttribute('y', String(H - 10))
      lbl.setAttribute('text-anchor', 'middle')
      lbl.setAttribute('font-size', '11')
      lbl.setAttribute('fill', textColor)
      lbl.textContent = `${p.t}s`
      svg.append(lbl)
    }

    // Optional Exam Target WPM reference line
    if (targetWpmLine && targetWpmLine <= yMax) {
      const ty = yOf(targetWpmLine)
      const tLine = document.createElementNS(ns, 'line')
      tLine.setAttribute('x1', String(padL))
      tLine.setAttribute('x2', String(W - padR))
      tLine.setAttribute('y1', String(ty))
      tLine.setAttribute('y2', String(ty))
      tLine.setAttribute('stroke', '#10b981')
      tLine.setAttribute('stroke-dasharray', '6 4')
      tLine.setAttribute('stroke-width', '1.5')
      svg.append(tLine)

      const tLbl = document.createElementNS(ns, 'text')
      tLbl.setAttribute('x', String(W - padR))
      tLbl.setAttribute('y', String(Math.max(12, ty - 5)))
      tLbl.setAttribute('text-anchor', 'end')
      tLbl.setAttribute('font-size', '10.5')
      tLbl.setAttribute('font-weight', '700')
      tLbl.setAttribute('fill', '#10b981')
      tLbl.textContent = `Target ${targetWpmLine} WPM`
      svg.append(tLbl)
    }

    if (pts.length >= 2) {
      // Area fill under Net WPM
      const areaD =
        `M ${xOf(pts[0].t)} ${padT + plotH} ` +
        pts.map(p => `L ${xOf(p.t)} ${yOf(p.netWpm)}`).join(' ') +
        ` L ${xOf(pts[pts.length - 1].t)} ${padT + plotH} Z`
      const area = document.createElementNS(ns, 'path')
      area.setAttribute('d', areaD)
      area.setAttribute('fill', netColor)
      area.setAttribute('fill-opacity', state.darkFocus ? '0.18' : '0.11')
      svg.append(area)

      // Raw WPM dashed path
      const rawPath = document.createElementNS(ns, 'path')
      rawPath.setAttribute('d', pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.t)} ${yOf(p.rawWpm)}`).join(' '))
      rawPath.setAttribute('fill', 'none')
      rawPath.setAttribute('stroke', rawColor)
      rawPath.setAttribute('stroke-width', '2')
      rawPath.setAttribute('stroke-dasharray', '5 4')
      svg.append(rawPath)

      // Net WPM solid path
      const netPath = document.createElementNS(ns, 'path')
      netPath.setAttribute('d', pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.t)} ${yOf(p.netWpm)}`).join(' '))
      netPath.setAttribute('fill', 'none')
      netPath.setAttribute('stroke', netColor)
      netPath.setAttribute('stroke-width', '2.8')
      netPath.setAttribute('stroke-linecap', 'round')
      netPath.setAttribute('stroke-linejoin', 'round')
      svg.append(netPath)
    }

    // Dots & Error markers
    for (const p of pts) {
      const cx = xOf(p.t)
      const cy = yOf(p.netWpm)
      const dot = document.createElementNS(ns, 'circle')
      dot.setAttribute('cx', String(cx))
      dot.setAttribute('cy', String(cy))
      dot.setAttribute('r', '2.8')
      dot.setAttribute('fill', netColor)
      const title = document.createElementNS(ns, 'title')
      title.textContent = `${p.t}s · Net ${p.netWpm} WPM · Raw ${p.rawWpm} WPM · Errors: ${p.errors}`
      dot.append(title)
      svg.append(dot)

      if (p.errors > 0) {
        const ex = document.createElementNS(ns, 'text')
        ex.setAttribute('x', String(cx))
        ex.setAttribute('y', String(Math.max(12, cy - 8)))
        ex.setAttribute('text-anchor', 'middle')
        ex.setAttribute('font-size', '12')
        ex.setAttribute('font-weight', '800')
        ex.setAttribute('fill', errColor)
        ex.textContent = '×'
        const eTitle = document.createElementNS(ns, 'title')
        eTitle.textContent = `${p.errors} error(s) around ${p.t}s`
        ex.append(eTitle)
        svg.append(ex)
      }
    }
    return svg
  }

  // ---------------------------------------------------------------------------
  // Weak Key Tracker
  // ---------------------------------------------------------------------------
  function mergeWeakKeys() {
    const store = loadJsonStorage(WEAK_KEY, {})
    for (const [k, miss] of Object.entries(state.sessionMissed)) {
      if (!store[k]) store[k] = { miss: 0, seen: 0 }
      store[k].miss += miss
    }
    for (const [k, seen] of Object.entries(state.sessionSeen)) {
      if (!store[k]) store[k] = { miss: 0, seen: 0 }
      store[k].seen += seen
    }
    saveJsonStorage(WEAK_KEY, store)
    return store
  }

  function topWeakKeys(sourceObj, limit = 8) {
    const entries = Object.entries(sourceObj)
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
    return entries.map(([ch, miss]) => ({
      ch,
      miss,
      seen: state.sessionSeen[ch] || miss
    }))
  }

  // ---------------------------------------------------------------------------
  // Finish Test & Render Results
  // ---------------------------------------------------------------------------
  function modeLabel() {
    if (state.isWeakDrill) return 'Weak Keys Drill'
    if (state.category === 'exam') {
      return `${EXAMS[state.examId].short}${state.examTrial1m ? ' (1m Trial)' : ''}`
    }
    if (state.category === 'custom') return 'Custom Text'
    if (state.practiceMode === 'time') return `Time ${fmtClock(state.durationSec)}`
    if (state.practiceMode === 'words') return `${state.wordCount} Words`
    return 'Passage / Quote'
  }

  function scriptLabel() {
    if (state.category === 'hindi') return 'Hindi Unicode'
    if (state.category === 'hinglish') return 'Hinglish'
    if (state.category === 'exam') return state.examLang === 'hi' ? 'Hindi Unicode' : 'English'
    if (state.category === 'custom') return /[\u0900-\u097F]/.test(state.targetText) ? 'Hindi Unicode' : 'English'
    const map = {
      common: 'English · Words',
      code: 'English · Code',
      numbers: 'English · Numbers',
      quotes: 'English · Quotes',
      govt: 'English · Govt'
    }
    return map[state.enSub] || 'English'
  }

  function finishTest(forcedSec = 0) {
    if (state.finished) return
    state.finished = true
    clearInterval(state.timerId)
    inputEl.disabled = true

    const sec = forcedSec > 0 ? forcedSec : elapsedSeconds()
    recordTimelineSample(sec)
    const m = computeLiveMetrics(inputEl.value, sec)
    updatePromptClasses(m.typedGraphemes)

    let verdict = null
    let rrb = null
    let effectiveNetWpm = m.netWpm
    let targetWpmRef = 0

    if (state.category === 'exam') {
      const exam = EXAMS[state.examId]
      targetWpmRef = exam.targetWpm[state.examLang]
      const targetKdph = exam.targetKdph[state.examLang]

      if (state.examId === 'rrb-ntpc') {
        rrb = computeRrbEvaluation(state.targetText, inputEl.value, sec)
        effectiveNetWpm = rrb.netWpm
        const passed = rrb.netWpm >= targetWpmRef
        verdict = {
          passed,
          label: passed ? 'PASS' : 'FAIL',
          detail: `Actual ${rrb.netWpm} Net WPM vs ${targetWpmRef} WPM target (5% grace, 10-word penalty per extra mistake).`,
          targetWpm: targetWpmRef,
          targetKdph
        }
      } else if (state.examId === 'ssc-cgl') {
        const passed = m.kdph >= targetKdph
        verdict = {
          passed,
          label: passed ? 'PASS' : 'FAIL',
          detail: `Actual ${m.kdph.toLocaleString('en-IN')} KDPH (${m.netWpm} WPM) vs ${targetKdph.toLocaleString('en-IN')} KDPH target.`,
          targetWpm: targetWpmRef,
          targetKdph
        }
      } else {
        const passed = m.netWpm >= targetWpmRef && m.kdph >= targetKdph
        verdict = {
          passed,
          label: passed ? 'PASS' : 'FAIL',
          detail: `Actual ${m.netWpm} Net WPM (${m.kdph.toLocaleString('en-IN')} KDPH) vs ${targetWpmRef} WPM / ${targetKdph.toLocaleString('en-IN')} KDPH target.`,
          targetWpm: targetWpmRef,
          targetKdph
        }
      }
    }

    updateMetricDOM({ ...m, netWpm: effectiveNetWpm }, sec)
    playKeySound('done')

    const weakList = topWeakKeys(state.sessionMissed, 8)
    mergeWeakKeys()

    const result = {
      id: Date.now(),
      date: new Date().toISOString(),
      category: state.category,
      script: scriptLabel(),
      mode: modeLabel(),
      examId: state.category === 'exam' ? state.examId : null,
      netWpm: effectiveNetWpm,
      rawWpm: m.rawWpm,
      kdph: m.kdph,
      accuracy: m.accuracy,
      consistency: m.consistency,
      errors: m.wrongG,
      backspaces: state.backspaceCount,
      elapsedSec: Math.round(sec),
      verdict,
      rrb,
      targetWpmRef,
      weakList,
      timeline: state.timeline.slice()
    }
    state.lastResult = result

    // Save personal bests (keeps Play homepage scoreboard seamlessly synced!)
    setBestMax('typing-sprint-wpm', effectiveNetWpm)
    setBestMax('typing-test-wpm', effectiveNetWpm)
    setBestMax('typing-test-kdph', m.kdph)
    if (activeScript() === 'hi') setBestMax('typing-test-hindi-wpm', effectiveNetWpm)
    else setBestMax('typing-test-english-wpm', effectiveNetWpm)

    // Save history (max 50 entries)
    const hist = loadJsonStorage(HISTORY_KEY, [])
    hist.unshift({
      id: result.id,
      date: result.date,
      category: result.category,
      script: result.script,
      mode: result.mode,
      netWpm: result.netWpm,
      rawWpm: result.rawWpm,
      kdph: result.kdph,
      accuracy: result.accuracy,
      consistency: result.consistency,
      errors: result.errors,
      verdict: verdict ? verdict.label : null
    })
    saveJsonStorage(HISTORY_KEY, hist.slice(0, 50))

    renderResultsPanel(result)
    renderHistorySection()
    setStatus(
      `Test complete! ${result.netWpm} Net WPM · ${result.kdph.toLocaleString('en-IN')} KDPH · ${result.accuracy}% accuracy · ${result.consistency}% consistency.${verdict ? ' Result: ' + verdict.label + '.' : ''}`
    )
  }

  function renderResultsPanel(r) {
    resultsEl.hidden = false
    resultsEl.replaceChildren()

    // Verdict banner (for exam simulators)
    if (r.verdict) {
      const vb = makeEl('div', '', `tt-verdict ${r.verdict.passed ? 'pass' : 'fail'}`)
      const left = makeEl('div')
      left.append(
        makeEl('div', `${r.verdict.passed ? '✓ QUALIFIED — PASS' : '✕ BELOW TARGET — FAIL'} · ${r.mode}`, 'tt-verdict-badge'),
        makeEl('div', r.verdict.detail, 'tt-verdict-detail'),
        makeEl('div', 'Disclaimer: Rules reflect standard published exam formats. Always verify against your latest official notification.', 'tt-verdict-note')
      )
      vb.append(left)
      resultsEl.append(vb)
    }

    // RRB NTPC Exact Formula Breakdown
    if (r.rrb) {
      const rCard = makeEl('div', '', 'tt-card')
      rCard.append(makeEl('h3', 'RRB NTPC (CBTST) Official Penalty Breakdown'))
      const rg = makeEl('div', '', 'tt-rrb-grid')
      const cells = [
        ['Total Typed Words', r.rrb.totalTypedWords],
        ['Full Mistakes', r.rrb.fullMistakes],
        ['Half Mistakes (×0.5)', r.rrb.halfMistakes],
        ['Effective Mistakes', r.rrb.mistakes],
        ['5% Grace Ignored', r.rrb.grace],
        ['Extra Mistakes', r.rrb.extraMistakes],
        ['Deduction (×10)', r.rrb.deduction],
        ['Net Words', r.rrb.netWords],
        ['Final Net WPM', r.rrb.netWpm]
      ]
      for (const [label, val] of cells) {
        const c = makeEl('div', '', 'tt-rrb-cell')
        c.append(document.createTextNode(label), makeEl('strong', String(val)))
        rg.append(c)
      }
      rCard.append(rg)
      resultsEl.append(rCard)
    }

    // Results 2-col grid: SVG Chart + Weak Keys
    const grid = makeEl('div', '', 'tt-results-grid')

    const chartCard = makeEl('div', '', 'tt-card tt-chart-wrap')
    const chHead = makeEl('h3')
    chHead.append(makeEl('span', 'WPM Speed & Error Timeline'))
    const leg = makeEl('span', '', 'tt-legend')
    const i1 = makeEl('i')
    i1.style.background = state.darkFocus ? '#a78bfa' : '#703cd2'
    const i2 = makeEl('i')
    i2.style.background = state.darkFocus ? '#60a5fa' : '#1559ed'
    const i3 = makeEl('i')
    i3.style.background = state.darkFocus ? '#f87171' : '#dc2626'
    leg.append(i1, 'Net', document.createTextNode('  '), i2, 'Raw', document.createTextNode('  '), i3, 'Errors')
    chHead.append(leg)
    chartCard.append(chHead, buildSpeedChartSVG(r.timeline, r.targetWpmRef))
    grid.append(chartCard)

    const weakCard = makeEl('div', '', 'tt-card')
    weakCard.append(makeEl('h3', 'Weak Keys & Missed Characters'))
    if (r.weakList.length) {
      const wl = makeEl('div', '', 'tt-weak-list')
      const isHi = r.script.includes('Hindi')
      for (const item of r.weakList) {
        const chip = makeEl('span', '', `tt-weak-chip${isHi ? ' hindi-chip' : ''}`)
        const keyLabel = item.ch === ' ' ? 'Space' : item.ch
        chip.append(makeEl('b', keyLabel), makeEl('span', `${item.miss}× missed`))
        wl.append(chip)
      }
      weakCard.append(wl)
      const drillBtn = makeEl('button', 'Practice Weak Keys', 'tt-btn primary')
      drillBtn.type = 'button'
      drillBtn.onclick = () => {
        state.isWeakDrill = true
        state.weakDrillChars = r.weakList.map(w => w.ch)
        restartTest(false)
      }
      weakCard.append(drillBtn)
    } else {
      weakCard.append(makeEl('p', 'Clean run — zero missed keys recorded in this test! Keep up the rhythm.', 'tt-section-lead'))
    }
    grid.append(weakCard)
    resultsEl.append(grid)

    // Certificate PNG Export & Share Row
    const certRow = makeEl('div', '', 'tt-cert-row')
    const nameLbl = makeEl('label', 'Candidate name (optional, for PNG Score Card / Certificate)')
    const nameInput = document.createElement('input')
    nameInput.type = 'text'
    nameInput.id = 'certName'
    nameInput.maxLength = 48
    nameInput.placeholder = 'e.g. Aarav Sharma'
    nameLbl.append(nameInput)

    const dlBtn = makeEl('button', 'Download Score Card PNG', 'tt-btn primary')
    dlBtn.type = 'button'
    dlBtn.onclick = () => downloadScoreCardPNG(r, nameInput.value.trim())

    const shareBtn = makeEl('button', 'Copy / Share Result', 'tt-btn')
    shareBtn.type = 'button'
    shareBtn.onclick = () => shareResult(r)

    const retryBtn = makeEl('button', 'New Test (Tab)', 'tt-btn')
    retryBtn.type = 'button'
    retryBtn.onclick = () => {
      state.isWeakDrill = false
      restartTest(false)
    }

    certRow.append(nameLbl, dlBtn, shareBtn, retryBtn)
    resultsEl.append(certRow)
  }

  // ---------------------------------------------------------------------------
  // Canvas PNG Score Card / Practice Certificate Export
  // ---------------------------------------------------------------------------
  function downloadScoreCardPNG(r, candidateName) {
    const c = document.createElement('canvas')
    c.width = 1200
    c.height = 675
    const ctx = c.getContext('2d')

    // Soft light SaaS gradient background
    const bg = ctx.createLinearGradient(0, 0, 1200, 675)
    bg.addColorStop(0, '#f6f9ff')
    bg.addColorStop(1, '#ede6fb')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 1200, 675)

    // Outer white certificate card
    ctx.fillStyle = '#ffffff'
    roundRect(ctx, 48, 44, 1104, 587, 28)
    ctx.fill()
    ctx.strokeStyle = '#d6e0ee'
    ctx.lineWidth = 2
    ctx.stroke()

    // Top accent bar
    const bar = ctx.createLinearGradient(48, 44, 1152, 44)
    bar.addColorStop(0, '#703cd2')
    bar.addColorStop(1, '#1559ed')
    ctx.fillStyle = bar
    roundRectTop(ctx, 48, 44, 1104, 14, 28)
    ctx.fill()

    // Branding
    ctx.fillStyle = '#703cd2'
    ctx.font = '800 22px Manrope, Inter, Arial, sans-serif'
    ctx.fillText('SHREEDESK PLAY  ·  TYPING TEST STUDIO', 96, 116)

    ctx.fillStyle = '#4d5d74'
    ctx.font = '600 18px Inter, Arial, sans-serif'
    const dateStr = new Date(r.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    ctx.textAlign = 'right'
    ctx.fillText(dateStr, 1104, 116)
    ctx.textAlign = 'left'

    // Main title
    ctx.fillStyle = '#0c1933'
    ctx.font = '800 44px Manrope, Inter, Arial, sans-serif'
    ctx.fillText(r.verdict ? `${r.mode} Practice Certificate` : 'Typing Speed Score Card', 96, 180)

    // Candidate line
    ctx.fillStyle = '#4d5d74'
    ctx.font = '600 22px Inter, Arial, sans-serif'
    const subtitle = candidateName
      ? `Awarded to  ${candidateName}  ·  ${r.script}  ·  ${r.mode}`
      : `Mode: ${r.mode}  ·  Script: ${r.script}  ·  Duration: ${fmtClock(r.elapsedSec)}`
    ctx.fillText(subtitle, 96, 224)

    // Verdict pill if exam mode
    if (r.verdict) {
      const isPass = r.verdict.passed
      ctx.fillStyle = isPass ? '#e6f8f1' : '#fee2e2'
      ctx.strokeStyle = isPass ? '#10b981' : '#ef4444'
      ctx.lineWidth = 2
      roundRect(ctx, 880, 146, 224, 54, 27)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = isPass ? '#046c4e' : '#b91c1c'
      ctx.font = '800 24px Manrope, Inter, Arial, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(isPass ? '✓ PASS' : '✕ FAIL', 992, 181)
      ctx.textAlign = 'left'
    }

    // 5 Big Stat Boxes
    const stats = [
      ['NET WPM', String(r.netWpm), '#703cd2'],
      ['RAW WPM', String(r.rawWpm), '#1559ed'],
      ['KDPH', r.kdph.toLocaleString('en-IN'), '#0c1933'],
      ['ACCURACY', `${r.accuracy}%`, '#046c4e'],
      ['CONSISTENCY', `${r.consistency}%`, '#0c1933']
    ]
    const boxW = 190
    const gap = 14
    stats.forEach(([lbl, val, col], idx) => {
      const x = 96 + idx * (boxW + gap)
      const y = 276
      ctx.fillStyle = '#f6f9ff'
      ctx.strokeStyle = '#e0e7f1'
      ctx.lineWidth = 1.5
      roundRect(ctx, x, y, boxW, 138, 18)
      ctx.fill()
      ctx.stroke()

      ctx.fillStyle = '#4d5d74'
      ctx.font = '700 15px Inter, Arial, sans-serif'
      ctx.fillText(lbl, x + 20, y + 40)

      ctx.fillStyle = col
      ctx.font = '800 42px Manrope, Inter, Arial, sans-serif'
      ctx.fillText(val, x + 20, y + 100)
    })

    // Secondary detail row
    ctx.fillStyle = '#4d5d74'
    ctx.font = '600 19px Inter, Arial, sans-serif'
    ctx.fillText(
      `Errors: ${r.errors}   ·   Backspaces: ${r.backspaces}   ·   Elapsed: ${fmtClock(r.elapsedSec)}`,
      96,
      476
    )
    if (r.verdict) {
      ctx.fillStyle = '#0c1933'
      ctx.font = '600 18px Inter, Arial, sans-serif'
      ctx.fillText(r.verdict.detail, 96, 514)
    }

    // Footer line
    ctx.strokeStyle = '#e0e7f1'
    ctx.beginPath()
    ctx.moveTo(96, 554)
    ctx.lineTo(1104, 554)
    ctx.stroke()

    ctx.fillStyle = '#4d5d74'
    ctx.font = '600 16px Inter, Arial, sans-serif'
    ctx.fillText('Generated privately in browser  ·  play.shreedesk.in/typing-test/', 96, 590)
    ctx.textAlign = 'right'
    ctx.fillText('Self-practice score card (not an official exam certificate)', 1104, 590)

    c.toBlob(blob => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `shreedesk-typing-${r.netWpm}wpm-${new Date(r.date).toISOString().slice(0, 10)}.png`
      document.body.append(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 40000)
      setStatus('Score card PNG downloaded.')
    }, 'image/png')
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.arcTo(x + w, y, x + w, y + h, r)
    ctx.arcTo(x + w, y + h, x, y + h, r)
    ctx.arcTo(x, y + h, x, y, r)
    ctx.arcTo(x, y, x + w, y, r)
    ctx.closePath()
  }

  function roundRectTop(ctx, x, y, w, h, r) {
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.arcTo(x + w, y, x + w, y + h, r)
    ctx.lineTo(x + w, y + h)
    ctx.lineTo(x, y + h)
    ctx.arcTo(x, y, x + w, y, r)
    ctx.closePath()
  }

  async function shareResult(r) {
    const lines = [
      `ShreeDesk Typing Test (${r.mode} · ${r.script})`,
      `Net WPM: ${r.netWpm} | Raw: ${r.rawWpm} | KDPH: ${r.kdph.toLocaleString('en-IN')}`,
      `Accuracy: ${r.accuracy}% | Consistency: ${r.consistency}%`,
      r.verdict ? `Verdict: ${r.verdict.label}` : '',
      'https://play.shreedesk.in/typing-test/'
    ].filter(Boolean)
    const text = lines.join('\n')
    try {
      if (navigator.share) {
        await navigator.share({ title: 'ShreeDesk Typing Test Result', text })
        return
      }
      await navigator.clipboard.writeText(text)
      setStatus('Result copied to clipboard!')
    } catch {
      try {
        await navigator.clipboard.writeText(text)
        setStatus('Result copied to clipboard!')
      } catch {
        setStatus('Could not copy automatically. Please copy from the score card.', true)
      }
    }
  }

  // ---------------------------------------------------------------------------
  // History & Personal Bests Rendering
  // ---------------------------------------------------------------------------
  function renderHistorySection() {
    const hist = loadJsonStorage(HISTORY_KEY, [])
    const pbBox = byId('ttPbCards')
    if (pbBox) {
      const enBest = hist.filter(h => h.script.includes('English')).reduce((mx, h) => Math.max(mx, h.netWpm), 0)
      const hiBest = hist.filter(h => h.script.includes('Hindi')).reduce((mx, h) => Math.max(mx, h.netWpm), 0)
      const kdphBest = hist.reduce((mx, h) => Math.max(mx, h.kdph || 0), 0)
      const examsPassed = hist.filter(h => h.verdict === 'PASS').length
      const items = [
        ['Best English WPM', enBest ? `${enBest} WPM` : '—'],
        ['Best Hindi WPM', hiBest ? `${hiBest} WPM` : '—'],
        ['Peak KDPH', kdphBest ? kdphBest.toLocaleString('en-IN') : '—'],
        ['Exams Passed', `${examsPassed}`],
        ['Tests Saved', `${hist.length}`]
      ]
      pbBox.replaceChildren(
        ...items.map(([lbl, val]) => {
          const d = makeEl('div', '', 'tt-pb-item')
          d.append(makeEl('small', lbl), makeEl('strong', val))
          return d
        })
      )
    }

    const filter = state.historyFilter
    const filtered = hist.filter(h => {
      if (filter === 'all') return true
      if (filter === 'english') return h.category === 'english'
      if (filter === 'hindi') return h.script.includes('Hindi')
      if (filter === 'hinglish') return h.category === 'hinglish'
      if (filter === 'exam') return h.category === 'exam'
      if (filter === 'custom') return h.category === 'custom'
      return true
    })

    const tbody = byId('ttHistoryBody')
    if (!tbody) return
    if (!filtered.length) {
      const tr = document.createElement('tr')
      const td = makeEl('td', hist.length ? 'No tests match this filter.' : 'No completed tests yet. Finish a run above to track your speed and exam readiness.')
      td.colSpan = 9
      tr.append(td)
      tbody.replaceChildren(tr)
      return
    }
    tbody.replaceChildren(
      ...filtered.slice(0, 25).map(h => {
        const tr = document.createElement('tr')
        const dateStr = new Date(h.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
        tr.append(
          makeEl('td', dateStr),
          makeEl('td', h.mode),
          makeEl('td', h.script),
          makeEl('td', `${h.netWpm}`),
          makeEl('td', `${h.rawWpm}`),
          makeEl('td', (h.kdph || 0).toLocaleString('en-IN')),
          makeEl('td', `${h.accuracy}%`),
          makeEl('td', `${h.consistency}%`)
        )
        const vTd = document.createElement('td')
        if (h.verdict === 'PASS') vTd.append(makeEl('span', 'PASS', 'tt-pill-pass'))
        else if (h.verdict === 'FAIL') vTd.append(makeEl('span', 'FAIL', 'tt-pill-fail'))
        else vTd.append(makeEl('span', 'Practice', 'tt-pill-neutral'))
        tr.append(vTd)
        return tr
      })
    )
  }

  // ---------------------------------------------------------------------------
  // Restart / Lifecycle
  // ---------------------------------------------------------------------------
  function setStatus(msg, isError = false) {
    statusEl.textContent = msg
    statusEl.className = isError ? 'tt-status error' : 'tt-status'
  }

  function restartTest(rebuildControls = false) {
    clearInterval(state.timerId)
    state.startedAt = 0
    state.finished = false
    state.composing = false
    state.backspaceCount = 0
    state.lastCommittedLen = 0
    state.lastCommittedText = ''
    state.lastSampleSec = 0
    state.timeline = []
    state.secErrors = 0
    state.sessionMissed = {}
    state.sessionSeen = {}
    state.prevTypedCount = 0
    state.lastResult = null

    if (rebuildControls) renderControls()

    state.targetText = normNFC(generateTargetText())
    state.targetGraphemes = splitGraphemes(state.targetText)
    inputEl.value = ''
    inputEl.disabled = false
    inputEl.placeholder =
      activeScript() === 'hi'
        ? 'हिन्दी यूनिकोड में टाइप करना शुरू करें… (Start typing to begin timer)'
        : 'Start typing here to begin the timer automatically…'
    resultsEl.hidden = true
    resultsEl.replaceChildren()
    progressFill.style.width = '0%'
    setStatus(state.isWeakDrill ? `Weak Keys Drill active: focusing on ${state.weakDrillChars.map(c => (c === ' ' ? 'Space' : c)).join(', ')}` : '')

    mountPromptSpans()
    updatePromptClasses([])
    const dur = effectiveDuration()
    updateMetricDOM({ typedGraphemes: [], wrongG: 0, accuracy: 100, rawWpm: 0, netWpm: 0, kdph: 0, consistency: 100 }, 0)
    if (dur === 0) mTime.textContent = '0s'
    highlightNextKey('')
  }

  // ---------------------------------------------------------------------------
  // Input & IME Composition Event Handling
  // ---------------------------------------------------------------------------
  function handleTypingUpdate() {
    if (state.finished) return

    const rawVal = normNFC(inputEl.value)
    // Hard guard for RRB NTPC Backspace disabled on soft keyboards / outside composition
    if (isBackspaceBlocked() && !state.composing && rawVal.length < state.lastCommittedLen) {
      inputEl.value = state.lastCommittedText || rawVal
      setStatus('Backspace is disabled in RRB NTPC (CBTST) mode.', true)
      return
    }
    if (!state.composing) {
      state.lastCommittedLen = rawVal.length
      state.lastCommittedText = rawVal
    }

    if (!state.startedAt && rawVal.length > 0) {
      state.startedAt = Date.now()
      startTimers()
    }

    const yG = splitGraphemes(rawVal)
    const tG = state.targetGraphemes

    // Track newly typed grapheme for weak keys & sound feedback
    if (yG.length > state.prevTypedCount && !state.composing) {
      const idx = yG.length - 1
      if (idx < tG.length) {
        const expected = tG[idx]
        const actual = yG[idx]
        const isPartial = expected.startsWith(actual) && actual.length < expected.length
        if (!isPartial) {
          state.sessionSeen[expected] = (state.sessionSeen[expected] || 0) + 1
          if (actual === expected) {
            playKeySound(expected === ' ' ? 'space' : 'key')
            flashPhysicalKey(expected, true)
          } else {
            state.secErrors++
            state.sessionMissed[expected] = (state.sessionMissed[expected] || 0) + 1
            playKeySound('error')
            flashPhysicalKey(actual, false)
          }
        } else {
          playKeySound('key')
        }
      }
    }
    state.prevTypedCount = yG.length

    updatePromptClasses(yG)
    const sec = elapsedSeconds()
    const m = computeLiveMetrics(rawVal, sec)
    updateMetricDOM(m, sec)
    highlightNextKey(rawVal)

    // Auto-finish when passage / word count is completely typed
    if (effectiveDuration() === 0 && yG.length >= tG.length) {
      finishTest()
    } else if (yG.length >= tG.length && effectiveDuration() > 0) {
      finishTest()
    }
  }

  inputEl.addEventListener('compositionstart', () => {
    state.composing = true
  })

  inputEl.addEventListener('compositionend', () => {
    state.composing = false
    handleTypingUpdate()
  })

  inputEl.addEventListener('beforeinput', e => {
    if (
      isBackspaceBlocked() &&
      !state.composing &&
      ['deleteContentBackward', 'deleteContentForward', 'deleteWordBackward', 'deleteWordForward', 'deleteByCut'].includes(
        e.inputType
      )
    ) {
      e.preventDefault()
      setStatus('Backspace is disabled in RRB NTPC (CBTST) mode.', true)
    }
  })

  inputEl.addEventListener('keydown', e => {
    if (e.key === 'Tab') {
      e.preventDefault()
      restartTest(false)
      inputEl.focus()
      return
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      state.isWeakDrill = false
      restartTest(false)
      inputEl.focus()
      return
    }
    if (e.key === 'Backspace' || e.key === 'Delete') {
      if (isBackspaceBlocked() && !state.composing) {
        e.preventDefault()
        setStatus('Backspace is disabled in RRB NTPC (CBTST) mode.', true)
        return
      }
      if (!state.finished && state.startedAt && !state.composing) {
        state.backspaceCount++
      }
    }
  })

  inputEl.addEventListener('paste', e => {
    if (state.category === 'exam') {
      e.preventDefault()
      setStatus('Paste is blocked during official Exam Simulator tests.', true)
    }
  })

  inputEl.addEventListener('input', handleTypingUpdate)
  displayEl.addEventListener('click', () => {
    if (!inputEl.disabled) inputEl.focus()
  })

  // ---------------------------------------------------------------------------
  // Wire Static Buttons
  // ---------------------------------------------------------------------------
  document.querySelectorAll('[data-cat]').forEach(btn => {
    btn.onclick = () => {
      state.category = btn.dataset.cat
      state.isWeakDrill = false
      if (state.category === 'hindi') state.kbLayout = 'hi'
      else if (state.category === 'exam') state.kbLayout = state.examLang === 'hi' ? 'hi' : 'en'
      else state.kbLayout = 'en'
      savePrefs()
      buildKeyboardDOM()
      restartTest(true)
      inputEl.focus()
    }
  })

  byId('btnSound').onclick = () => {
    state.soundOn = !state.soundOn
    savePrefs()
    renderControls()
    if (state.soundOn) playKeySound('key')
  }

  byId('btnKb').onclick = () => {
    state.kbOn = !state.kbOn
    savePrefs()
    renderControls()
    if (state.kbOn) buildKeyboardDOM()
  }

  byId('btnKbLang').onclick = () => {
    state.kbLayout = state.kbLayout === 'hi' ? 'en' : 'hi'
    savePrefs()
    buildKeyboardDOM()
  }

  byId('btnDark').onclick = () => {
    state.darkFocus = !state.darkFocus
    savePrefs()
    renderControls()
    if (state.lastResult) renderResultsPanel(state.lastResult)
  }

  byId('btnRestart').onclick = () => {
    restartTest(false)
    inputEl.focus()
  }

  byId('btnReset').onclick = () => {
    state.isWeakDrill = false
    restartTest(false)
    inputEl.focus()
  }

  byId('btnLoadCustom').onclick = () => {
    state.customText = customArea.value
    state.isWeakDrill = false
    state.practiceMode = 'passage'
    restartTest(true)
    inputEl.focus()
    setStatus('Custom text loaded! Start typing when ready.')
  }

  document.querySelectorAll('[data-hfilter]').forEach(btn => {
    btn.onclick = () => {
      state.historyFilter = btn.dataset.hfilter
      document.querySelectorAll('[data-hfilter]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)))
      renderHistorySection()
    }
  })

  byId('btnClearHistory').onclick = () => {
    const btn = byId('btnClearHistory')
    if (!state.clearConfirmArmed) {
      state.clearConfirmArmed = true
      btn.textContent = 'Click again to clear all'
      setTimeout(() => {
        state.clearConfirmArmed = false
        btn.textContent = 'Clear history'
      }, 4000)
      return
    }
    state.clearConfirmArmed = false
    btn.textContent = 'Clear history'
    try {
      localStorage.removeItem(HISTORY_KEY)
      localStorage.removeItem(WEAK_KEY)
    } catch {}
    renderHistorySection()
    setStatus('Typing test history and weak key data cleared.')
  }

  // Initial boot
  renderControls()
  buildKeyboardDOM()
  renderHistorySection()
  restartTest(false)
})()
