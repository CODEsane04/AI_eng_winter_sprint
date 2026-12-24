/* ==========================================================================
   AI Engineering Portfolio & Curriculum Hub — Client Application
   Zero-dependency vanilla JS · Hash routing · LocalStorage + JSON Sync
   Built-in XSS-safe Markdown Renderer
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'ai_eng_4months_tracker_v1';
  const CHECK_ICON_SVG =
    '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">' +
    '<path d="M2.2 6.2L4.8 8.8L9.8 3.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';

  const MENU_ICON_SVG =
    '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">' +
    '<path d="M2.5 4.5H15.5M2.5 9H15.5M2.5 13.5H15.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
    '</svg>';

  /* ------------------------------------------------------------------------
     Runtime State
     ------------------------------------------------------------------------ */
  let persisted = loadState();
  const ui = {
    route: { view: 'hub', projectId: null },
    activeTab: 'checklist', // 'checklist' | 'knowledge'
    filter: 'all', // 'all' | 'todo' | 'done'
    drawerOpen: false,
    refDrawerOpen: false,
    liveUrlEditorOpen: false,
    mdEditMode: false,
    knowledgeCache: {}, // projectId -> { status: 'idle'|'loading'|'loaded'|'missing'|'error', content, sourceUrl }
    noteSaveTimer: null,
  };

  /* ------------------------------------------------------------------------
     State Persistence & JSON Export/Import
     ------------------------------------------------------------------------ */
  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefaultState();
      const parsed = JSON.parse(raw);
      return sanitizeImportedState(parsed);
    } catch (_err) {
      return cloneDefaultState();
    }
  }

  function cloneDefaultState() {
    return {
      version: 1,
      updatedAt: null,
      checked: {},
      notes: {},
      liveUrls: {},
      mdOverrides: {},
      lastDayByProject: {},
    };
  }

  function sanitizeImportedState(input) {
    const clean = cloneDefaultState();
    if (!input || typeof input !== 'object') return clean;

    if (input.checked && typeof input.checked === 'object') {
      for (const [k, v] of Object.entries(input.checked)) {
        if (v === true) clean.checked[String(k)] = true;
      }
    }
    if (input.notes && typeof input.notes === 'object') {
      for (const [k, v] of Object.entries(input.notes)) {
        if (typeof v === 'string' && v.length > 0) clean.notes[String(k)] = v;
      }
    }
    if (input.liveUrls && typeof input.liveUrls === 'object') {
      for (const [k, v] of Object.entries(input.liveUrls)) {
        const normalized = normalizeExternalUrl(v);
        if (normalized) clean.liveUrls[String(k)] = normalized;
      }
    }
    if (input.mdOverrides && typeof input.mdOverrides === 'object') {
      for (const [k, v] of Object.entries(input.mdOverrides)) {
        if (typeof v === 'string') clean.mdOverrides[String(k)] = v;
      }
    }
    if (input.lastDayByProject && typeof input.lastDayByProject === 'object') {
      for (const [k, v] of Object.entries(input.lastDayByProject)) {
        if (typeof v === 'string') clean.lastDayByProject[String(k)] = v;
      }
    }
    if (typeof input.updatedAt === 'string') {
      clean.updatedAt = input.updatedAt;
    }
    return clean;
  }

  function saveState() {
    persisted.updatedAt = new Date().toISOString();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch (_err) {
      showToast('Storage quota exceeded — export JSON to back up.', true);
    }
  }

  function exportJsonState() {
    const payload = JSON.stringify(
      {
        ...persisted,
        exportedAt: new Date().toISOString(),
      },
      null,
      2
    );
    const stamp = new Date().toISOString().slice(0, 10);
    triggerFileDownload(payload, `ai-eng-tracker-${stamp}.json`, 'application/json');
    showToast('Exported progress JSON.');
  }

  function openImportDialog() {
    const input = document.getElementById('json-import-input');
    if (!input) return;
    input.value = '';
    input.click();
  }

  function handleImportFile(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function () {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || typeof parsed !== 'object') {
          throw new Error('Invalid JSON structure');
        }
        persisted = sanitizeImportedState(parsed);
        saveState();
        showToast('Imported progress JSON successfully.');
        render();
      } catch (_err) {
        showToast('Import failed: invalid JSON file.', true);
      }
    };
    reader.onerror = function () {
      showToast('Import failed: could not read file.', true);
    };
    reader.readAsText(file);
  }

  function triggerFileDownload(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  /* ------------------------------------------------------------------------
     Helpers: HTML Escaping, URL Safety, Portfolio Queries
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeExternalUrl(raw) {
    const trimmed = String(raw == null ? '' : raw).trim();
    if (!trimmed) return '';
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : 'https://' + trimmed;
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return '';
      }
      return parsed.href;
    } catch (_err) {
      return '';
    }
  }

  function isSafeHref(url) {
    const trimmed = String(url == null ? '' : url).trim();
    if (!trimmed) return false;
    if (trimmed.startsWith('#') || trimmed.startsWith('/') || trimmed.startsWith('./') || trimmed.startsWith('../')) {
      return true;
    }
    try {
      const parsed = new URL(trimmed);
      return (
        parsed.protocol === 'http:' ||
        parsed.protocol === 'https:' ||
        parsed.protocol === 'mailto:'
      );
    } catch (_err) {
      return false;
    }
  }

  function formatDisplayHost(url) {
    try {
      const parsed = new URL(url);
      return parsed.host + (parsed.pathname && parsed.pathname !== '/' ? parsed.pathname : '');
    } catch (_err) {
      return url;
    }
  }

  function getPortfolioData() {
    if (typeof window !== 'undefined' && window.PORTFOLIO_DATA) {
      return window.PORTFOLIO_DATA;
    }
    return null;
  }

  function getProjectDays(project) {
    const days = [];
    const phases = Array.isArray(project && project.phases) ? project.phases : [];
    for (const phase of phases) {
      const phaseDays = Array.isArray(phase && phase.days) ? phase.days : [];
      for (const day of phaseDays) {
        days.push({ phase, day });
      }
    }
    return days;
  }

  function getDayStats(day) {
    const tasks = Array.isArray(day && day.tasks) ? day.tasks : [];
    const total = tasks.length;
    let done = 0;
    for (const task of tasks) {
      if (persisted.checked[task.id]) done += 1;
    }
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { done, total, pct };
  }

  function getProjectStats(project) {
    const dayEntries = getProjectDays(project);
    let total = 0;
    let done = 0;
    for (const entry of dayEntries) {
      const stats = getDayStats(entry.day);
      total += stats.total;
      done += stats.done;
    }
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    const effectiveStatus = total > 0 && done === total ? 'completed' : project.status || 'upcoming';
    return { done, total, pct, effectiveStatus };
  }

  function getSelectedDayEntry(project) {
    const dayEntries = getProjectDays(project);
    if (dayEntries.length === 0) return null;
    const savedId = persisted.lastDayByProject[project.id];
    const match = dayEntries.find(function (entry) {
      return entry.day.id === savedId;
    });
    return match || dayEntries[0];
  }

  function getNoteKey(projectId, dayId) {
    return `${projectId}:${dayId}`;
  }

  function showToast(message, isError) {
    const region = document.getElementById('toast-region');
    if (!region) return;
    const el = document.createElement('div');
    el.className = 'toast' + (isError ? ' toast-error' : '');
    el.textContent = message;
    region.appendChild(el);
    setTimeout(function () {
      el.remove();
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     Zero-Dependency XSS-Safe Markdown Renderer
     Supports: headings, paragraphs, bold/italic/strikethrough, inline code,
     fenced code blocks / ASCII diagrams, GFM tables, blockquotes, nested
     ordered/unordered/task lists, safe links, horizontal rules.
     ------------------------------------------------------------------------ */
  function applyInlineEmphasis(escapedText) {
    let text = escapedText;
    text = text.replace(/\*\*\*([^*\n]+)\*\*\*/g, '<strong><em>$1</em></strong>');
    text = text.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/(^|[^A-Za-z0-9_])__([^_\n]+)__(?=$|[^A-Za-z0-9_])/g, '$1<strong>$2</strong>');
    text = text.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
    text = text.replace(/(^|[^A-Za-z0-9_])_([^_\n]+)_(?=$|[^A-Za-z0-9_])/g, '$1<em>$2</em>');
    text = text.replace(/~~([^~\n]+)~~/g, '<del>$1</del>');
    return text;
  }

  function renderInlineMarkdown(rawText) {
    let text = escapeHtml(rawText);

    // 1. Protect inline code spans first so formatting inside `...` is untouched
    const tokens = [];
    text = text.replace(/`([^`\n]+)`/g, function (_m, inner) {
      const idx = tokens.length;
      tokens.push('<code>' + inner + '</code>');
      return '\u0000TOK' + idx + '\u0000';
    });

    // 2. Markdown links [label](url) with strict protocol validation;
    //    protect generated <a> tags so URL underscores/asterisks are never altered
    text = text.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, function (_m, label, rawUrl) {
      const unescapedUrl = rawUrl.replace(/&amp;/g, '&');
      const formattedLabel = applyInlineEmphasis(label);
      if (!isSafeHref(unescapedUrl)) {
        return formattedLabel;
      }
      const isExternal = /^https?:\/\//i.test(unescapedUrl);
      const attrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
      const idx = tokens.length;
      tokens.push('<a href="' + escapeHtml(unescapedUrl) + '"' + attrs + '>' + formattedLabel + '</a>');
      return '\u0000TOK' + idx + '\u0000';
    });

    // 3. Bold + Italic, Bold, Italic, Strikethrough on remaining text
    text = applyInlineEmphasis(text);

    // 4. Restore protected inline code and anchor tokens (nested code inside link labels too)
    for (let pass = 0; pass < 2; pass += 1) {
      text = text.replace(/\u0000TOK(\d+)\u0000/g, function (_m, idx) {
        return tokens[Number(idx)] || '';
      });
    }

    return text;
  }

  function isTableDelimiterLine(line) {
    const trimmed = line.trim();
    if (!trimmed.includes('|') || !trimmed.includes('-')) return false;
    const stripped = trimmed.replace(/^\|/, '').replace(/\|$/, '');
    const cells = stripped.split('|');
    if (cells.length === 0) return false;
    return cells.every(function (cell) {
      return /^\s*:?-{3,}:?\s*$/.test(cell);
    });
  }

  function splitTableRow(line) {
    return line
      .trim()
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map(function (c) {
        return c.trim();
      });
  }

  function parseTableAlignments(delimiterLine) {
    return splitTableRow(delimiterLine).map(function (cell) {
      const left = cell.startsWith(':');
      const right = cell.endsWith(':');
      if (left && right) return 'center';
      if (right) return 'right';
      return 'left';
    });
  }

  function renderMarkdown(mdSource) {
    const normalized = String(mdSource == null ? '' : mdSource).replace(/\r\n?/g, '\n');
    const lines = normalized.split('\n');
    const html = [];
    let i = 0;

    function findStandaloneCommentEnd(idx) {
      if (idx >= lines.length) return -1;
      const l = lines[idx];
      if (!/^\s*<!--/.test(l)) return -1;
      if (l.includes('-->')) {
        return /^\s*<!--[\s\S]*-->\s*$/.test(l) ? idx : -1;
      }
      for (let j = idx + 1; j < lines.length; j += 1) {
        if (/-->\s*$/.test(lines[j])) return j;
      }
      return -1;
    }

    function isBlockStart(idx) {
      if (idx >= lines.length) return true;
      const l = lines[idx];
      if (/^\s*$/.test(l)) return true;
      if (/^(?:```|~~~)/.test(l.trim())) return true;
      if (findStandaloneCommentEnd(idx) !== -1) return true;
      if (/^#{1,6}\s+/.test(l)) return true;
      if (/^\s*(?:---+|\*\*\*+|___+)\s*$/.test(l)) return true;
      if (/^\s*>\s?/.test(l)) return true;
      if (/^\s*(?:[-*+]|\d+\.)\s+/.test(l)) return true;
      if (l.includes('|') && idx + 1 < lines.length && isTableDelimiterLine(lines[idx + 1])) {
        return true;
      }
      return false;
    }

    while (i < lines.length) {
      const line = lines[i];

      // Blank line
      if (/^\s*$/.test(line)) {
        i += 1;
        continue;
      }

      // Fenced code block (``` or ~~~)
      const fenceMatch = line.trim().match(/^(```+|~~~+)\s*([A-Za-z0-9_+-]*)/);
      if (fenceMatch) {
        const fenceChar = fenceMatch[1][0];
        const fenceLen = fenceMatch[1].length;
        const lang = fenceMatch[2] || 'text';
        i += 1;
        const codeLines = [];
        const closeRe = new RegExp('^' + fenceChar + '{' + fenceLen + ',}\\s*$');
        while (i < lines.length && !closeRe.test(lines[i].trim())) {
          codeLines.push(lines[i]);
          i += 1;
        }
        if (i < lines.length) i += 1; // skip closing fence
        const escapedCode = escapeHtml(codeLines.join('\n'));
        html.push(
          '<div class="md-code-block">' +
            '<div class="md-code-header"><span>' + escapeHtml(lang) + '</span></div>' +
            '<pre><code>' + escapedCode + '</code></pre>' +
          '</div>'
        );
        continue;
      }

      // Skip standalone HTML comments (single-line or multi-line) outside code blocks
      const commentEnd = findStandaloneCommentEnd(i);
      if (commentEnd !== -1) {
        i = commentEnd + 1;
        continue;
      }

      // Horizontal rule
      if (/^\s*(?:---+|\*\*\*+|___+)\s*$/.test(line)) {
        html.push('<hr />');
        i += 1;
        continue;
      }

      // Heading (# to ######)
      const headingMatch = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const content = headingMatch[2];
        const slug = content
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
        html.push(
          '<h' + level + (slug ? ' id="' + escapeHtml(slug) + '"' : '') + '>' +
            renderInlineMarkdown(content) +
          '</h' + level + '>'
        );
        i += 1;
        continue;
      }

      // GFM Table
      if (line.includes('|') && i + 1 < lines.length && isTableDelimiterLine(lines[i + 1])) {
        const headers = splitTableRow(line);
        const aligns = parseTableAlignments(lines[i + 1]);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].includes('|') && !/^\s*$/.test(lines[i])) {
          rows.push(splitTableRow(lines[i]));
          i += 1;
        }
        let tableHtml = '<div class="md-table-wrap"><table><thead><tr>';
        headers.forEach(function (cell, colIdx) {
          const align = aligns[colIdx] || 'left';
          tableHtml += '<th style="text-align:' + align + '">' + renderInlineMarkdown(cell) + '</th>';
        });
        tableHtml += '</tr></thead><tbody>';
        rows.forEach(function (row) {
          tableHtml += '<tr>';
          headers.forEach(function (_h, colIdx) {
            const align = aligns[colIdx] || 'left';
            const cell = row[colIdx] != null ? row[colIdx] : '';
            tableHtml += '<td style="text-align:' + align + '">' + renderInlineMarkdown(cell) + '</td>';
          });
          tableHtml += '</tr>';
        });
        tableHtml += '</tbody></table></div>';
        html.push(tableHtml);
        continue;
      }

      // Blockquote
      if (/^\s*>\s?/.test(line)) {
        const quoteLines = [];
        while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
          quoteLines.push(lines[i].replace(/^\s*>\s?/, ''));
          i += 1;
        }
        html.push('<blockquote>' + renderMarkdown(quoteLines.join('\n')) + '</blockquote>');
        continue;
      }

      // Lists (unordered / ordered / nested)
      const listMatch = line.match(/^(\s*)(?:([-*+])|(\d+)\.)\s+(.*)$/);
      if (listMatch) {
        const listResult = parseListBlock(lines, i);
        html.push(listResult.html);
        i = listResult.nextIndex;
        continue;
      }

      // Paragraph
      const paraLines = [];
      while (i < lines.length && !isBlockStart(i)) {
        paraLines.push(lines[i].trim());
        i += 1;
      }
      if (paraLines.length > 0) {
        html.push('<p>' + renderInlineMarkdown(paraLines.join(' ')) + '</p>');
      } else {
        // Fallback safety so index always advances
        html.push('<p>' + renderInlineMarkdown(lines[i]) + '</p>');
        i += 1;
      }
    }

    return html.join('\n');
  }

  function parseListBlock(lines, startIndex) {
    const firstMatch = lines[startIndex].match(/^(\s*)(?:([-*+])|(\d+)\.)\s+(.*)$/);
    const baseIndent = firstMatch[1].length;
    const isOrdered = Boolean(firstMatch[3]);
    const tag = isOrdered ? 'ol' : 'ul';
    const items = [];
    let i = startIndex;

    while (i < lines.length) {
      const line = lines[i];
      if (/^\s*$/.test(line)) {
        // Peek ahead: if next non-blank line continues same-level list, keep going
        if (i + 1 < lines.length) {
          const nextMatch = lines[i + 1].match(/^(\s*)(?:([-*+])|(\d+)\.)\s+(.*)$/);
          if (nextMatch && nextMatch[1].length >= baseIndent && Boolean(nextMatch[3]) === isOrdered) {
            i += 1;
            continue;
          }
        }
        break;
      }

      const match = line.match(/^(\s*)(?:([-*+])|(\d+)\.)\s+(.*)$/);
      if (!match) break;

      const indent = match[1].length;
      const itemOrdered = Boolean(match[3]);

      if (indent < baseIndent) break;
      if (indent === baseIndent && itemOrdered !== isOrdered) break;

      if (indent > baseIndent) {
        const nested = parseListBlock(lines, i);
        if (items.length > 0) {
          items[items.length - 1] += nested.html;
        } else {
          items.push(nested.html);
        }
        i = nested.nextIndex;
        continue;
      }

      let body = match[4];
      const taskMatch = body.match(/^\[( |x|X)\]\s+(.*)$/);
      let itemHtml = '';
      if (taskMatch) {
        const checked = taskMatch[1].toLowerCase() === 'x';
        itemHtml =
          '<span class="md-task-check">' + (checked ? '[x]' : '[ ]') + '</span>' +
          renderInlineMarkdown(taskMatch[2]);
      } else {
        itemHtml = renderInlineMarkdown(body);
      }

      i += 1;
      // Consume indented continuation lines belonging to this list item
      while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*(?:[-*+]|\d+\.)\s+/.test(lines[i])) {
        itemHtml += ' ' + renderInlineMarkdown(lines[i].trim());
        i += 1;
      }

      items.push(itemHtml);
    }

    const inner = items.map(function (item) {
      return '<li>' + item + '</li>';
    }).join('');

    return {
      html: '<' + tag + '>' + inner + '</' + tag + '>',
      nextIndex: i,
    };
  }

  /* ------------------------------------------------------------------------
     Knowledge File Fetching (with Fallback + Cache Busting)
     ------------------------------------------------------------------------ */
  async function fetchKnowledgeFile(project, forceSync) {
    if (!project) return;

    if (forceSync && persisted.mdOverrides[project.id] != null) {
      delete persisted.mdOverrides[project.id];
      saveState();
    }

    ui.knowledgeCache[project.id] = {
      status: 'loading',
      content: '',
      sourceUrl: project.knowledgeFile || '',
    };

    if (ui.route.view === 'project' && ui.route.projectId === project.id && ui.activeTab === 'knowledge') {
      render();
    }

    const candidates = [project.knowledgeFile, project.knowledgeFallback].filter(Boolean);
    let loadedText = null;
    let usedUrl = project.knowledgeFile || '';

    for (const url of candidates) {
      try {
        const response = await fetch(url, { cache: 'no-store' });
        if (response.ok) {
          loadedText = await response.text();
          usedUrl = url;
          break;
        }
      } catch (_err) {
        // Try fallback candidate
      }
    }

    if (loadedText !== null) {
      ui.knowledgeCache[project.id] = {
        status: 'loaded',
        content: loadedText,
        sourceUrl: usedUrl,
      };
      if (forceSync) {
        ui.mdEditMode = false;
        showToast('Synced fresh markdown from ' + usedUrl);
      }
    } else {
      ui.knowledgeCache[project.id] = {
        status: 'missing',
        content: '',
        sourceUrl: project.knowledgeFile || '',
      };
      if (forceSync) {
        showToast('Knowledge file not found on server yet.', true);
      }
    }

    if (ui.route.view === 'project' && ui.route.projectId === project.id && ui.activeTab === 'knowledge') {
      render();
    }
  }

  /* ------------------------------------------------------------------------
     Hash Router
     ------------------------------------------------------------------------ */
  function parseHash() {
    const rawHash = window.location.hash || '#/';
    const cleaned = rawHash.replace(/^#/, '');
    const projectMatch = cleaned.match(/^\/project\/([^/?#]+)/);
    if (projectMatch) {
      return {
        view: 'project',
        projectId: decodeURIComponent(projectMatch[1]),
      };
    }
    return { view: 'hub', projectId: null };
  }

  function onHashChange() {
    const nextRoute = parseHash();
    const projectChanged =
      nextRoute.view !== ui.route.view || nextRoute.projectId !== ui.route.projectId;

    ui.route = nextRoute;
    if (projectChanged) {
      ui.activeTab = 'checklist';
      ui.filter = 'all';
      ui.drawerOpen = false;
      ui.refDrawerOpen = false;
      ui.liveUrlEditorOpen = false;
      ui.mdEditMode = false;
    }

    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ------------------------------------------------------------------------
     Rendering: View 1 (Projects Hub)
     ------------------------------------------------------------------------ */
  function renderHub(data) {
    const projects = Array.isArray(data.projects) ? data.projects : [];
    let totalTasks = 0;
    let doneTasks = 0;
    let deployedCount = 0;
    let activeCount = 0;

    const projectCardsHtml = projects
      .map(function (project) {
        const stats = getProjectStats(project);
        totalTasks += stats.total;
        doneTasks += stats.done;

        const liveUrl = persisted.liveUrls[project.id] || '';
        if (liveUrl) deployedCount += 1;
        if (stats.effectiveStatus === 'in_progress') activeCount += 1;

        const liveIndicatorHtml = liveUrl
          ? '<a class="live-pill live-pill-active" href="' + escapeHtml(liveUrl) +
              '" target="_blank" rel="noopener noreferrer" data-stop-card="true" title="' +
              escapeHtml(liveUrl) + '">' +
              '<span class="badge-dot"></span>↗ ' + escapeHtml(formatDisplayHost(liveUrl)) +
            '</a>'
          : '<span class="live-pill">live_url: pending</span>';

        return (
          '<article class="project-card" role="link" tabindex="0" data-open-project="' + escapeHtml(project.id) + '">' +
            '<div class="project-card-top">' +
              '<div class="project-card-heading">' +
                '<span class="project-index">' + escapeHtml(project.index || '') + '</span>' +
                '<h2 class="project-title">' + escapeHtml(project.title || project.id) + '</h2>' +
              '</div>' +
              '<span class="badge badge-' + escapeHtml(stats.effectiveStatus) + '">' +
                '<span class="badge-dot"></span>' + escapeHtml(stats.effectiveStatus) +
              '</span>' +
            '</div>' +
            (project.summary
              ? '<p class="project-summary">' + escapeHtml(project.summary) + '</p>'
              : '') +
            '<div class="project-card-footer">' +
              '<div class="project-progress-group">' +
                '<div class="progress-track" aria-hidden="true">' +
                  '<div class="progress-fill" style="width:' + stats.pct + '%"></div>' +
                '</div>' +
                '<span class="project-progress-text">' +
                  '<span class="project-progress-pct">' + stats.pct + '%</span> · ' +
                  stats.done + '/' + stats.total + ' tasks' +
                '</span>' +
              '</div>' +
              '<div class="project-meta-right">' +
                (project.duration
                  ? '<span class="project-duration">' + escapeHtml(project.duration) + '</span>'
                  : '') +
                liveIndicatorHtml +
              '</div>' +
            '</div>' +
          '</article>'
        );
      })
      .join('');

    const overallPct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

    return (
      '<main class="hub-container">' +
        '<header class="hub-header">' +
          '<div>' +
            '<h1 class="hub-brand-title">' +
              '<span class="hub-brand-prefix">~/</span>' +
              escapeHtml(data.hubTitle || 'ai_eng_4months') +
            '</h1>' +
            '<p class="hub-brand-subtitle">' +
              escapeHtml(data.hubSubtitle || '5 production AI engineering sprints · curriculum & system design hub') +
            '</p>' +
          '</div>' +
          '<div class="hub-actions">' +
            '<button type="button" class="btn" data-action="export-json">export_json</button>' +
            '<button type="button" class="btn" data-action="import-json">import_json</button>' +
          '</div>' +
        '</header>' +
        '<section class="hub-stats-bar" aria-label="Portfolio summary">' +
          '<div class="stat-card">' +
            '<div class="stat-label">projects</div>' +
            '<div class="stat-value">' + projects.length + ' total</div>' +
          '</div>' +
          '<div class="stat-card">' +
            '<div class="stat-label">overall_progress</div>' +
            '<div class="stat-value stat-value-emerald">' + overallPct + '%</div>' +
          '</div>' +
          '<div class="stat-card">' +
            '<div class="stat-label">tasks_completed</div>' +
            '<div class="stat-value">' + doneTasks + '/' + totalTasks + '</div>' +
          '</div>' +
          '<div class="stat-card">' +
            '<div class="stat-label">deployed / active</div>' +
            '<div class="stat-value">' + deployedCount + ' live · ' + activeCount + ' active</div>' +
          '</div>' +
        '</section>' +
        '<div class="hub-section-header">' +
          '<span>execution_roadmap</span>' +
          '<span>click any project to open workspace</span>' +
        '</div>' +
        '<section class="project-list" aria-label="AI Engineering Projects">' +
          projectCardsHtml +
        '</section>' +
      '</main>'
    );
  }

  /* ------------------------------------------------------------------------
     Rendering: View 2 (Dedicated Project Page)
     ------------------------------------------------------------------------ */
  function renderProjectPage(data, projectId) {
    const projects = Array.isArray(data.projects) ? data.projects : [];
    const project = projects.find(function (p) {
      return p.id === projectId;
    });

    if (!project) {
      return (
        '<main class="hub-container">' +
          '<div class="empty-state-card">' +
            '<h1 class="empty-state-title">project_not_found: ' + escapeHtml(projectId) + '</h1>' +
            '<p class="empty-state-desc">This project route does not match any sprint in PORTFOLIO_DATA.</p>' +
            '<div class="empty-state-actions">' +
              '<a class="btn btn-accent" href="#/">← all_projects</a>' +
            '</div>' +
          '</div>' +
        '</main>'
      );
    }

    const liveUrl = persisted.liveUrls[project.id] || '';
    const liveBadgeHtml = liveUrl
      ? '<a class="live-pill live-pill-active" href="' + escapeHtml(liveUrl) +
          '" target="_blank" rel="noopener noreferrer" title="' + escapeHtml(liveUrl) + '">' +
          '<span class="badge-dot"></span>↗ ' + escapeHtml(formatDisplayHost(liveUrl)) +
        '</a>'
      : '<span class="live-pill">live_url: pending</span>';

    const liveEditorHtml = ui.liveUrlEditorOpen
      ? '<form class="live-url-editor-bar" id="live-url-form" novalidate>' +
          '<span class="live-url-editor-label">live_url:</span>' +
          '<input id="live-url-input" class="live-url-input" type="url" inputmode="url" ' +
            'placeholder="https://your-deployment.onrender.com" value="' + escapeHtml(liveUrl) + '" />' +
          '<button type="submit" class="btn btn-accent btn-sm">save</button>' +
          (liveUrl
            ? '<button type="button" class="btn btn-danger btn-sm" data-action="clear-live-url">clear</button>'
            : '') +
          '<button type="button" class="btn btn-sm" data-action="close-live-url">cancel</button>' +
        '</form>'
      : '';

    const showMenuBtn = ui.activeTab === 'checklist';

    const topbarHtml =
      '<header class="project-topbar">' +
        '<div class="project-topbar-inner">' +
          '<div class="topbar-left">' +
            (showMenuBtn
              ? '<button type="button" class="mobile-menu-btn" data-action="toggle-drawer" ' +
                  'aria-label="Open Phase and Day navigation" aria-expanded="' + String(ui.drawerOpen) + '">' +
                  MENU_ICON_SVG +
                '</button>'
              : '') +
            '<a class="btn back-btn" href="#/">← all_projects</a>' +
            '<span class="topbar-divider" aria-hidden="true"></span>' +
            '<div class="topbar-project-meta">' +
              '<span class="topbar-project-title" title="' + escapeHtml(project.title) + '">' +
                '<span class="project-index">' + escapeHtml(project.index || '') + '</span>' +
                escapeHtml(project.shortTitle || project.title) +
              '</span>' +
              '<div class="live-url-control">' +
                liveBadgeHtml +
                '<button type="button" class="btn btn-sm" data-action="toggle-live-url">' +
                  (liveUrl ? 'edit' : '+ set_url') +
                '</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="topbar-right">' +
            '<div class="topbar-sync-btns">' +
              '<button type="button" class="btn btn-sm" data-action="export-json" title="Export progress JSON">export</button>' +
              '<button type="button" class="btn btn-sm" data-action="import-json" title="Import progress JSON">import</button>' +
            '</div>' +
            '<div class="mode-tabs" role="tablist" aria-label="Project view mode">' +
              '<button type="button" role="tab" class="mode-tab" ' +
                'aria-selected="' + String(ui.activeTab === 'checklist') + '" ' +
                'data-switch-tab="checklist">checklist</button>' +
              '<button type="button" role="tab" class="mode-tab" ' +
                'aria-selected="' + String(ui.activeTab === 'knowledge') + '" ' +
                'data-switch-tab="knowledge">knowledge.md</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        liveEditorHtml +
      '</header>';

    const bodyHtml =
      ui.activeTab === 'knowledge'
        ? renderKnowledgeTab(project)
        : renderChecklistTab(project);

    return '<div class="project-shell">' + topbarHtml + bodyHtml + '</div>';
  }

  /* ------------------------------------------------------------------------
     Tab 1: Curriculum Checklist View
     ------------------------------------------------------------------------ */
  function renderChecklistTab(project) {
    const projectStats = getProjectStats(project);
    const dayEntries = getProjectDays(project);
    const selectedEntry = getSelectedDayEntry(project);
    const phases = Array.isArray(project.phases) ? project.phases : [];

    // Build Sidebar Navigation
    let navHtml = '';
    if (phases.length === 0) {
      navHtml =
        '<div class="empty-state-card" style="padding:18px 14px;text-align:left;">' +
          '<div class="empty-state-title" style="font-size:12px;">upcoming_sprint</div>' +
          '<p class="empty-state-desc" style="margin:0;font-size:11px;">' +
            'Phases &amp; daily tasks will appear here once this sprint starts.' +
          '</p>' +
        '</div>';
    } else {
      navHtml = phases
        .map(function (phase) {
          const days = Array.isArray(phase.days) ? phase.days : [];
          const dayButtons = days
            .map(function (day) {
              const ds = getDayStats(day);
              const isActive = selectedEntry && selectedEntry.day.id === day.id;
              const isDone = ds.total > 0 && ds.done === ds.total;
              return (
                '<button type="button" class="day-nav-btn' + (isActive ? ' is-active' : '') + '" ' +
                  'data-select-day="' + escapeHtml(day.id) + '">' +
                  '<span class="day-nav-main">' +
                    '<span class="day-nav-label">' + escapeHtml(day.label || day.id) + '</span>' +
                    '<span class="day-nav-title">' + escapeHtml(day.title || '') + '</span>' +
                  '</span>' +
                  '<span class="day-nav-count' + (isDone ? ' is-done' : '') + '">' +
                    (isDone ? '✓ ' : '') + ds.done + '/' + ds.total +
                  '</span>' +
                '</button>'
              );
            })
            .join('');

          return (
            '<div class="phase-group">' +
              '<div class="phase-title">' + escapeHtml(phase.title || phase.id) + '</div>' +
              '<div class="day-nav-list">' + dayButtons + '</div>' +
            '</div>'
          );
        })
        .join('');
    }

    const sidebarHtml =
      '<div class="drawer-backdrop' + (ui.drawerOpen ? ' is-open' : '') + '" data-action="close-drawer"></div>' +
      '<aside class="sidebar' + (ui.drawerOpen ? ' is-open' : '') + '" aria-label="Curriculum navigation">' +
        '<div class="sidebar-header">' +
          '<div class="sidebar-header-top">' +
            '<span class="sidebar-progress-title">sprint_progress</span>' +
            '<button type="button" class="btn btn-sm sidebar-close-btn" data-action="close-drawer">close</button>' +
          '</div>' +
          '<div class="sidebar-progress-meta">' +
            '<span>' + projectStats.done + '/' + projectStats.total + ' tasks</span>' +
            '<span class="project-progress-pct">' + projectStats.pct + '%</span>' +
          '</div>' +
          '<div class="progress-track" aria-hidden="true">' +
            '<div class="progress-fill" style="width:' + projectStats.pct + '%"></div>' +
          '</div>' +
        '</div>' +
        '<nav class="sidebar-nav">' + navHtml + '</nav>' +
        '<div class="sidebar-footer">' +
          '<button type="button" class="btn btn-sm" data-action="export-json">export_json</button>' +
          '<button type="button" class="btn btn-sm" data-action="import-json">import_json</button>' +
        '</div>' +
      '</aside>';

    // Build Main Content Pane
    let mainContentHtml = '';
    if (!selectedEntry) {
      mainContentHtml =
        '<div class="empty-state-card">' +
          '<span class="badge badge-' + escapeHtml(projectStats.effectiveStatus) + '" style="margin-bottom:12px;">' +
            '<span class="badge-dot"></span>' + escapeHtml(projectStats.effectiveStatus) +
          '</span>' +
          '<h1 class="empty-state-title">' + escapeHtml(project.title) + '</h1>' +
          '<p class="empty-state-desc">' +
            escapeHtml(project.summary || 'Curriculum checklist has not been populated for this sprint yet (0/0 tasks).') +
          '</p>' +
          '<p class="empty-state-desc">' +
            'You can already configure a live deployment URL above or open <strong>knowledge.md</strong> to take architecture notes.' +
          '</p>' +
          '<div class="empty-state-actions">' +
            '<button type="button" class="btn btn-accent" data-switch-tab="knowledge">open knowledge.md</button>' +
            '<a class="btn" href="#/">← all_projects</a>' +
          '</div>' +
        '</div>';
    } else {
      const phase = selectedEntry.phase;
      const day = selectedEntry.day;
      const ds = getDayStats(day);
      const tasks = Array.isArray(day.tasks) ? day.tasks : [];

      const todoCount = tasks.filter(function (t) {
        return !persisted.checked[t.id];
      }).length;
      const doneCount = tasks.length - todoCount;

      const filteredTasks = tasks.filter(function (task) {
        const isDone = Boolean(persisted.checked[task.id]);
        if (ui.filter === 'todo') return !isDone;
        if (ui.filter === 'done') return isDone;
        return true;
      });

      const taskListHtml =
        filteredTasks.length === 0
          ? '<div class="empty-state-card">' +
              '<div class="empty-state-title">' +
                (ui.filter === 'todo'
                  ? 'All tasks for ' + escapeHtml(day.label) + ' are complete.'
                  : ui.filter === 'done'
                    ? 'No completed tasks in ' + escapeHtml(day.label) + ' yet.'
                    : 'No tasks defined for this day.') +
              '</div>' +
            '</div>'
          : filteredTasks
              .map(function (task) {
                const isChecked = Boolean(persisted.checked[task.id]);
                return (
                  '<label class="task-item' + (isChecked ? ' is-checked' : '') + '">' +
                    '<span class="task-checkbox-wrap">' +
                      '<input type="checkbox" class="task-checkbox-native" ' +
                        'data-toggle-task="' + escapeHtml(task.id) + '"' +
                        (isChecked ? ' checked' : '') + ' />' +
                      '<span class="task-checkbox-box">' + (isChecked ? CHECK_ICON_SVG : '') + '</span>' +
                    '</span>' +
                    '<span class="task-content">' +
                      '<span class="task-text">' + escapeHtml(task.text) + '</span>' +
                      (task.detail
                        ? '<div class="task-detail">' + escapeHtml(task.detail) + '</div>'
                        : '') +
                    '</span>' +
                  '</label>'
                );
              })
              .join('');

      // Collapsible System Design & Trade-offs Drawer
      const systemDesign = Array.isArray(day.systemDesign) ? day.systemDesign : [];
      const tradeoffs = Array.isArray(day.tradeoffs) ? day.tradeoffs : [];
      const resources = Array.isArray(day.resources) ? day.resources : [];
      const hasReference = systemDesign.length > 0 || tradeoffs.length > 0 || resources.length > 0;

      const refCounts = [
        systemDesign.length ? systemDesign.length + ' design' : '',
        tradeoffs.length ? tradeoffs.length + ' tradeoffs' : '',
        resources.length ? resources.length + ' resources' : '',
      ]
        .filter(Boolean)
        .join(' · ');

      const refDrawerHtml = hasReference
        ? '<section class="ref-drawer' + (ui.refDrawerOpen ? ' is-open' : '') + '">' +
            '<button type="button" class="ref-drawer-toggle" data-action="toggle-ref-drawer" ' +
              'aria-expanded="' + String(ui.refDrawerOpen) + '">' +
              '<span class="ref-drawer-title-group">' +
                '<span class="ref-drawer-chevron" aria-hidden="true">▸</span>' +
                '<span>System Design &amp; Trade-offs</span>' +
                '<span class="ref-drawer-counts">(' + escapeHtml(refCounts) + ')</span>' +
              '</span>' +
              '<span class="badge">' + (ui.refDrawerOpen ? 'hide' : 'expand') + '</span>' +
            '</button>' +
            '<div class="ref-drawer-body">' +
              (systemDesign.length > 0
                ? '<div class="ref-section">' +
                    '<h3 class="ref-section-label">system_design</h3>' +
                    '<div class="ref-items">' +
                      systemDesign
                        .map(function (item) {
                          return (
                            '<div class="ref-card">' +
                              '<div class="ref-card-heading">' + escapeHtml(item.heading) + '</div>' +
                              '<div class="ref-card-body">' + escapeHtml(item.body) + '</div>' +
                            '</div>'
                          );
                        })
                        .join('') +
                    '</div>' +
                  '</div>'
                : '') +
              (tradeoffs.length > 0
                ? '<div class="ref-section">' +
                    '<h3 class="ref-section-label">tradeoffs_and_decisions</h3>' +
                    '<div class="ref-items">' +
                      tradeoffs
                        .map(function (item) {
                          return (
                            '<div class="ref-card ref-card-tradeoff">' +
                              '<div class="ref-card-heading">' + escapeHtml(item.heading) + '</div>' +
                              '<div class="ref-card-body">' + escapeHtml(item.body) + '</div>' +
                            '</div>'
                          );
                        })
                        .join('') +
                    '</div>' +
                  '</div>'
                : '') +
              (resources.length > 0
                ? '<div class="ref-section">' +
                    '<h3 class="ref-section-label">resources</h3>' +
                    '<ul class="resource-list">' +
                      resources
                        .map(function (res) {
                          return '<li>' + formatResourceString(res) + '</li>';
                        })
                        .join('') +
                    '</ul>' +
                  '</div>'
                : '') +
            '</div>' +
          '</section>'
        : '';

      // Per-Day Notes Scratchpad
      const noteKey = getNoteKey(project.id, day.id);
      const noteValue = persisted.notes[noteKey] || '';

      const notesHtml =
        '<section class="notes-card">' +
          '<div class="notes-header">' +
            '<label for="day-notes-textarea" class="notes-title">notes_scratchpad · ' + escapeHtml(day.label) + '</label>' +
            '<div class="notes-meta">' +
              '<span id="notes-save-status" class="notes-saved-badge">' +
                (noteValue ? 'saved locally' : 'auto-save ready') +
              '</span>' +
              (noteValue
                ? '<button type="button" class="btn btn-sm btn-ghost" data-action="clear-day-note">clear</button>'
                : '') +
            '</div>' +
          '</div>' +
          '<textarea id="day-notes-textarea" class="notes-textarea" ' +
            'data-note-key="' + escapeHtml(noteKey) + '" ' +
            'placeholder="Log experiment latency numbers, failure modes, bugs fixed, or interview takeaways for ' +
            escapeHtml(day.label) + '...">' +
            escapeHtml(noteValue) +
          '</textarea>' +
        '</section>';

      // Prev / Next Day Navigation
      const currentIdx = dayEntries.findIndex(function (entry) {
        return entry.day.id === day.id;
      });
      const prevEntry = currentIdx > 0 ? dayEntries[currentIdx - 1] : null;
      const nextEntry = currentIdx >= 0 && currentIdx < dayEntries.length - 1 ? dayEntries[currentIdx + 1] : null;

      const pagerHtml =
        '<div class="day-pager">' +
          (prevEntry
            ? '<button type="button" class="btn" data-select-day="' + escapeHtml(prevEntry.day.id) + '">' +
                '← ' + escapeHtml(prevEntry.day.label) +
              '</button>'
            : '<span></span>') +
          (nextEntry
            ? '<button type="button" class="btn btn-accent" data-select-day="' + escapeHtml(nextEntry.day.id) + '">' +
                escapeHtml(nextEntry.day.label) + ' →' +
              '</button>'
            : '<span></span>') +
        '</div>';

      mainContentHtml =
        '<section class="day-header-card">' +
          '<div class="day-breadcrumbs">' +
            '<span class="day-phase-pill">' + escapeHtml(phase.title || phase.id) + '</span>' +
            '<span>' + escapeHtml(day.label) + ' · ' + ds.done + '/' + ds.total + ' done (' + ds.pct + '%)</span>' +
          '</div>' +
          '<h1 class="day-title">' + escapeHtml(day.label + ': ' + day.title) + '</h1>' +
          (day.deliverable || day.keySkill
            ? '<div class="day-meta-grid">' +
                (day.deliverable
                  ? '<div class="day-meta-box">' +
                      '<div class="day-meta-key">deliverable</div>' +
                      '<div class="day-meta-val">' + escapeHtml(day.deliverable) + '</div>' +
                    '</div>'
                  : '') +
                (day.keySkill
                  ? '<div class="day-meta-box">' +
                      '<div class="day-meta-key">key_skill</div>' +
                      '<div class="day-meta-val">' + escapeHtml(day.keySkill) + '</div>' +
                    '</div>'
                  : '') +
              '</div>'
            : '') +
          '<div class="progress-track" aria-hidden="true">' +
            '<div class="progress-fill" style="width:' + ds.pct + '%"></div>' +
          '</div>' +
        '</section>' +
        '<div class="checklist-toolbar">' +
          '<div class="filter-pills" role="group" aria-label="Filter tasks">' +
            '<button type="button" class="filter-pill' + (ui.filter === 'all' ? ' is-active' : '') + '" data-filter="all">' +
              'all <span class="filter-pill-count">' + tasks.length + '</span>' +
            '</button>' +
            '<button type="button" class="filter-pill' + (ui.filter === 'todo' ? ' is-active' : '') + '" data-filter="todo">' +
              'todo <span class="filter-pill-count">' + todoCount + '</span>' +
            '</button>' +
            '<button type="button" class="filter-pill' + (ui.filter === 'done' ? ' is-active' : '') + '" data-filter="done">' +
              'done <span class="filter-pill-count">' + doneCount + '</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<section class="task-list" aria-label="Tasks for ' + escapeHtml(day.label) + '">' +
          taskListHtml +
        '</section>' +
        refDrawerHtml +
        notesHtml +
        pagerHtml;
    }

    return (
      '<div class="project-body">' +
        sidebarHtml +
        '<main class="main-pane"><div class="main-inner">' +
          mainContentHtml +
        '</div></main>' +
      '</div>'
    );
  }

  function formatResourceString(raw) {
    const escaped = escapeHtml(raw);
    return escaped.replace(/(https?:\/\/[^\s<]+)/g, function (url) {
      const cleanUrl = url.replace(/[.,;)]+$/, '');
      const trailing = url.slice(cleanUrl.length);
      return (
        '<a href="' + cleanUrl + '" target="_blank" rel="noopener noreferrer">' +
          cleanUrl +
        '</a>' + trailing
      );
    });
  }

  /* ------------------------------------------------------------------------
     Tab 2: Knowledge.md Reader & Editor
     ------------------------------------------------------------------------ */
  function renderKnowledgeTab(project) {
    const hasOverride = persisted.mdOverrides[project.id] != null;
    const cached = ui.knowledgeCache[project.id];

    // Trigger auto-fetch once if no local override and not yet fetched
    if (!hasOverride && (!cached || cached.status === 'idle')) {
      setTimeout(function () {
        fetchKnowledgeFile(project, false);
      }, 0);
    }

    const activeMarkdown = hasOverride
      ? persisted.mdOverrides[project.id]
      : cached && cached.status === 'loaded'
        ? cached.content
        : '';

    let statusBadgeHtml = '<span id="knowledge-status-badge" class="badge">loading...</span>';
    if (hasOverride) {
      statusBadgeHtml = '<span id="knowledge-status-badge" class="badge badge-in_progress"><span class="badge-dot"></span>local_edit</span>';
    } else if (cached && cached.status === 'loaded') {
      statusBadgeHtml = '<span id="knowledge-status-badge" class="badge badge-completed"><span class="badge-dot"></span>synced</span>';
    } else if (cached && cached.status === 'missing') {
      statusBadgeHtml = '<span id="knowledge-status-badge" class="badge badge-upcoming"><span class="badge-dot"></span>not_created_yet</span>';
    }

    let surfaceHtml = '';
    if (ui.mdEditMode) {
      surfaceHtml =
        '<div class="md-editor-wrap">' +
          '<div class="md-editor-hint">' +
            '<span>Edits save automatically to localStorage. Click <strong>sync_file</strong> anytime to pull fresh disk/server copy.</span>' +
            '<span id="md-char-count">' + activeMarkdown.length + ' chars</span>' +
          '</div>' +
          '<textarea id="md-editor-textarea" class="md-editor-textarea" ' +
            'placeholder="# System Design Knowledge\n\nWrite Markdown notes here...">' +
            escapeHtml(activeMarkdown) +
          '</textarea>' +
        '</div>';
    } else if (!hasOverride && (!cached || cached.status === 'loading')) {
      surfaceHtml =
        '<div class="empty-state-card">' +
          '<div class="empty-state-title">Fetching ' + escapeHtml(project.knowledgeFile || 'knowledge.md') + '...</div>' +
        '</div>';
    } else if (!hasOverride && cached && cached.status === 'missing') {
      surfaceHtml =
        '<div class="empty-state-card">' +
          '<h2 class="empty-state-title">No knowledge file published yet</h2>' +
          '<p class="empty-state-desc">' +
            'Expected file: <code>' + escapeHtml(project.knowledgeFile || './system_design_knowledge.md') + '</code>. ' +
            'Start drafting local Markdown notes now or click <strong>sync_file</strong> once it is committed.' +
          '</p>' +
          '<div class="empty-state-actions">' +
            '<button type="button" class="btn btn-accent" data-action="toggle-edit-md">edit_md (draft notes)</button>' +
            '<button type="button" class="btn" data-action="sync-file">sync_file</button>' +
          '</div>' +
        '</div>';
    } else {
      surfaceHtml = '<article class="markdown-body">' + renderMarkdown(activeMarkdown) + '</article>';
    }

    return (
      '<main class="knowledge-container">' +
        '<div class="knowledge-toolbar">' +
          '<div class="knowledge-file-info">' +
            '<span class="knowledge-file-path">' + escapeHtml((cached && cached.sourceUrl) || project.knowledgeFile || 'knowledge.md') + '</span>' +
            statusBadgeHtml +
          '</div>' +
          '<div class="knowledge-actions">' +
            '<button type="button" class="btn btn-sm" data-action="sync-file" title="Re-fetch fresh file from server and clear local edits">sync_file</button>' +
            '<button type="button" class="btn btn-sm' + (ui.mdEditMode ? ' btn-accent' : '') + '" data-action="toggle-edit-md">' +
              (ui.mdEditMode ? 'preview_md' : 'edit_md') +
            '</button>' +
            '<button type="button" class="btn btn-sm" data-action="copy-md">copy_md</button>' +
            '<button type="button" class="btn btn-sm" data-action="download-md">download .md</button>' +
          '</div>' +
        '</div>' +
        '<div class="knowledge-surface">' +
          surfaceHtml +
        '</div>' +
        '<div class="mobile-sync-bar">' +
          '<button type="button" class="btn btn-sm" data-action="export-json">export_json</button>' +
          '<button type="button" class="btn btn-sm" data-action="import-json">import_json</button>' +
        '</div>' +
      '</main>'
    );
  }

  /* ------------------------------------------------------------------------
     Main Render & Event Binding
     ------------------------------------------------------------------------ */
  function render() {
    const app = document.getElementById('app');
    if (!app) return;

    const data = getPortfolioData();
    if (!data) {
      app.innerHTML =
        '<main class="hub-container">' +
          '<div class="empty-state-card">' +
            '<h1 class="empty-state-title">PORTFOLIO_DATA unavailable</h1>' +
            '<p class="empty-state-desc">Could not load <code>./data.js</code>. Ensure data.js is served alongside index.html.</p>' +
          '</div>' +
        '</main>';
      return;
    }

    if (ui.route.view === 'project' && ui.route.projectId) {
      app.innerHTML = renderProjectPage(data, ui.route.projectId);
      if (ui.liveUrlEditorOpen) {
        const input = document.getElementById('live-url-input');
        if (input) input.focus();
      }
    } else {
      app.innerHTML = renderHub(data);
    }
  }

  function getActiveProject() {
    const data = getPortfolioData();
    if (!data || !Array.isArray(data.projects) || !ui.route.projectId) return null;
    return data.projects.find(function (p) {
      return p.id === ui.route.projectId;
    }) || null;
  }

  function getCurrentKnowledgeContent(project) {
    if (!project) return '';
    if (persisted.mdOverrides[project.id] != null) {
      return persisted.mdOverrides[project.id];
    }
    const cached = ui.knowledgeCache[project.id];
    return cached && cached.status === 'loaded' ? cached.content : '';
  }

  /* ------------------------------------------------------------------------
     Delegated Event Handlers
     ------------------------------------------------------------------------ */
  function bindGlobalEvents() {
    const app = document.getElementById('app');
    const importInput = document.getElementById('json-import-input');

    if (importInput) {
      importInput.addEventListener('change', handleImportFile);
    }

    window.addEventListener('hashchange', onHashChange);

    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        let changed = false;
        if (ui.drawerOpen) {
          ui.drawerOpen = false;
          changed = true;
        }
        if (ui.liveUrlEditorOpen) {
          ui.liveUrlEditorOpen = false;
          changed = true;
        }
        if (changed) render();
      }
    });

    if (!app) return;

    // Click delegation
    app.addEventListener('click', function (e) {
      // Allow nested live URL links inside project cards to open without triggering card navigation
      if (e.target.closest('[data-stop-card="true"]')) {
        return;
      }

      const projectCard = e.target.closest('[data-open-project]');
      if (projectCard) {
        const id = projectCard.getAttribute('data-open-project');
        if (id) window.location.hash = '#/project/' + encodeURIComponent(id);
        return;
      }

      const tabBtn = e.target.closest('[data-switch-tab]');
      if (tabBtn) {
        const nextTab = tabBtn.getAttribute('data-switch-tab');
        if (nextTab === 'checklist' || nextTab === 'knowledge') {
          ui.activeTab = nextTab;
          ui.drawerOpen = false;
          render();
        }
        return;
      }

      const dayBtn = e.target.closest('[data-select-day]');
      if (dayBtn) {
        const project = getActiveProject();
        const dayId = dayBtn.getAttribute('data-select-day');
        if (project && dayId) {
          persisted.lastDayByProject[project.id] = dayId;
          saveState();
          ui.drawerOpen = false;
          ui.refDrawerOpen = false;
          render();
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
        return;
      }

      const filterBtn = e.target.closest('[data-filter]');
      if (filterBtn) {
        const f = filterBtn.getAttribute('data-filter');
        if (f === 'all' || f === 'todo' || f === 'done') {
          ui.filter = f;
          render();
        }
        return;
      }

      const actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;

      const action = actionEl.getAttribute('data-action');
      const project = getActiveProject();

      switch (action) {
        case 'export-json':
          exportJsonState();
          break;
        case 'import-json':
          openImportDialog();
          break;
        case 'toggle-drawer':
          ui.drawerOpen = !ui.drawerOpen;
          render();
          break;
        case 'close-drawer':
          ui.drawerOpen = false;
          render();
          break;
        case 'toggle-ref-drawer':
          ui.refDrawerOpen = !ui.refDrawerOpen;
          render();
          break;
        case 'toggle-live-url':
          ui.liveUrlEditorOpen = !ui.liveUrlEditorOpen;
          render();
          break;
        case 'close-live-url':
          ui.liveUrlEditorOpen = false;
          render();
          break;
        case 'clear-live-url':
          if (project) {
            delete persisted.liveUrls[project.id];
            saveState();
            ui.liveUrlEditorOpen = false;
            showToast('Cleared live deployment URL.');
            render();
          }
          break;
        case 'clear-day-note':
          if (project) {
            const entry = getSelectedDayEntry(project);
            if (entry) {
              delete persisted.notes[getNoteKey(project.id, entry.day.id)];
              saveState();
              showToast('Cleared notes for ' + entry.day.label + '.');
              render();
            }
          }
          break;
        case 'sync-file':
          if (project) {
            fetchKnowledgeFile(project, true);
          }
          break;
        case 'toggle-edit-md':
          if (project) {
            ui.mdEditMode = !ui.mdEditMode;
            render();
          }
          break;
        case 'copy-md':
          if (project) {
            const md = getCurrentKnowledgeContent(project);
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(md).then(
                function () {
                  showToast('Copied Markdown to clipboard.');
                },
                function () {
                  showToast('Could not access clipboard.', true);
                }
              );
            } else {
              showToast('Clipboard API unavailable in this browser.', true);
            }
          }
          break;
        case 'download-md':
          if (project) {
            const md = getCurrentKnowledgeContent(project);
            triggerFileDownload(
              md,
              project.id + '_system_design_knowledge.md',
              'text/markdown;charset=utf-8'
            );
            showToast('Downloaded Markdown file.');
          }
          break;
        default:
          break;
      }
    });

    // Keyboard activation for clickable project cards
    app.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        const card = e.target.closest('[data-open-project]');
        if (card && !e.target.closest('a, button')) {
          e.preventDefault();
          const id = card.getAttribute('data-open-project');
          if (id) window.location.hash = '#/project/' + encodeURIComponent(id);
        }
      }
    });

    // Checkbox toggling
    app.addEventListener('change', function (e) {
      const taskInput = e.target.closest('[data-toggle-task]');
      if (taskInput) {
        const taskId = taskInput.getAttribute('data-toggle-task');
        if (taskId) {
          if (taskInput.checked) {
            persisted.checked[taskId] = true;
          } else {
            delete persisted.checked[taskId];
          }
          saveState();
          render();
        }
      }
    });

    // Form submit for inline Live URL editor
    app.addEventListener('submit', function (e) {
      if (e.target && e.target.id === 'live-url-form') {
        e.preventDefault();
        const project = getActiveProject();
        const input = document.getElementById('live-url-input');
        if (!project || !input) return;

        const raw = input.value.trim();
        if (!raw) {
          delete persisted.liveUrls[project.id];
          saveState();
          ui.liveUrlEditorOpen = false;
          showToast('Cleared live deployment URL.');
          render();
          return;
        }

        const normalized = normalizeExternalUrl(raw);
        if (!normalized) {
          showToast('Enter a valid http:// or https:// URL.', true);
          return;
        }

        persisted.liveUrls[project.id] = normalized;
        saveState();
        ui.liveUrlEditorOpen = false;
        showToast('Saved live deployment URL.');
        render();
      }
    });

    // Live auto-save for Notes Scratchpad & Markdown Editor
    app.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'day-notes-textarea') {
        const key = e.target.getAttribute('data-note-key');
        const val = e.target.value;
        const statusEl = document.getElementById('notes-save-status');
        if (statusEl) statusEl.textContent = 'saving...';

        clearTimeout(ui.noteSaveTimer);
        ui.noteSaveTimer = setTimeout(function () {
          if (val.length > 0) {
            persisted.notes[key] = val;
          } else {
            delete persisted.notes[key];
          }
          saveState();
          const latestStatus = document.getElementById('notes-save-status');
          if (latestStatus) latestStatus.textContent = 'saved locally';
        }, 220);
        return;
      }

      if (e.target && e.target.id === 'md-editor-textarea') {
        const project = getActiveProject();
        if (!project) return;
        persisted.mdOverrides[project.id] = e.target.value;
        saveState();
        const counter = document.getElementById('md-char-count');
        if (counter) counter.textContent = e.target.value.length + ' chars';
        const statusBadge = document.getElementById('knowledge-status-badge');
        if (statusBadge) {
          statusBadge.className = 'badge badge-in_progress';
          statusBadge.innerHTML = '<span class="badge-dot"></span>local_edit';
        }
      }
    });

    // Immediate flush when leaving notes textarea
    app.addEventListener('focusout', function (e) {
      if (e.target && e.target.id === 'day-notes-textarea') {
        clearTimeout(ui.noteSaveTimer);
        const key = e.target.getAttribute('data-note-key');
        const val = e.target.value;
        if (val.length > 0) {
          persisted.notes[key] = val;
        } else {
          delete persisted.notes[key];
        }
        saveState();
        const statusEl = document.getElementById('notes-save-status');
        if (statusEl) statusEl.textContent = val.length > 0 ? 'saved locally' : 'auto-save ready';
      }
    });
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  function init() {
    if (!window.location.hash) {
      window.history.replaceState(null, '', '#/');
    }
    ui.route = parseHash();
    bindGlobalEvents();
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
