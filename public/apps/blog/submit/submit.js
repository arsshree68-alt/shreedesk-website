'use strict';

(() => {
  const STORAGE_KEY = 'shreedesk.blog.draft.v1';
  const REPO_ISSUE_BASE = 'https://github.com/arsshree68-alt/shreedesk-products/issues/new';
  const OWNER_EMAIL = 'shreedesk.ars@gmail.com';
  const MAX_SUMMARY = 180;
  const MIN_RECOMMENDED_WORDS = 150;
  const MAX_GH_URL = 3500;
  const MAX_MAILTO_URL = 1800;

  const fields = {
    authorName: $('authorName'),
    authorEmail: $('authorEmail'),
    postTitle: $('postTitle'),
    postSlug: $('postSlug'),
    postCategory: $('postCategory'),
    postSummary: $('postSummary'),
    postTags: $('postTags'),
    postToolUrl: $('postToolUrl'),
    postBody: $('postBody')
  };

  if (!fields.postTitle || !fields.postBody) return;

  const tabCompose = $('tabCompose');
  const tabPreview = $('tabPreview');
  const composePane = $('composePane');
  const previewPane = $('previewPane');
  const previewContent = $('previewContent');
  const wordStats = $('wordStats');
  const summaryCounter = $('summaryCounter');
  const draftWarn = $('draftWarn');
  const ghIssueLink = $('ghIssueLink');
  const emailSubmitLink = $('emailSubmitLink');
  const urlLimitNote = $('urlLimitNote');
  const copyMdBtn = $('copyMdBtn');
  const dlMdBtn = $('dlMdBtn');
  const dlJsonBtn = $('dlJsonBtn');
  const loadSampleBtn = $('loadSampleBtn');
  const resetDraftBtn = $('resetDraftBtn');

  let slugLockedByUser = false;

  const singleLine = (s) => String(s || '').replace(/[\r\n]+/g, ' ').trim();

  const slugify = (s) =>
    singleLine(s)
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 72);

  const countWords = (text) => {
    const clean = String(text || '').trim();
    if (!clean) return 0;
    return clean.split(/\s+/).filter(Boolean).length;
  };

  const readingMinutes = (words) => Math.max(1, Math.ceil(words / 210));

  const getDraft = () => ({
    authorName: singleLine(fields.authorName.value),
    authorEmail: singleLine(fields.authorEmail.value),
    title: singleLine(fields.postTitle.value),
    slug: slugify(fields.postSlug.value),
    category: singleLine(fields.postCategory.value) || 'Engineering',
    summary: singleLine(fields.postSummary.value),
    tags: singleLine(fields.postTags.value)
      .split(',')
      .map((t) => singleLine(t))
      .filter(Boolean),
    toolUrl: singleLine(fields.postToolUrl.value),
    body: String(fields.postBody.value || '').replace(/\r\n/g, '\n').trim()
  });

  const saveDraft = () => {
    try {
      const payload = {
        authorName: fields.authorName.value,
        authorEmail: fields.authorEmail.value,
        postTitle: fields.postTitle.value,
        postSlug: fields.postSlug.value,
        postCategory: fields.postCategory.value,
        postSummary: fields.postSummary.value,
        postTags: fields.postTags.value,
        postToolUrl: fields.postToolUrl.value,
        postBody: fields.postBody.value,
        slugLockedByUser,
        savedAt: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota / private mode restrictions
    }
  };

  const loadSavedDraft = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return;
      for (const key of Object.keys(fields)) {
        if (typeof saved[key] === 'string') {
          fields[key].value = saved[key];
        }
      }
      slugLockedByUser = Boolean(saved.slugLockedByUser);
    } catch {
      // Ignore corrupted local draft
    }
  };

  const buildMarkdown = (draft) => {
    const today = new Date().toISOString().slice(0, 10);
    const words = countWords(draft.body);
    const mins = readingMinutes(words);
    const escYaml = (v) => `"${String(v || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
    const lines = [
      '---',
      `title: ${escYaml(draft.title || 'Untitled Draft')}`,
      `slug: ${escYaml(draft.slug || 'untitled-draft')}`,
      `category: ${escYaml(draft.category)}`,
      `author: ${escYaml(draft.authorName || 'Guest Contributor')}`,
      ...(draft.authorEmail ? [`author_email: ${escYaml(draft.authorEmail)}`] : []),
      `date: ${escYaml(today)}`,
      `reading_time: ${escYaml(`${mins} min read`)}`,
      `word_count: ${words}`,
      `description: ${escYaml(draft.summary)}`,
      `tags: [${draft.tags.map(escYaml).join(', ')}]`,
      ...(draft.toolUrl ? [`related_tool: ${escYaml(draft.toolUrl)}`] : []),
      'status: "pending-owner-review"',
      '---',
      '',
      draft.body || ''
    ];
    return lines.join('\n');
  };

  const validateDraft = (draft) => {
    const errors = [];
    const warnings = [];
    if (!draft.authorName) errors.push('Author name is required.');
    if (!draft.title) errors.push('Post title is required.');
    if (!draft.slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(draft.slug)) {
      errors.push('Slug must use lowercase letters, numbers, and hyphens only.');
    }
    if (!draft.summary) {
      errors.push('Summary description is required.');
    } else if (draft.summary.length > MAX_SUMMARY) {
      errors.push(`Summary exceeds ${MAX_SUMMARY} characters (${draft.summary.length}/${MAX_SUMMARY}).`);
    }
    if (draft.toolUrl && !/^https:\/\/[^\s]+$/i.test(draft.toolUrl)) {
      errors.push('Related ShreeDesk Tool URL must start with https:// and contain no spaces.');
    }
    if (draft.authorEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.authorEmail)) {
      errors.push('Author email format looks invalid (or leave blank).');
    }
    const words = countWords(draft.body);
    if (!words) {
      errors.push('Post body cannot be empty.');
    } else if (words < MIN_RECOMMENDED_WORDS) {
      warnings.push(
        `Draft is ${words} words. Technical guides and essays work best at ${MIN_RECOMMENDED_WORDS}+ words before publishing.`
      );
    }
    return { errors, warnings, words };
  };

  const renderPreview = (draft) => {
    previewContent.replaceChildren();

    const head = el('div', '', 'preview-head');
    const badge = el('span', draft.category || 'Engineering', 'pill-stat');
    const titleEl = el('h2', draft.title || 'Untitled Draft');
    const summaryEl = el('p', draft.summary || 'Add a concise 1–2 sentence summary for search and cards.');
    const metaRow = el('div', '', 'preview-meta');
    const words = countWords(draft.body);
    metaRow.append(
      el('span', `By ${draft.authorName || 'Guest Contributor'}`, 'pill-stat'),
      el('span', `${words} words · ${readingMinutes(words)} min read`, 'pill-stat'),
      el('span', `/${draft.slug || 'untitled-draft'}/`, 'pill-stat')
    );
    if (draft.tags.length) {
      metaRow.append(el('span', `Tags: ${draft.tags.join(', ')}`, 'pill-stat'));
    }
    head.append(badge, titleEl, summaryEl, metaRow);
    previewContent.append(head);

    const bodyWrap = el('div', '', 'preview-body');
    const lines = String(draft.body || '').replace(/\r\n/g, '\n').split('\n');

    let paraLines = [];
    let listEl = null;
    let inCode = false;
    let codeLines = [];

    const flushPara = () => {
      if (!paraLines.length) return;
      bodyWrap.append(el('p', paraLines.join(' ')));
      paraLines = [];
    };

    const flushList = () => {
      if (!listEl) return;
      bodyWrap.append(listEl);
      listEl = null;
    };

    for (const rawLine of lines) {
      const trimmed = rawLine.trim();

      if (trimmed.startsWith('```')) {
        flushPara();
        flushList();
        if (!inCode) {
          inCode = true;
          codeLines = [];
        } else {
          const pre = document.createElement('pre');
          const code = document.createElement('code');
          code.textContent = codeLines.join('\n');
          pre.append(code);
          bodyWrap.append(pre);
          inCode = false;
          codeLines = [];
        }
        continue;
      }

      if (inCode) {
        codeLines.push(rawLine);
        continue;
      }

      if (!trimmed) {
        flushPara();
        flushList();
        continue;
      }

      if (trimmed.startsWith('## ')) {
        flushPara();
        flushList();
        bodyWrap.append(el('h2', trimmed.slice(3).trim()));
        continue;
      }

      if (trimmed.startsWith('### ')) {
        flushPara();
        flushList();
        bodyWrap.append(el('h3', trimmed.slice(4).trim()));
        continue;
      }

      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        flushPara();
        if (!listEl) listEl = document.createElement('ul');
        listEl.append(el('li', trimmed.slice(2).trim()));
        continue;
      }

      flushList();
      paraLines.push(trimmed);
    }

    flushPara();
    flushList();
    if (inCode && codeLines.length) {
      const pre = document.createElement('pre');
      const code = document.createElement('code');
      code.textContent = codeLines.join('\n');
      pre.append(code);
      bodyWrap.append(pre);
    }

    if (!bodyWrap.childNodes.length) {
      bodyWrap.append(el('p', 'Start writing in the Compose tab to see a live structured preview.'));
    }

    if (draft.toolUrl) {
      const callout = el('div', '', 'tool-callout');
      const info = document.createElement('div');
      info.append(
        el('strong', 'Related ShreeDesk Tool'),
        el('span', draft.toolUrl)
      );
      callout.append(info);
      bodyWrap.append(callout);
    }

    previewContent.append(bodyWrap);
  };

  const buildTruncatedQueryUrl = (baseUrl, paramsObj, maxLen, bodyKey = 'body') => {
    const build = (obj) => `${baseUrl}?${new URLSearchParams(obj).toString()}`;
    let full = build(paramsObj);
    if (full.length <= maxLen) return { url: full, truncated: false };

    const notice = '\n\n[Draft body truncated for URL length limit — attach or paste the downloaded .md file.]';
    const rawBody = String(paramsObj[bodyKey] || '');
    let lo = 0;
    let hi = rawBody.length;
    let best = build({ ...paramsObj, [bodyKey]: notice.trim() });

    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const candidate = build({ ...paramsObj, [bodyKey]: rawBody.slice(0, mid) + notice });
      if (candidate.length <= maxLen) {
        best = candidate;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return { url: best, truncated: true };
  };

  const updateOutputs = () => {
    const draft = getDraft();
    const md = buildMarkdown(draft);
    const { errors, warnings, words } = validateDraft(draft);

    wordStats.textContent = `${words} words · ${readingMinutes(words)} min read`;

    const summaryLen = fields.postSummary.value.length;
    summaryCounter.textContent = `${summaryLen} / ${MAX_SUMMARY}`;
    summaryCounter.className = summaryLen > MAX_SUMMARY ? 'counter-warn' : '';

    const notices = [...errors, ...warnings];
    if (notices.length) {
      draftWarn.hidden = false;
      draftWarn.textContent = notices[0];
    } else {
      draftWarn.hidden = true;
      draftWarn.textContent = '';
    }

    const issueTitle = `[Blog Submission] ${draft.category}: ${draft.title || 'Untitled Draft'}`;
    const gh = buildTruncatedQueryUrl(
      REPO_ISSUE_BASE,
      {
        title: issueTitle,
        labels: 'blog-submission',
        body: `Please review this ShreeDesk Blog submission.\n\n\`\`\`markdown\n${md}\n\`\`\``
      },
      MAX_GH_URL
    );
    ghIssueLink.href = gh.url;

    const mailSubject = `ShreeDesk Blog Submission: ${draft.title || 'Untitled Draft'}`;
    const mail = buildTruncatedQueryUrl(
      `mailto:${OWNER_EMAIL}`,
      {
        subject: mailSubject,
        body: `Hi Abhishek,\n\nPlease review my ShreeDesk Blog post draft below (slug: ${draft.slug || 'untitled-draft'}).\n\n${md}`
      },
      MAX_MAILTO_URL
    );
    emailSubmitLink.href = mail.url;

    if (gh.truncated || mail.truncated) {
      urlLimitNote.hidden = false;
      urlLimitNote.textContent =
        'Note: Long articles exceed browser URL limits for pre-filled GitHub/Email links. Click "Download .md" or "Copy Markdown" and attach or paste the full file.';
    } else {
      urlLimitNote.hidden = true;
      urlLimitNote.textContent = '';
    }

    if (previewPane && !previewPane.hidden) {
      renderPreview(draft);
    }
  };

  const setTab = (mode) => {
    const isPreview = mode === 'preview';
    tabCompose.setAttribute('aria-pressed', String(!isPreview));
    tabPreview.setAttribute('aria-pressed', String(isPreview));
    composePane.hidden = isPreview;
    previewPane.hidden = !isPreview;
    if (isPreview) {
      renderPreview(getDraft());
    }
  };

  tabCompose.addEventListener('click', () => setTab('compose'));
  tabPreview.addEventListener('click', () => setTab('preview'));

  fields.postTitle.addEventListener('input', () => {
    if (!slugLockedByUser) {
      fields.postSlug.value = slugify(fields.postTitle.value);
    }
  });

  fields.postSlug.addEventListener('input', () => {
    slugLockedByUser = Boolean(fields.postSlug.value.trim());
    const cleaned = slugify(fields.postSlug.value);
    if (fields.postSlug.value !== cleaned) {
      fields.postSlug.value = cleaned;
    }
  });

  for (const field of Object.values(fields)) {
    field.addEventListener('input', () => {
      statusText('');
      saveDraft();
      updateOutputs();
    });
  }

  const guardSubmitClick = (e) => {
    const draft = getDraft();
    const { errors } = validateDraft(draft);
    if (errors.length) {
      e.preventDefault();
      statusText(errors[0], true);
      return;
    }
    statusText('Draft payload ready in the opened review tab.');
  };

  ghIssueLink.addEventListener('click', guardSubmitClick);
  emailSubmitLink.addEventListener('click', guardSubmitClick);

  copyMdBtn.addEventListener(
    'click',
    guard(async () => {
      const draft = getDraft();
      const { errors } = validateDraft(draft);
      if (errors.length) {
        statusText(errors[0], true);
        return;
      }
      await copyText(buildMarkdown(draft));
    })
  );

  dlMdBtn.addEventListener(
    'click',
    guard(() => {
      const draft = getDraft();
      const { errors } = validateDraft(draft);
      if (errors.length) {
        statusText(errors[0], true);
        return;
      }
      const fname = `${draft.slug || 'shreedesk-blog-draft'}.md`;
      download(buildMarkdown(draft), fname, 'text/markdown;charset=utf-8');
      statusText(`Downloaded ${fname}.`);
    })
  );

  dlJsonBtn.addEventListener(
    'click',
    guard(() => {
      const draft = getDraft();
      const { errors } = validateDraft(draft);
      if (errors.length) {
        statusText(errors[0], true);
        return;
      }
      const payload = {
        ...draft,
        wordCount: countWords(draft.body),
        readingTime: `${readingMinutes(countWords(draft.body))} min read`,
        exportedAt: new Date().toISOString()
      };
      const fname = `${draft.slug || 'shreedesk-blog-draft'}.json`;
      download(JSON.stringify(payload, null, 2), fname, 'application/json;charset=utf-8');
      statusText(`Downloaded ${fname}.`);
    })
  );

  loadSampleBtn.addEventListener('click', () => {
    fields.authorName.value = fields.authorName.value.trim() || 'Guest Engineer';
    fields.postTitle.value = 'Deterministic Canvas Rendering for Browser Document Tools';
    slugLockedByUser = false;
    fields.postSlug.value = slugify(fields.postTitle.value);
    fields.postCategory.value = 'Engineering';
    fields.postSummary.value =
      'How to avoid subpixel blur, memory spikes, and DPI mismatches when building client-side document and image exporters on HTML5 Canvas.';
    fields.postTags.value = 'canvas, performance, pdf, client-side';
    fields.postToolUrl.value = 'https://labs.shreedesk.in/photo-signature-resizer/';
    fields.postBody.value = [
      '## Why naive canvas exports fail under real workloads',
      '',
      'Most browser tutorials treat canvas.toBlob() as a one-line export step. In production document tools, multi-megapixel scans and devicePixelRatio mismatches routinely trigger out-of-memory failures or blurry output.',
      '',
      '## Separating display pixels from export buffers',
      '',
      'Never reuse the visible preview canvas as your export surface. Keep an offscreen export canvas sized to exact target pixels while scaling the preview element with CSS max-width.',
      '',
      '- Clamp total pixel area below 32 megapixels before allocating a 2D context.',
      '- Paint an opaque white background before drawing transparent PNG signatures.',
      '- Patch the JFIF APP0 density marker when portals inspect embedded DPI metadata.',
      '',
      '```js',
      'function clampScale(width, height, maxPixels = 32_000_000) {',
      '  const area = width * height;',
      '  return area > maxPixels ? Math.sqrt(maxPixels / area) : 1;',
      '}',
      '```',
      '',
      '## Verifying byte budgets without server round-trips',
      '',
      'When an application form enforces a strict kilobyte ceiling, binary search over JPEG quality between 0.25 and 0.96 converges in seven iterations and keeps text sharp without uploading sensitive IDs anywhere.'
    ].join('\n');
    saveDraft();
    updateOutputs();
    statusText('Loaded sample technical article template.');
  });

  resetDraftBtn.addEventListener('click', () => {
    for (const field of Object.values(fields)) {
      field.value = field === fields.postCategory ? 'Engineering' : '';
    }
    slugLockedByUser = false;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
    updateOutputs();
    setTab('compose');
    statusText('Draft cleared.');
  });

  loadSavedDraft();
  updateOutputs();
})();
