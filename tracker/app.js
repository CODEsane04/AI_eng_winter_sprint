/* ==========================================================================
   AI Engineering & Agentic AI Roadmap Hub — Client Application
   Zero-dependency vanilla JS · Two-Track Hash Routing
   LocalStorage + JSON Sync + Optional Supabase Auth & Multi-User Cloud Sync
   Built-in XSS-safe Markdown Renderer
   ========================================================================== */

(function () {
  'use strict';

  const ANON_STORAGE_KEY = 'ai_eng_4months_tracker_v1';
  const USER_STORAGE_PREFIX = 'ai_eng_4months_tracker_user_';

  const CHECK_ICON_SVG =
    '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">' +
    '<path d="M2.2 6.2L4.8 8.8L9.8 3.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';

  const MENU_ICON_SVG =
    '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">' +
    '<path d="M2.5 4.5H15.5M2.5 9H15.5M2.5 13.5H15.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
    '</svg>';

  const LANDING_ICONS_LEFT = [
    { file: 'gemini.svg', label: 'Gemini', slot: 'l1' },
    { file: 'antigravity.svg', label: 'Antigravity', slot: 'l2' },
    { file: 'claude.svg', label: 'Claude Code', slot: 'l3' },
    { file: 'chatgpt.svg', label: 'ChatGPT', slot: 'l4' },
    { file: 'huggingface.svg', label: 'Hugging Face', slot: 'l5' },
  ];

  const LANDING_ICONS_RIGHT = [
    { file: 'llama.svg', label: 'Llama', slot: 'r1' },
    { file: 'mistral.svg', label: 'Mistral', slot: 'r2' },
    { file: 'deepseek.svg', label: 'DeepSeek', slot: 'r3' },
    { file: 'ollama.svg', label: 'Ollama', slot: 'r4' },
    { file: 'mcp.svg', label: 'MCP', slot: 'r5' },
  ];

  /* ------------------------------------------------------------------------
     Runtime State
     ------------------------------------------------------------------------ */
  const auth = {
    authReady: false,
    user: null,
    pendingRoute: null,
    syncStatus: 'local', // 'local' | 'syncing' | 'synced' | 'error'
    pendingWrites: 0,
    lastSyncedUserId: null,
    syncInFlight: false,
    landingMode: 'sign_in', // 'sign_in' | 'sign_up'
    landingBusy: false,
    landingError: '',
    landingSuccess: '',
    emailDraft: '',
  };

  let persisted = cloneDefaultState();

  const ui = {
    route: { view: 'hub', trackId: null, projectId: null },
    activeTab: 'checklist', // 'checklist' | 'reading' | 'knowledge'
    filter: 'all', // 'all' | 'todo' | 'done'
    readingFilter: 'all', // 'all' | 'must_read' | 'unread' | 'read'
    drawerOpen: false,
    refDrawerOpen: false,
    essentialsOpen: false,
    liveUrlEditorOpen: false,
    mdEditMode: false,
    knowledgeCache: {}, // projectId -> { status: 'idle'|'loading'|'loaded'|'missing'|'no_file', content, sourceUrl }
    readingSource: 'local_bundle', // 'local_bundle' | 'supabase_db'
    dbReadings: null, // { byProject, essentialByTrack }
    noteSaveTimer: null,
    noteCloudTimer: null,
    mdCloudTimer: null,
  };

  /* ------------------------------------------------------------------------
     Supabase Client Accessor
     ------------------------------------------------------------------------ */
  function getSupabaseSync() {
    if (typeof window !== 'undefined' && window.SUPABASE_SYNC) {
      return window.SUPABASE_SYNC;
    }
    return null;
  }

  function isCloudReady() {
    const sync = getSupabaseSync();
    return Boolean(auth.user && sync && typeof sync.isAvailable === 'function' && sync.isAvailable());
  }

  /* ------------------------------------------------------------------------
     State Persistence, Namespacing & JSON Export/Import
     ------------------------------------------------------------------------ */
  function cloneDefaultState() {
    return {
      version: 2,
      updatedAt: null,
      checkedTasks: {},
      checkedReadings: {},
      notes: {},
      liveUrls: {},
      knowledgeOverrides: {},
      lastDayByProject: {},
    };
  }

  function sanitizeImportedState(input) {
    const clean = cloneDefaultState();
    if (!input || typeof input !== 'object') return clean;

    // Support both v2 (checkedTasks) and v1 (checked) keys seamlessly
    const rawTasks =
      input.checkedTasks && typeof input.checkedTasks === 'object'
        ? input.checkedTasks
        : input.checked && typeof input.checked === 'object'
          ? input.checked
          : null;
    if (rawTasks) {
      for (const [k, v] of Object.entries(rawTasks)) {
        if (v === true) clean.checkedTasks[String(k)] = true;
      }
    }

    if (input.checkedReadings && typeof input.checkedReadings === 'object') {
      for (const [k, v] of Object.entries(input.checkedReadings)) {
        if (v === true) clean.checkedReadings[String(k)] = true;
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

    // Support both v2 (knowledgeOverrides) and v1 (mdOverrides)
    const rawMd =
      input.knowledgeOverrides && typeof input.knowledgeOverrides === 'object'
        ? input.knowledgeOverrides
        : input.mdOverrides && typeof input.mdOverrides === 'object'
          ? input.mdOverrides
          : null;
    if (rawMd) {
      for (const [k, v] of Object.entries(rawMd)) {
        if (typeof v === 'string') clean.knowledgeOverrides[String(k)] = v;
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

  function getActiveStorageKey() {
    if (auth.user && auth.user.id) {
      return USER_STORAGE_PREFIX + auth.user.id;
    }
    return ANON_STORAGE_KEY;
  }

  function loadStateFromKey(key) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return cloneDefaultState();
      return sanitizeImportedState(JSON.parse(raw));
    } catch (_err) {
      return cloneDefaultState();
    }
  }

  function saveStateToKey(key, stateObj) {
    stateObj.updatedAt = new Date().toISOString();
    try {
      window.localStorage.setItem(key, JSON.stringify(stateObj));
    } catch (_err) {
      showToast('Storage quota exceeded — export JSON to back up.', true);
    }
  }

  function saveState() {
    saveStateToKey(getActiveStorageKey(), persisted);
  }

  function hasAnyProgress(stateObj) {
    if (!stateObj) return false;
    return (
      Object.keys(stateObj.checkedTasks || {}).length > 0 ||
      Object.keys(stateObj.checkedReadings || {}).length > 0 ||
      Object.keys(stateObj.notes || {}).length > 0 ||
      Object.keys(stateObj.liveUrls || {}).length > 0 ||
      Object.keys(stateObj.knowledgeOverrides || {}).length > 0
    );
  }

  function mergeStates(preferredState, fallbackState) {
    const merged = cloneDefaultState();
    const pref = sanitizeImportedState(preferredState);
    const fall = sanitizeImportedState(fallbackState);

    // Union of checked tasks & readings so progress is never lost
    for (const [k, v] of Object.entries(fall.checkedTasks)) {
      if (v === true) merged.checkedTasks[k] = true;
    }
    for (const [k, v] of Object.entries(pref.checkedTasks)) {
      if (v === true) merged.checkedTasks[k] = true;
    }

    for (const [k, v] of Object.entries(fall.checkedReadings)) {
      if (v === true) merged.checkedReadings[k] = true;
    }
    for (const [k, v] of Object.entries(pref.checkedReadings)) {
      if (v === true) merged.checkedReadings[k] = true;
    }

    // Prefer primary state when present, retain fallback-only entries
    merged.notes = Object.assign({}, fall.notes, pref.notes);
    merged.liveUrls = Object.assign({}, fall.liveUrls, pref.liveUrls);
    merged.knowledgeOverrides = Object.assign({}, fall.knowledgeOverrides, pref.knowledgeOverrides);
    merged.lastDayByProject = Object.assign({}, fall.lastDayByProject, pref.lastDayByProject);
    merged.updatedAt = new Date().toISOString();
    return merged;
  }

  function hasUnsyncedLocalDiff(cloudState, mergedState) {
    const cloud = sanitizeImportedState(cloudState);
    for (const k of Object.keys(mergedState.checkedTasks)) {
      if (!cloud.checkedTasks[k]) return true;
    }
    for (const k of Object.keys(mergedState.checkedReadings)) {
      if (!cloud.checkedReadings[k]) return true;
    }
    for (const [k, v] of Object.entries(mergedState.notes)) {
      if (v && cloud.notes[k] !== v) return true;
    }
    for (const [k, v] of Object.entries(mergedState.liveUrls)) {
      if (v && cloud.liveUrls[k] !== v) return true;
    }
    for (const [k, v] of Object.entries(mergedState.knowledgeOverrides)) {
      if (v != null && cloud.knowledgeOverrides[k] !== v) return true;
    }
    return false;
  }

  function exportJsonState() {
    const payload = JSON.stringify(
      {
        version: 2,
        exportedAt: new Date().toISOString(),
        checkedTasks: persisted.checkedTasks,
        checkedReadings: persisted.checkedReadings,
        notes: persisted.notes,
        liveUrls: persisted.liveUrls,
        knowledgeOverrides: persisted.knowledgeOverrides,
        lastDayByProject: persisted.lastDayByProject,
      },
      null,
      2
    );
    const stamp = new Date().toISOString().slice(0, 10);
    triggerFileDownload(payload, 'ai-eng-roadmap-' + stamp + '.json', 'application/json');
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

        if (isCloudReady()) {
          const sync = getSupabaseSync();
          const userId = auth.user.id;
          runCloudWrite(function () {
            return sync.mergeLocalToCloud(userId, persisted);
          });
        }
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
     Supabase Cloud Sync & Auth Lifecycle
     ------------------------------------------------------------------------ */
  function updateSyncBadgesInDom() {
    const badges = document.querySelectorAll('[data-sync-badge]');
    const info = getSyncBadgeMeta();
    badges.forEach(function (el) {
      el.className = 'sync-pill ' + info.cls;
      el.innerHTML = '<span class="badge-dot"></span>' + escapeHtml(info.label);
    });
  }

  function getSyncBadgeMeta() {
    if (!auth.user) {
      return { cls: 'sync-pill-local', label: 'local_only' };
    }
    if (auth.syncStatus === 'syncing') {
      return { cls: 'sync-pill-syncing', label: 'syncing...' };
    }
    if (auth.syncStatus === 'error') {
      return { cls: 'sync-pill-error', label: 'sync_err' };
    }
    return { cls: 'sync-pill-synced', label: 'synced' };
  }

  async function runCloudWrite(fn) {
    if (!isCloudReady()) return;
    auth.pendingWrites += 1;
    auth.syncStatus = 'syncing';
    updateSyncBadgesInDom();

    try {
      const result = await fn();
      if (result && result.error) {
        throw result.error;
      }
      auth.pendingWrites = Math.max(0, auth.pendingWrites - 1);
      if (auth.pendingWrites === 0) {
        auth.syncStatus = 'synced';
      }
    } catch (_err) {
      auth.pendingWrites = Math.max(0, auth.pendingWrites - 1);
      auth.syncStatus = 'error';
      showToast('Cloud sync error — changes saved locally.', true);
    } finally {
      updateSyncBadgesInDom();
    }
  }

  function syncProjectSettingsToCloud(projectId) {
    if (!isCloudReady() || !projectId) return;
    const sync = getSupabaseSync();
    const userId = auth.user.id;
    const liveUrl = persisted.liveUrls[projectId] || null;
    const knowledgeOverride =
      persisted.knowledgeOverrides[projectId] != null
        ? persisted.knowledgeOverrides[projectId]
        : null;

    runCloudWrite(function () {
      return sync.upsertProjectSettings(userId, projectId, {
        live_url: liveUrl,
        knowledge_override: knowledgeOverride,
      });
    });
  }

  async function loadReadingLinksFromSupabase() {
    const sync = getSupabaseSync();
    if (!sync || typeof sync.isAvailable !== 'function' || !sync.isAvailable()) {
      return;
    }
    if (typeof sync.fetchReadingLinks !== 'function') return;

    try {
      const res = await sync.fetchReadingLinks();
      if (!res || res.error) return;

      const byProject = res.byProject && typeof res.byProject === 'object' ? res.byProject : {};
      const essentialByTrack =
        res.essentialByTrack && typeof res.essentialByTrack === 'object'
          ? res.essentialByTrack
          : {};

      const hasProjectRows = Object.values(byProject).some(function (arr) {
        return Array.isArray(arr) && arr.length > 0;
      });
      const hasEssentialRows = Object.values(essentialByTrack).some(function (arr) {
        return Array.isArray(arr) && arr.length > 0;
      });

      if (hasProjectRows || hasEssentialRows) {
        ui.dbReadings = { byProject: byProject, essentialByTrack: essentialByTrack };
        ui.readingSource = 'supabase_db';
        if (auth.user) {
          render();
        }
      }
    } catch (_err) {
      // Seamless fallback to local data.js bundle
    }
  }

  function capturePendingRouteFromHash(rawHash) {
    const h = String(rawHash || '').trim();
    if (/^#\/(?:track|project)\/.+/.test(h)) {
      auth.pendingRoute = h;
    }
  }

  function applyPendingRouteIfAny() {
    if (!auth.pendingRoute) {
      ui.route = parseHash();
      return;
    }
    const targetHash = auth.pendingRoute;
    auth.pendingRoute = null;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    ui.route = parseHash();
  }

  async function handleUserSignedIn(user) {
    if (!user || !user.id) return;
    if (auth.lastSyncedUserId === user.id || auth.syncInFlight) {
      auth.user = user;
      auth.authReady = true;
      applyPendingRouteIfAny();
      render();
      return;
    }

    auth.user = user;
    auth.authReady = true;
    auth.syncInFlight = true;
    auth.syncStatus = 'syncing';
    auth.landingBusy = false;
    auth.landingError = '';
    auth.landingSuccess = '';

    const sync = getSupabaseSync();
    const anonState = loadStateFromKey(ANON_STORAGE_KEY);
    const cachedUserState = loadStateFromKey(USER_STORAGE_PREFIX + user.id);
    const localCombined = mergeStates(cachedUserState, anonState);
    persisted = localCombined;
    applyPendingRouteIfAny();
    render();

    try {
      const pulled = await sync.pullUserState(user.id);
      if (pulled && pulled.error) {
        throw pulled.error;
      }

      const cloudState = sanitizeImportedState(pulled || {});
      const merged = mergeStates(cloudState, localCombined);
      persisted = merged;
      saveStateToKey(USER_STORAGE_PREFIX + user.id, persisted);

      if (hasUnsyncedLocalDiff(cloudState, merged)) {
        const mergeRes = await sync.mergeLocalToCloud(user.id, merged);
        if (mergeRes && mergeRes.error) {
          throw mergeRes.error;
        }
      }

      // Clear legacy anonymous cache after successful cloud merge so another
      // user on this browser never inherits this user's local progress
      if (hasAnyProgress(anonState)) {
        try {
          window.localStorage.removeItem(ANON_STORAGE_KEY);
        } catch (_e) {
          // ignore
        }
      }

      auth.lastSyncedUserId = user.id;
      auth.syncStatus = 'synced';
    } catch (_err) {
      // Fall back to merged local cache cleanly if tables are not migrated or offline
      persisted = localCombined;
      saveStateToKey(USER_STORAGE_PREFIX + user.id, persisted);
      auth.lastSyncedUserId = user.id;
      auth.syncStatus = 'error';
      showToast('Signed in, but cloud sync failed — using local cache.', true);
    } finally {
      auth.syncInFlight = false;
      render();
    }
  }

  function handleUserSignedOutState() {
    clearTimeout(ui.noteSaveTimer);
    clearTimeout(ui.noteCloudTimer);
    clearTimeout(ui.mdCloudTimer);
    auth.user = null;
    auth.authReady = true;
    auth.syncStatus = 'local';
    auth.pendingWrites = 0;
    auth.lastSyncedUserId = null;
    auth.syncInFlight = false;
    auth.pendingRoute = null;
    auth.landingMode = 'sign_in';
    auth.landingBusy = false;
    auth.landingError = '';
    auth.landingSuccess = '';

    persisted = cloneDefaultState();
    ui.knowledgeCache = {};
    ui.activeTab = 'checklist';
    ui.filter = 'all';
    ui.readingFilter = 'all';
    ui.drawerOpen = false;
    ui.refDrawerOpen = false;
    ui.essentialsOpen = false;
    ui.liveUrlEditorOpen = false;
    ui.mdEditMode = false;

    if (window.location.hash !== '#/') {
      window.history.replaceState(null, '', '#/');
    }
    ui.route = { view: 'hub', trackId: null, projectId: null };
    render();
  }

  async function performSignOut() {
    const sync = getSupabaseSync();
    if (sync && typeof sync.signOut === 'function') {
      try {
        await sync.signOut();
      } catch (_err) {
        // Still reset local session state cleanly
      }
    }
    handleUserSignedOutState();
    showToast('Signed out.');
  }

  async function initSupabaseAuth() {
    const sync = getSupabaseSync();
    if (!sync || typeof sync.isAvailable !== 'function' || !sync.isAvailable()) {
      auth.authReady = true;
      render();
      return;
    }

    if (typeof sync.onAuthStateChange === 'function') {
      sync.onAuthStateChange(function (user) {
        if (user && user.id) {
          handleUserSignedIn(user);
        } else if (auth.user) {
          handleUserSignedOutState();
        }
      });
    }

    if (typeof sync.getSession === 'function') {
      try {
        const res = await sync.getSession();
        if (res && res.user && res.user.id) {
          await handleUserSignedIn(res.user);
        }
      } catch (_err) {
        // Fall through to landing gate cleanly
      } finally {
        auth.authReady = true;
        render();
      }
    } else {
      auth.authReady = true;
      render();
    }
  }

  /* ------------------------------------------------------------------------
     Helpers: HTML Escaping, URL Safety, Tracks & Portfolio Queries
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
    if (
      trimmed.startsWith('#') ||
      trimmed.startsWith('/') ||
      trimmed.startsWith('./') ||
      trimmed.startsWith('../')
    ) {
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

  function getTracks(data) {
    if (data && Array.isArray(data.tracks) && data.tracks.length > 0) {
      return data.tracks;
    }
    return [
      {
        id: 'ai-engineering',
        index: '01',
        title: 'AI Engineering Core Track',
        shortTitle: 'AI Engineering',
        tagline: (data && data.hubSubtitle) || '5 production AI engineering sprints',
        badge: ((data && Array.isArray(data.projects) ? data.projects.length : 0) + ' projects'),
        status: 'in_progress',
        minimumPathIds: [],
        essentialReadings: [],
      },
    ];
  }

  function getTrackById(data, trackId) {
    return (
      getTracks(data).find(function (t) {
        return t.id === trackId;
      }) || null
    );
  }

  function getTrackProjects(data, trackId) {
    const projects = Array.isArray(data && data.projects) ? data.projects : [];
    return projects.filter(function (p) {
      return (p.trackId || 'ai-engineering') === trackId;
    });
  }

  function getProjectReadingList(project) {
    if (!project) return [];
    if (
      ui.readingSource === 'supabase_db' &&
      ui.dbReadings &&
      ui.dbReadings.byProject &&
      Array.isArray(ui.dbReadings.byProject[project.id]) &&
      ui.dbReadings.byProject[project.id].length > 0
    ) {
      return ui.dbReadings.byProject[project.id];
    }
    return Array.isArray(project.readingList) ? project.readingList : [];
  }

  function getTrackEssentialReadings(track) {
    if (!track) return [];
    if (
      ui.readingSource === 'supabase_db' &&
      ui.dbReadings &&
      ui.dbReadings.essentialByTrack &&
      Array.isArray(ui.dbReadings.essentialByTrack[track.id]) &&
      ui.dbReadings.essentialByTrack[track.id].length > 0
    ) {
      return ui.dbReadings.essentialByTrack[track.id];
    }
    return Array.isArray(track.essentialReadings) ? track.essentialReadings : [];
  }

  function getReadingStats(items) {
    const list = Array.isArray(items) ? items : [];
    const total = list.length;
    let done = 0;
    for (const item of list) {
      if (item && persisted.checkedReadings[item.id]) done += 1;
    }
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { done: done, total: total, pct: pct };
  }

  function getProjectDays(project) {
    const days = [];
    const phases = Array.isArray(project && project.phases) ? project.phases : [];
    for (const phase of phases) {
      const phaseDays = Array.isArray(phase && phase.days) ? phase.days : [];
      for (const day of phaseDays) {
        days.push({ phase: phase, day: day });
      }
    }
    return days;
  }

  function getDayStats(day) {
    const tasks = Array.isArray(day && day.tasks) ? day.tasks : [];
    const total = tasks.length;
    let done = 0;
    for (const task of tasks) {
      if (persisted.checkedTasks[task.id]) done += 1;
    }
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { done: done, total: total, pct: pct };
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
    const effectiveStatus =
      total > 0 && done === total
        ? 'completed'
        : done > 0
          ? 'in_progress'
          : project.status || 'upcoming';
    return { done: done, total: total, pct: pct, effectiveStatus: effectiveStatus };
  }

  function getTrackStats(data, track) {
    const projects = getTrackProjects(data, track.id);
    let totalTasks = 0;
    let doneTasks = 0;
    let deployedCount = 0;
    const readingMap = new Map();

    for (const project of projects) {
      const ps = getProjectStats(project);
      totalTasks += ps.total;
      doneTasks += ps.done;
      if (persisted.liveUrls[project.id]) deployedCount += 1;
      for (const item of getProjectReadingList(project)) {
        if (item && item.id) readingMap.set(item.id, item);
      }
    }

    for (const ess of getTrackEssentialReadings(track)) {
      if (ess && ess.id) readingMap.set(ess.id, ess);
    }

    const totalReadings = readingMap.size;
    let doneReadings = 0;
    readingMap.forEach(function (_item, id) {
      if (persisted.checkedReadings[id]) doneReadings += 1;
    });

    const taskPct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
    const readingPct = totalReadings > 0 ? Math.round((doneReadings / totalReadings) * 100) : 0;
    const effectiveStatus =
      totalTasks > 0 && doneTasks === totalTasks
        ? 'completed'
        : track.status || 'in_progress';

    return {
      projectCount: projects.length,
      doneTasks: doneTasks,
      totalTasks: totalTasks,
      taskPct: taskPct,
      doneReadings: doneReadings,
      totalReadings: totalReadings,
      readingPct: readingPct,
      deployedCount: deployedCount,
      effectiveStatus: effectiveStatus,
    };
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
    return projectId + ':' + dayId;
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
     ordered/unordered/task lists, safe links, horizontal rules, and skips
     standalone HTML comments outside code blocks.
     ------------------------------------------------------------------------ */
  function applyInlineEmphasis(escapedText) {
    let text = escapedText;
    text = text.replace(/\*\*\*([^*\n]+)\*\*\*/g, '<strong><em>$1</em></strong>');
    text = text.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
    text = text.replace(
      /(^|[^A-Za-z0-9_])__([^_\n]+)__(?=$|[^A-Za-z0-9_])/g,
      '$1<strong>$2</strong>'
    );
    text = text.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
    text = text.replace(
      /(^|[^A-Za-z0-9_])_([^_\n]+)_(?=$|[^A-Za-z0-9_])/g,
      '$1<em>$2</em>'
    );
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

    // 2. Markdown links [label](url) with strict protocol validation
    text = text.replace(
      /\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g,
      function (_m, label, rawUrl) {
        const unescapedUrl = rawUrl.replace(/&amp;/g, '&');
        const formattedLabel = applyInlineEmphasis(label);
        if (!isSafeHref(unescapedUrl)) {
          return formattedLabel;
        }
        const isExternal = /^https?:\/\//i.test(unescapedUrl);
        const attrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
        const idx = tokens.length;
        tokens.push(
          '<a href="' + escapeHtml(unescapedUrl) + '"' + attrs + '>' + formattedLabel + '</a>'
        );
        return '\u0000TOK' + idx + '\u0000';
      }
    );

    // 3. Bold + Italic, Bold, Italic, Strikethrough
    text = applyInlineEmphasis(text);

    // 4. Restore protected tokens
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
        if (i < lines.length) i += 1;
        const escapedCode = escapeHtml(codeLines.join('\n'));
        html.push(
          '<div class="md-code-block">' +
            '<div class="md-code-header"><span>' + escapeHtml(lang) + '</span></div>' +
            '<pre><code>' + escapedCode + '</code></pre>' +
          '</div>'
        );
        continue;
      }

      // Skip standalone HTML comments outside code blocks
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

      // Heading
      const headingMatch = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const content = headingMatch[2];
        const slug = content
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
        html.push(
          '<h' +
            level +
            (slug ? ' id="' + escapeHtml(slug) + '"' : '') +
            '>' +
            renderInlineMarkdown(content) +
            '</h' +
            level +
            '>'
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
          tableHtml +=
            '<th style="text-align:' + align + '">' + renderInlineMarkdown(cell) + '</th>';
        });
        tableHtml += '</tr></thead><tbody>';
        rows.forEach(function (row) {
          tableHtml += '<tr>';
          headers.forEach(function (_h, colIdx) {
            const align = aligns[colIdx] || 'left';
            const cell = row[colIdx] != null ? row[colIdx] : '';
            tableHtml +=
              '<td style="text-align:' + align + '">' + renderInlineMarkdown(cell) + '</td>';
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

      // Lists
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
        if (i + 1 < lines.length) {
          const nextMatch = lines[i + 1].match(/^(\s*)(?:([-*+])|(\d+)\.)\s+(.*)$/);
          if (
            nextMatch &&
            nextMatch[1].length >= baseIndent &&
            Boolean(nextMatch[3]) === isOrdered
          ) {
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

      const body = match[4];
      const taskMatch = body.match(/^\[( |x|X)\]\s+(.*)$/);
      let itemHtml = '';
      if (taskMatch) {
        const checked = taskMatch[1].toLowerCase() === 'x';
        itemHtml =
          '<span class="md-task-check">' +
          (checked ? '[x]' : '[ ]') +
          '</span>' +
          renderInlineMarkdown(taskMatch[2]);
      } else {
        itemHtml = renderInlineMarkdown(body);
      }

      i += 1;
      while (
        i < lines.length &&
        /^\s{2,}\S/.test(lines[i]) &&
        !/^\s*(?:[-*+]|\d+\.)\s+/.test(lines[i])
      ) {
        itemHtml += ' ' + renderInlineMarkdown(lines[i].trim());
        i += 1;
      }

      items.push(itemHtml);
    }

    const inner = items
      .map(function (item) {
        return '<li>' + item + '</li>';
      })
      .join('');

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

    const candidates = [project.knowledgeFile, project.knowledgeFallback].filter(Boolean);

    if (forceSync && persisted.knowledgeOverrides[project.id] != null) {
      delete persisted.knowledgeOverrides[project.id];
      saveState();
      syncProjectSettingsToCloud(project.id);
    }

    if (candidates.length === 0) {
      ui.knowledgeCache[project.id] = {
        status: 'no_file',
        content: '',
        sourceUrl: '',
      };
      if (forceSync) {
        ui.mdEditMode = false;
        showToast('No remote knowledge.md configured for this project.');
      }
      if (
        ui.route.view === 'project' &&
        ui.route.projectId === project.id &&
        ui.activeTab === 'knowledge'
      ) {
        render();
      }
      return;
    }

    ui.knowledgeCache[project.id] = {
      status: 'loading',
      content: '',
      sourceUrl: project.knowledgeFile || '',
    };

    if (
      ui.route.view === 'project' &&
      ui.route.projectId === project.id &&
      ui.activeTab === 'knowledge'
    ) {
      render();
    }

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

    if (
      ui.route.view === 'project' &&
      ui.route.projectId === project.id &&
      ui.activeTab === 'knowledge'
    ) {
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
        trackId: null,
        projectId: decodeURIComponent(projectMatch[1]),
      };
    }

    const trackMatch = cleaned.match(/^\/track\/([^/?#]+)/);
    if (trackMatch) {
      return {
        view: 'track',
        trackId: decodeURIComponent(trackMatch[1]),
        projectId: null,
      };
    }

    return { view: 'hub', trackId: null, projectId: null };
  }

  function onHashChange() {
    if (!auth.user) {
      capturePendingRouteFromHash(window.location.hash);
      ui.route = parseHash();
      render();
      return;
    }

    const nextRoute = parseHash();
    const routeChanged =
      nextRoute.view !== ui.route.view ||
      nextRoute.trackId !== ui.route.trackId ||
      nextRoute.projectId !== ui.route.projectId;

    ui.route = nextRoute;
    if (routeChanged) {
      ui.activeTab = 'checklist';
      ui.filter = 'all';
      ui.readingFilter = 'all';
      ui.drawerOpen = false;
      ui.refDrawerOpen = false;
      ui.essentialsOpen = false;
      ui.liveUrlEditorOpen = false;
      ui.mdEditMode = false;
    }

    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ------------------------------------------------------------------------
     View 0: Pure-Black Boot Screen & AI Arc Auth-Gated Landing Page
     ------------------------------------------------------------------------ */
  function renderBootView() {
    return (
      '<main class="boot-screen" aria-busy="true" aria-label="Initializing session">' +
        '<h1 class="boot-brand">AI Arc</h1>' +
        '<div class="boot-status">' +
          '<span class="boot-pulse-dot" aria-hidden="true"></span>' +
          '<span>initializing session...</span>' +
        '</div>' +
      '</main>'
    );
  }

  function renderFloatingChip(item) {
    return (
      '<div class="floating-chip floating-chip-' + escapeHtml(item.slot) + '">' +
        '<img class="floating-chip-icon" src="./assets/icons/' +
          escapeHtml(item.file) +
          '" alt="" width="20" height="20" decoding="async" />' +
        '<span class="floating-chip-label">' + escapeHtml(item.label) + '</span>' +
      '</div>'
    );
  }

  function renderLandingView() {
    const sync = getSupabaseSync();
    const available = Boolean(sync && typeof sync.isAvailable === 'function' && sync.isAvailable());
    const isSignUp = auth.landingMode === 'sign_up';

    let statusHtml = '';
    if (auth.landingError) {
      statusHtml =
        '<div class="landing-status landing-status-error" role="alert">' +
          escapeHtml(auth.landingError) +
        '</div>';
    } else if (auth.landingSuccess) {
      statusHtml =
        '<div class="landing-status landing-status-success" role="status">' +
          escapeHtml(auth.landingSuccess) +
        '</div>';
    } else if (!available) {
      statusHtml =
        '<div class="landing-status landing-status-offline" role="status">' +
          'Cloud authentication requires a connection to Supabase. Reconnect and reload to sign in.' +
        '</div>';
    }

    const leftIconsHtml = LANDING_ICONS_LEFT.map(renderFloatingChip).join('');
    const rightIconsHtml = LANDING_ICONS_RIGHT.map(renderFloatingChip).join('');

    const ctaText = auth.landingBusy
      ? isSignUp
        ? 'creating_account...'
        : 'signing_in...'
      : isSignUp
        ? 'create_account →'
        : 'sign_in →';

    return (
      '<main class="landing-page">' +
        '<div class="landing-stage">' +
          '<aside class="landing-cluster landing-cluster-left" aria-label="Featured AI tools">' +
            leftIconsHtml +
          '</aside>' +
          '<section class="landing-center" aria-label="AI Arc authentication">' +
            '<header class="landing-hero">' +
              '<p class="landing-eyebrow">// ai_engineering + agentic_ai_roadmap</p>' +
              '<h1 class="landing-title">AI Arc</h1>' +
              '<p class="landing-subtitle">' +
                '18 production projects, curated reading lists &amp; cloud-synced progress.' +
              '</p>' +
            '</header>' +
            '<div class="landing-auth-card">' +
              '<div class="landing-auth-tabs" role="tablist" aria-label="Authentication mode">' +
                '<button type="button" role="tab" class="landing-auth-tab" ' +
                  'aria-selected="' + String(!isSignUp) + '" ' +
                  'data-landing-auth-mode="sign_in">sign_in</button>' +
                '<button type="button" role="tab" class="landing-auth-tab" ' +
                  'aria-selected="' + String(isSignUp) + '" ' +
                  'data-landing-auth-mode="sign_up">create_account</button>' +
              '</div>' +
              '<form id="landing-auth-form" class="landing-auth-form" novalidate>' +
                statusHtml +
                '<div class="landing-field">' +
                  '<label for="landing-auth-email" class="landing-label">email</label>' +
                  '<input id="landing-auth-email" class="landing-input" type="email" ' +
                    'autocomplete="email" placeholder="you@domain.com" ' +
                    'value="' + escapeHtml(auth.emailDraft) + '" />' +
                '</div>' +
                '<div class="landing-field">' +
                  '<label for="landing-auth-password" class="landing-label">password</label>' +
                  '<input id="landing-auth-password" class="landing-input" type="password" ' +
                    'minlength="6" autocomplete="' + (isSignUp ? 'new-password' : 'current-password') + '" ' +
                    'placeholder="minimum 6 characters" />' +
                '</div>' +
                '<button type="submit" class="landing-cta-btn"' +
                  (auth.landingBusy || !available ? ' disabled' : '') + '>' +
                  escapeHtml(ctaText) +
                '</button>' +
              '</form>' +
              '<p class="landing-card-footnote">cloud_sync · row-level security · supabase</p>' +
            '</div>' +
          '</section>' +
          '<aside class="landing-cluster landing-cluster-right" aria-label="Featured open-source and protocol tools">' +
            rightIconsHtml +
          '</aside>' +
        '</div>' +
      '</main>'
    );
  }

  /* ------------------------------------------------------------------------
     Shared UI Components: Auth Control, Project Card, Reading Card, Modal
     ------------------------------------------------------------------------ */
  function renderAuthControl(compact) {
    const syncMeta = getSyncBadgeMeta();
    const btnSize = compact ? ' btn-sm' : '';

    if (auth.user) {
      const email = auth.user.email || 'signed_in';
      return (
        '<div class="auth-control">' +
          '<span class="auth-email" title="' + escapeHtml(email) + '">' +
            escapeHtml(email) +
          '</span>' +
          '<span class="sync-pill ' + syncMeta.cls + '" data-sync-badge="true">' +
            '<span class="badge-dot"></span>' + escapeHtml(syncMeta.label) +
          '</span>' +
          '<button type="button" class="btn' + btnSize + '" data-action="sign-out">sign_out</button>' +
        '</div>'
      );
    }

    return (
      '<div class="auth-control">' +
        '<span class="sync-pill ' + syncMeta.cls + '" data-sync-badge="true">' +
          '<span class="badge-dot"></span>' + escapeHtml(syncMeta.label) +
        '</span>' +
        '<button type="button" class="btn btn-accent' + btnSize + '" data-action="open-auth-modal">sign_in</button>' +
      '</div>'
    );
  }

  function renderProjectListCard(project) {
    const stats = getProjectStats(project);
    const liveUrl = persisted.liveUrls[project.id] || '';

    const liveIndicatorHtml = liveUrl
      ? '<a class="live-pill live-pill-active" href="' +
          escapeHtml(liveUrl) +
          '" target="_blank" rel="noopener noreferrer" data-stop-card="true" title="' +
          escapeHtml(liveUrl) +
          '">' +
          '<span class="badge-dot"></span>↗ ' +
          escapeHtml(formatDisplayHost(liveUrl)) +
        '</a>'
      : '<span class="live-pill">live_url: pending</span>';

    const minPathBadge = project.isMinimumPath
      ? '<span class="badge badge-min-path" title="Included in the 6-project minimum path">min_path</span>'
      : '';

    return (
      '<article class="project-card" role="link" tabindex="0" data-open-project="' +
        escapeHtml(project.id) +
        '">' +
        '<div class="project-card-top">' +
          '<div class="project-card-heading">' +
            '<span class="project-index">' + escapeHtml(project.index || '') + '</span>' +
            '<h2 class="project-title">' + escapeHtml(project.title || project.id) + '</h2>' +
          '</div>' +
          '<div class="project-card-badges">' +
            minPathBadge +
            '<span class="badge badge-' + escapeHtml(stats.effectiveStatus) + '">' +
              '<span class="badge-dot"></span>' + escapeHtml(stats.effectiveStatus) +
            '</span>' +
          '</div>' +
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
  }

  function renderReadingItemCard(item) {
    if (!item) return '';
    const isRead = Boolean(persisted.checkedReadings[item.id]);
    const tags = Array.isArray(item.tags) ? item.tags : [];
    const extraLinks = Array.isArray(item.extraLinks) ? item.extraLinks : [];

    const badgesHtml =
      (item.mustRead
        ? '<span class="badge badge-must-read">★ must_read</span>'
        : '') +
      tags
        .map(function (tag) {
          return '<span class="tag-pill">' + escapeHtml(tag) + '</span>';
        })
        .join('');

    const hasSafeUrl = item.url && isSafeHref(item.url);
    const titleHtml = hasSafeUrl
      ? '<a class="reading-title-link" href="' +
          escapeHtml(item.url) +
          '" target="_blank" rel="noopener noreferrer">' +
          escapeHtml(item.title || item.url) +
          '<span class="reading-link-arrow" aria-hidden="true">↗</span>' +
        '</a>'
      : '<span class="reading-title-plain">' + escapeHtml(item.title || '') + '</span>';

    const validExtras = extraLinks.filter(function (link) {
      return link && link.url && isSafeHref(link.url);
    });

    const extraLinksHtml =
      validExtras.length > 0
        ? '<div class="reading-extra-links">' +
            validExtras
              .map(function (link) {
                return (
                  '<a class="reading-extra-pill" href="' +
                    escapeHtml(link.url) +
                    '" target="_blank" rel="noopener noreferrer">↗ ' +
                    escapeHtml(link.label || formatDisplayHost(link.url)) +
                  '</a>'
                );
              })
              .join('') +
          '</div>'
        : '';

    return (
      '<article class="reading-card' + (isRead ? ' is-read' : '') + '">' +
        '<label class="reading-checkbox-label" aria-label="Mark ' +
          escapeHtml(item.title || 'reading') +
          ' as read">' +
          '<span class="task-checkbox-wrap">' +
            '<input type="checkbox" class="task-checkbox-native" ' +
              'data-toggle-reading="' + escapeHtml(item.id) + '"' +
              (isRead ? ' checked' : '') + ' />' +
            '<span class="task-checkbox-box">' + (isRead ? CHECK_ICON_SVG : '') + '</span>' +
          '</span>' +
        '</label>' +
        '<div class="reading-body">' +
          (badgesHtml ? '<div class="reading-meta-row">' + badgesHtml + '</div>' : '') +
          '<div>' + titleHtml + '</div>' +
          extraLinksHtml +
          (item.note
            ? '<p class="reading-note">' + formatResourceString(item.note) + '</p>'
            : '') +
        '</div>' +
      '</article>'
    );
  }

  function renderAuthModal() {
    const portal = document.getElementById('modal-root');
    if (portal) {
      portal.innerHTML = '';
    }
  }

  /* ------------------------------------------------------------------------
     View 1: Core Tracks Hub (#/)
     ------------------------------------------------------------------------ */
  function renderHub(data) {
    const tracks = getTracks(data);
    let totalProjects = 0;
    let totalTasks = 0;
    let doneTasks = 0;
    let totalReadings = 0;
    let doneReadings = 0;

    const trackCardsHtml = tracks
      .map(function (track) {
        const ts = getTrackStats(data, track);
        totalProjects += ts.projectCount;
        totalTasks += ts.totalTasks;
        doneTasks += ts.doneTasks;
        totalReadings += ts.totalReadings;
        doneReadings += ts.doneReadings;

        return (
          '<article class="track-card" role="link" tabindex="0" data-open-track="' +
            escapeHtml(track.id) +
            '">' +
            '<div>' +
              '<div class="track-card-top">' +
                '<div class="track-card-heading">' +
                  '<span class="project-index">' + escapeHtml(track.index || '') + '</span>' +
                  '<h2 class="track-card-title">' + escapeHtml(track.title || track.id) + '</h2>' +
                '</div>' +
                (track.badge
                  ? '<span class="badge">' + escapeHtml(track.badge) + '</span>'
                  : '') +
              '</div>' +
              (track.tagline
                ? '<p class="track-card-tagline">' + escapeHtml(track.tagline) + '</p>'
                : '') +
            '</div>' +
            '<div class="track-card-progress">' +
              '<div class="track-progress-row">' +
                '<span><span class="project-progress-pct">' + ts.taskPct + '%</span> · ' +
                  ts.doneTasks + '/' + ts.totalTasks + ' tasks</span>' +
                '<span>' + ts.doneReadings + '/' + ts.totalReadings + ' readings</span>' +
              '</div>' +
              '<div class="progress-track" aria-hidden="true">' +
                '<div class="progress-fill" style="width:' + ts.taskPct + '%"></div>' +
              '</div>' +
              '<div class="track-card-footer">' +
                '<span class="badge badge-' + escapeHtml(ts.effectiveStatus) + '">' +
                  '<span class="badge-dot"></span>' + escapeHtml(ts.effectiveStatus) +
                '</span>' +
                '<span class="track-cta">open_track →</span>' +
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
              escapeHtml(data.hubTitle || 'AI Arc') +
            '</h1>' +
            '<p class="hub-brand-subtitle">' +
              escapeHtml(
                data.hubSubtitle ||
                  'Two core engineering tracks · interactive checklists, verified reading lists & system design notes'
              ) +
            '</p>' +
          '</div>' +
          '<div class="hub-actions">' +
            renderAuthControl(false) +
            '<button type="button" class="btn" data-action="export-json">export_json</button>' +
            '<button type="button" class="btn" data-action="import-json">import_json</button>' +
          '</div>' +
        '</header>' +
        '<section class="hub-stats-bar" aria-label="Roadmap summary">' +
          '<div class="stat-card">' +
            '<div class="stat-label">core_tracks</div>' +
            '<div class="stat-value">' + tracks.length + ' tracks · ' + totalProjects + ' projects</div>' +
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
            '<div class="stat-label">readings_done</div>' +
            '<div class="stat-value">' + doneReadings + '/' + totalReadings + '</div>' +
          '</div>' +
        '</section>' +
        '<div class="hub-section-header">' +
          '<span>core_tracks</span>' +
          '<span>select a track to open projects</span>' +
        '</div>' +
        '<section class="track-grid" aria-label="Core Engineering Tracks">' +
          trackCardsHtml +
        '</section>' +
      '</main>'
    );
  }

  /* ------------------------------------------------------------------------
     View 2: Track Listing View (#/track/<track-id>)
     ------------------------------------------------------------------------ */
  function renderTrackView(data, trackId) {
    const track = getTrackById(data, trackId);

    if (!track) {
      return (
        '<main class="hub-container">' +
          '<div class="empty-state-card">' +
            '<h1 class="empty-state-title">track_not_found: ' + escapeHtml(trackId) + '</h1>' +
            '<p class="empty-state-desc">This track route does not match any track in PORTFOLIO_DATA.</p>' +
            '<div class="empty-state-actions">' +
              '<a class="btn btn-accent" href="#/">← all_tracks</a>' +
            '</div>' +
          '</div>' +
        '</main>'
      );
    }

    const projects = getTrackProjects(data, track.id);
    const ts = getTrackStats(data, track);
    const essentials = getTrackEssentialReadings(track);
    const essStats = getReadingStats(essentials);

    // Group by Phase when track is agentic-ai or has multiple distinct phaseGroupIds
    const groupMap = new Map();
    for (const project of projects) {
      const gid = project.phaseGroupId || 'default';
      if (!groupMap.has(gid)) {
        groupMap.set(gid, {
          id: gid,
          title: project.phaseGroupTitle || 'Projects',
          order: typeof project.phaseGroupOrder === 'number' ? project.phaseGroupOrder : 99,
          projects: [],
        });
      }
      groupMap.get(gid).projects.push(project);
    }

    const orderedGroups = Array.from(groupMap.values()).sort(function (a, b) {
      return a.order - b.order;
    });

    const usePhaseGrouping = track.id === 'agentic-ai' || orderedGroups.length > 1;

    let projectListHtml = '';
    if (projects.length === 0) {
      projectListHtml =
        '<div class="empty-state-card">' +
          '<div class="empty-state-title">No projects configured for this track yet.</div>' +
        '</div>';
    } else if (usePhaseGrouping) {
      projectListHtml = orderedGroups
        .map(function (group) {
          return (
            '<section class="phase-section" aria-label="' + escapeHtml(group.title) + '">' +
              '<div class="phase-section-header">' +
                '<h2 class="phase-section-title">' + escapeHtml(group.title) + '</h2>' +
                '<span class="phase-section-count">' +
                  group.projects.length +
                  (group.projects.length === 1 ? ' project' : ' projects') +
                '</span>' +
              '</div>' +
              '<div class="project-list">' +
                group.projects.map(renderProjectListCard).join('') +
              '</div>' +
            '</section>'
          );
        })
        .join('');
    } else {
      projectListHtml =
        '<div class="hub-section-header">' +
          '<span>execution_roadmap</span>' +
          '<span>click any project to open workspace</span>' +
        '</div>' +
        '<section class="project-list" aria-label="' + escapeHtml(track.title) + ' Projects">' +
          projects.map(renderProjectListCard).join('') +
        '</section>';
    }

    const essentialsDrawerHtml =
      essentials.length > 0
        ? '<details class="track-essentials-drawer" data-essentials-drawer="true"' +
            (ui.essentialsOpen ? ' open' : '') + '>' +
            '<summary class="track-essentials-summary">' +
              '<span class="track-essentials-left">' +
                '<span class="track-essentials-star" aria-hidden="true">★</span>' +
                '<span>track_essentials: ' + essentials.length + ' foundational readings</span>' +
              '</span>' +
              '<span class="track-essentials-right">' +
                '<span class="badge">' + essStats.done + '/' + essStats.total + ' read</span>' +
                '<span class="track-essentials-chevron" aria-hidden="true">▸</span>' +
              '</span>' +
            '</summary>' +
            '<div class="track-essentials-body">' +
              essentials.map(renderReadingItemCard).join('') +
            '</div>' +
          '</details>'
        : '';

    return (
      '<main class="hub-container">' +
        '<div class="track-topbar">' +
          '<a class="btn" href="#/">← all_tracks</a>' +
          '<div class="hub-actions">' +
            renderAuthControl(false) +
            '<button type="button" class="btn" data-action="export-json">export_json</button>' +
            '<button type="button" class="btn" data-action="import-json">import_json</button>' +
          '</div>' +
        '</div>' +
        '<section class="track-hero-card">' +
          '<div class="track-hero-top">' +
            '<h1 class="track-hero-title">' +
              '<span class="project-index">' + escapeHtml(track.index || '') + '</span>' +
              '<span>' + escapeHtml(track.title) + '</span>' +
            '</h1>' +
            (track.badge ? '<span class="badge">' + escapeHtml(track.badge) + '</span>' : '') +
          '</div>' +
          (track.tagline
            ? '<p class="track-hero-tagline">' + escapeHtml(track.tagline) + '</p>'
            : '') +
          '<div class="track-hero-metrics">' +
            '<span>' +
              '<span class="project-progress-pct">' + ts.taskPct + '%</span> · ' +
              ts.doneTasks + '/' + ts.totalTasks + ' tasks' +
            '</span>' +
            '<span>' + ts.doneReadings + '/' + ts.totalReadings + ' readings</span>' +
          '</div>' +
          '<div class="progress-track" aria-hidden="true">' +
            '<div class="progress-fill" style="width:' + ts.taskPct + '%"></div>' +
          '</div>' +
        '</section>' +
        projectListHtml +
        essentialsDrawerHtml +
      '</main>'
    );
  }

  /* ------------------------------------------------------------------------
     View 3: Dedicated Project Page (#/project/<project-id>)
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
            '<p class="empty-state-desc">This project route does not match any project in PORTFOLIO_DATA.</p>' +
            '<div class="empty-state-actions">' +
              '<a class="btn btn-accent" href="#/">← all_tracks</a>' +
            '</div>' +
          '</div>' +
        '</main>'
      );
    }

    const trackId = project.trackId || 'ai-engineering';
    const track = getTrackById(data, trackId);
    const backHref = '#/track/' + encodeURIComponent(trackId);
    const backLabel = '← ' + ((track && track.shortTitle) || trackId);

    const readingItems = getProjectReadingList(project);
    const readingStats = getReadingStats(readingItems);

    const liveUrl = persisted.liveUrls[project.id] || '';
    const liveBadgeHtml = liveUrl
      ? '<a class="live-pill live-pill-active" href="' +
          escapeHtml(liveUrl) +
          '" target="_blank" rel="noopener noreferrer" title="' +
          escapeHtml(liveUrl) +
          '">' +
          '<span class="badge-dot"></span>↗ ' +
          escapeHtml(formatDisplayHost(liveUrl)) +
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
                  'aria-label="Open Phase and Day navigation" aria-expanded="' +
                  String(ui.drawerOpen) +
                  '">' +
                  MENU_ICON_SVG +
                '</button>'
              : '') +
            '<div class="topbar-nav-group">' +
              '<a class="btn back-btn" href="' + backHref + '">' + escapeHtml(backLabel) + '</a>' +
              '<a class="btn btn-ghost btn-sm" href="#/" title="Back to Core Tracks Hub">all_tracks</a>' +
            '</div>' +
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
            renderAuthControl(true) +
            '<div class="topbar-sync-btns">' +
              '<button type="button" class="btn btn-sm" data-action="export-json" title="Export progress JSON">export</button>' +
              '<button type="button" class="btn btn-sm" data-action="import-json" title="Import progress JSON">import</button>' +
            '</div>' +
            '<div class="mode-tabs" role="tablist" aria-label="Project view mode">' +
              '<button type="button" role="tab" class="mode-tab" ' +
                'aria-selected="' + String(ui.activeTab === 'checklist') + '" ' +
                'data-switch-tab="checklist">checklist</button>' +
              '<button type="button" role="tab" class="mode-tab" ' +
                'aria-selected="' + String(ui.activeTab === 'reading') + '" ' +
                'data-switch-tab="reading">reading_list' +
                '<span class="mode-tab-count">(' + readingStats.done + '/' + readingStats.total + ')</span>' +
              '</button>' +
              '<button type="button" role="tab" class="mode-tab" ' +
                'aria-selected="' + String(ui.activeTab === 'knowledge') + '" ' +
                'data-switch-tab="knowledge">knowledge.md</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        liveEditorHtml +
      '</header>';

    let bodyHtml = '';
    if (ui.activeTab === 'reading') {
      bodyHtml = renderReadingTab(project, readingItems, readingStats);
    } else if (ui.activeTab === 'knowledge') {
      bodyHtml = renderKnowledgeTab(project);
    } else {
      bodyHtml = renderChecklistTab(project, backHref, backLabel);
    }

    return '<div class="project-shell">' + topbarHtml + bodyHtml + '</div>';
  }

  /* ------------------------------------------------------------------------
     Tab 1: Curriculum Checklist View
     ------------------------------------------------------------------------ */
  function renderChecklistTab(project, backHref, backLabel) {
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
            'Phases &amp; milestones will appear here once this sprint starts.' +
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
            escapeHtml(
              project.summary ||
                'Curriculum checklist has not been populated for this sprint yet (0/0 tasks).'
            ) +
          '</p>' +
          '<p class="empty-state-desc">' +
            'You can configure a live deployment URL above, explore <strong>reading_list</strong>, or open <strong>knowledge.md</strong> to take architecture notes.' +
          '</p>' +
          '<div class="empty-state-actions">' +
            '<button type="button" class="btn btn-accent" data-switch-tab="knowledge">open knowledge.md</button>' +
            '<a class="btn" href="' + backHref + '">' + escapeHtml(backLabel) + '</a>' +
          '</div>' +
        '</div>';
    } else {
      const phase = selectedEntry.phase;
      const day = selectedEntry.day;
      const ds = getDayStats(day);
      const tasks = Array.isArray(day.tasks) ? day.tasks : [];

      const todoCount = tasks.filter(function (t) {
        return !persisted.checkedTasks[t.id];
      }).length;
      const doneCount = tasks.length - todoCount;

      const filteredTasks = tasks.filter(function (task) {
        const isDone = Boolean(persisted.checkedTasks[task.id]);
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
                    : 'No tasks defined for this section.') +
              '</div>' +
            '</div>'
          : filteredTasks
              .map(function (task) {
                const isChecked = Boolean(persisted.checkedTasks[task.id]);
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
      const savedLabel = auth.user ? 'synced to cloud' : 'saved locally';

      const notesHtml =
        '<section class="notes-card">' +
          '<div class="notes-header">' +
            '<label for="day-notes-textarea" class="notes-title">notes_scratchpad · ' +
              escapeHtml(day.label) +
            '</label>' +
            '<div class="notes-meta">' +
              '<span id="notes-save-status" class="notes-saved-badge">' +
                (noteValue ? savedLabel : 'auto-save ready') +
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
      const nextEntry =
        currentIdx >= 0 && currentIdx < dayEntries.length - 1 ? dayEntries[currentIdx + 1] : null;

      const pagerHtml =
        '<div class="day-pager">' +
          (prevEntry
            ? '<button type="button" class="btn" data-select-day="' +
                escapeHtml(prevEntry.day.id) +
                '">' +
                '← ' + escapeHtml(prevEntry.day.label) +
              '</button>'
            : '<span></span>') +
          (nextEntry
            ? '<button type="button" class="btn btn-accent" data-select-day="' +
                escapeHtml(nextEntry.day.id) +
                '">' +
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

  /* ------------------------------------------------------------------------
     Tab 2: Reading List View (Dedicated inside Project Page ONLY)
     ------------------------------------------------------------------------ */
  function renderReadingTab(project, readingItems, readingStats) {
    const items = Array.isArray(readingItems) ? readingItems : [];
    const mustReadCount = items.filter(function (it) {
      return Boolean(it && it.mustRead);
    }).length;
    const readCount = readingStats.done;
    const unreadCount = items.length - readCount;

    const filtered = items.filter(function (it) {
      const isRead = Boolean(persisted.checkedReadings[it.id]);
      if (ui.readingFilter === 'must_read') return Boolean(it.mustRead);
      if (ui.readingFilter === 'unread') return !isRead;
      if (ui.readingFilter === 'read') return isRead;
      return true;
    });

    const sourceBadgeClass =
      ui.readingSource === 'supabase_db' ? 'badge-source-db' : 'badge-source-local';
    const sourceBadgeText =
      ui.readingSource === 'supabase_db' ? 'source: supabase_db' : 'source: local_bundle';

    let listHtml = '';
    if (items.length === 0) {
      listHtml =
        '<div class="empty-state-card">' +
          '<h2 class="empty-state-title">No reading_list items curated yet</h2>' +
          '<p class="empty-state-desc">' +
            'Curated papers, videos, and engineering blogs for <strong>' +
            escapeHtml(project.shortTitle || project.title) +
            '</strong> will appear here as this sprint opens.' +
          '</p>' +
          '<div class="empty-state-actions">' +
            '<button type="button" class="btn btn-accent" data-switch-tab="checklist">← back to checklist</button>' +
          '</div>' +
        '</div>';
    } else if (filtered.length === 0) {
      listHtml =
        '<div class="empty-state-card">' +
          '<div class="empty-state-title">' +
            (ui.readingFilter === 'must_read'
              ? 'No must_read items tagged for this project.'
              : ui.readingFilter === 'unread'
                ? 'All readings for this project are marked read.'
                : 'No readings marked read yet.') +
          '</div>' +
          '<div class="empty-state-actions">' +
            '<button type="button" class="btn" data-reading-filter="all">show all (' + items.length + ')</button>' +
          '</div>' +
        '</div>';
    } else {
      listHtml =
        '<section class="reading-list" aria-label="Project reading list">' +
          filtered.map(renderReadingItemCard).join('') +
        '</section>';
    }

    return (
      '<main class="reading-container">' +
        '<section class="reading-header-card">' +
          '<div class="reading-header-top">' +
            '<h1 class="reading-header-title">reading_list · ' +
              escapeHtml(project.shortTitle || project.title) +
            '</h1>' +
            '<div class="reading-header-meta">' +
              '<span><span class="project-progress-pct">' + readingStats.done + ' / ' + readingStats.total + '</span> read (' + readingStats.pct + '%)</span>' +
              '<span class="badge ' + sourceBadgeClass + '">' +
                '<span class="badge-dot"></span>' + sourceBadgeText +
              '</span>' +
            '</div>' +
          '</div>' +
          '<div class="progress-track" aria-hidden="true">' +
            '<div class="progress-fill" style="width:' + readingStats.pct + '%"></div>' +
          '</div>' +
        '</section>' +
        (items.length > 0
          ? '<div class="reading-toolbar">' +
              '<div class="filter-pills" role="group" aria-label="Filter reading list">' +
                '<button type="button" class="filter-pill' +
                  (ui.readingFilter === 'all' ? ' is-active' : '') +
                  '" data-reading-filter="all">all <span class="filter-pill-count">' +
                  items.length +
                '</span></button>' +
                '<button type="button" class="filter-pill' +
                  (ui.readingFilter === 'must_read' ? ' is-active' : '') +
                  '" data-reading-filter="must_read">must_read ★ <span class="filter-pill-count">' +
                  mustReadCount +
                '</span></button>' +
                '<button type="button" class="filter-pill' +
                  (ui.readingFilter === 'unread' ? ' is-active' : '') +
                  '" data-reading-filter="unread">unread <span class="filter-pill-count">' +
                  unreadCount +
                '</span></button>' +
                '<button type="button" class="filter-pill' +
                  (ui.readingFilter === 'read' ? ' is-active' : '') +
                  '" data-reading-filter="read">read <span class="filter-pill-count">' +
                  readCount +
                '</span></button>' +
              '</div>' +
            '</div>'
          : '') +
        listHtml +
        '<div class="mobile-sync-bar">' +
          '<button type="button" class="btn btn-sm" data-action="export-json">export_json</button>' +
          '<button type="button" class="btn btn-sm" data-action="import-json">import_json</button>' +
        '</div>' +
      '</main>'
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
        '</a>' +
        trailing
      );
    });
  }

  /* ------------------------------------------------------------------------
     Tab 3: Knowledge.md Reader & Editor
     ------------------------------------------------------------------------ */
  function renderKnowledgeTab(project) {
    const hasOverride = persisted.knowledgeOverrides[project.id] != null;
    const cached = ui.knowledgeCache[project.id];
    const hasConfiguredFile = Boolean(project.knowledgeFile || project.knowledgeFallback);

    // Trigger auto-fetch once if no local override and not yet fetched
    if (!hasOverride && (!cached || cached.status === 'idle')) {
      if (hasConfiguredFile) {
        setTimeout(function () {
          fetchKnowledgeFile(project, false);
        }, 0);
      } else {
        ui.knowledgeCache[project.id] = { status: 'no_file', content: '', sourceUrl: '' };
      }
    }

    const latestCached = ui.knowledgeCache[project.id];
    const activeMarkdown = hasOverride
      ? persisted.knowledgeOverrides[project.id]
      : latestCached && latestCached.status === 'loaded'
        ? latestCached.content
        : '';

    let statusBadgeHtml = '<span id="knowledge-status-badge" class="badge">loading...</span>';
    if (hasOverride) {
      statusBadgeHtml =
        '<span id="knowledge-status-badge" class="badge badge-in_progress"><span class="badge-dot"></span>' +
        (auth.user ? 'cloud_edit' : 'local_edit') +
        '</span>';
    } else if (latestCached && latestCached.status === 'loaded') {
      statusBadgeHtml =
        '<span id="knowledge-status-badge" class="badge badge-completed"><span class="badge-dot"></span>synced</span>';
    } else if (latestCached && (latestCached.status === 'missing' || latestCached.status === 'no_file')) {
      statusBadgeHtml =
        '<span id="knowledge-status-badge" class="badge badge-upcoming"><span class="badge-dot"></span>not_created_yet</span>';
    }

    let surfaceHtml = '';
    if (ui.mdEditMode) {
      surfaceHtml =
        '<div class="md-editor-wrap">' +
          '<div class="md-editor-hint">' +
            '<span>Edits save automatically' +
              (auth.user ? ' to localStorage &amp; Supabase' : ' to localStorage') +
              '. Click <strong>sync_file</strong> anytime to pull fresh disk/server copy.</span>' +
            '<span id="md-char-count">' + activeMarkdown.length + ' chars</span>' +
          '</div>' +
          '<textarea id="md-editor-textarea" class="md-editor-textarea" ' +
            'placeholder="# System Design Knowledge\n\nWrite Markdown notes here...">' +
            escapeHtml(activeMarkdown) +
          '</textarea>' +
        '</div>';
    } else if (!hasOverride && (!latestCached || latestCached.status === 'loading')) {
      surfaceHtml =
        '<div class="empty-state-card">' +
          '<div class="empty-state-title">Fetching ' +
            escapeHtml(project.knowledgeFile || 'knowledge.md') +
          '...</div>' +
        '</div>';
    } else if (
      !hasOverride &&
      latestCached &&
      (latestCached.status === 'missing' || latestCached.status === 'no_file')
    ) {
      surfaceHtml =
        '<div class="empty-state-card">' +
          '<h2 class="empty-state-title">No knowledge file published yet</h2>' +
          '<p class="empty-state-desc">' +
            (hasConfiguredFile
              ? 'Expected file: <code>' +
                escapeHtml(project.knowledgeFile) +
                '</code>. Start drafting Markdown notes now or click <strong>sync_file</strong> once it is committed.'
              : 'This project does not have a repository Markdown file linked yet. Click <strong>edit_md</strong> to write and save your own system design notes.') +
          '</p>' +
          '<div class="empty-state-actions">' +
            '<button type="button" class="btn btn-accent" data-action="toggle-edit-md">edit_md (draft notes)</button>' +
            (hasConfiguredFile
              ? '<button type="button" class="btn" data-action="sync-file">sync_file</button>'
              : '') +
          '</div>' +
        '</div>';
    } else {
      surfaceHtml = '<article class="markdown-body">' + renderMarkdown(activeMarkdown) + '</article>';
    }

    return (
      '<main class="knowledge-container">' +
        '<div class="knowledge-toolbar">' +
          '<div class="knowledge-file-info">' +
            '<span class="knowledge-file-path">' +
              escapeHtml(
                (latestCached && latestCached.sourceUrl) ||
                  project.knowledgeFile ||
                  project.id + '_knowledge.md'
              ) +
            '</span>' +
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
     Main Render & Active Project Helpers
     ------------------------------------------------------------------------ */
  function render() {
    const app = document.getElementById('app');
    if (!app) return;

    const isGatedView = !auth.authReady || !auth.user;
    if (document.documentElement) {
      document.documentElement.classList.toggle('is-landing', isGatedView);
    }
    if (document.body) {
      document.body.classList.toggle('is-landing', isGatedView);
    }

    renderAuthModal();

    // 1. Wait for initial Supabase getSession() before revealing landing or tracker
    if (!auth.authReady) {
      app.innerHTML = renderBootView();
      return;
    }

    // 2. Strict Auth Gate: signed-out users ONLY see the AI Arc Landing Page
    if (!auth.user) {
      app.innerHTML = renderLandingView();
      return;
    }

    // 3. Authenticated Two-Track Tracker Views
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
    } else if (ui.route.view === 'track' && ui.route.trackId) {
      app.innerHTML = renderTrackView(data, ui.route.trackId);
    } else {
      app.innerHTML = renderHub(data);
    }
  }

  function getActiveProject() {
    const data = getPortfolioData();
    if (!data || !Array.isArray(data.projects) || !ui.route.projectId) return null;
    return (
      data.projects.find(function (p) {
        return p.id === ui.route.projectId;
      }) || null
    );
  }

  function getCurrentKnowledgeContent(project) {
    if (!project) return '';
    if (persisted.knowledgeOverrides[project.id] != null) {
      return persisted.knowledgeOverrides[project.id];
    }
    const cached = ui.knowledgeCache[project.id];
    return cached && cached.status === 'loaded' ? cached.content : '';
  }

  /* ------------------------------------------------------------------------
     Landing Page Inline Auth Submit Handler
     ------------------------------------------------------------------------ */
  async function handleLandingAuthSubmit() {
    const emailEl = document.getElementById('landing-auth-email');
    const passEl = document.getElementById('landing-auth-password');
    if (!emailEl || !passEl) return;

    const email = emailEl.value.trim();
    const password = passEl.value;
    auth.emailDraft = email;

    if (!email || !email.includes('@')) {
      auth.landingError = 'Please enter a valid email address.';
      auth.landingSuccess = '';
      render();
      const el = document.getElementById('landing-auth-email');
      if (el) el.focus();
      return;
    }

    if (!password || password.length < 6) {
      auth.landingError = 'Password must be at least 6 characters.';
      auth.landingSuccess = '';
      render();
      const el = document.getElementById('landing-auth-password');
      if (el) el.focus();
      return;
    }

    const sync = getSupabaseSync();
    if (!sync || typeof sync.isAvailable !== 'function' || !sync.isAvailable()) {
      auth.landingError =
        'Cloud authentication requires a connection to Supabase. Check your network and reload.';
      auth.landingSuccess = '';
      render();
      return;
    }

    auth.landingBusy = true;
    auth.landingError = '';
    auth.landingSuccess = '';
    render();

    try {
      if (auth.landingMode === 'sign_up') {
        const res = await sync.signUp(email, password);
        if (res && res.error) {
          auth.landingError = res.error.message || 'Sign-up failed. Please try again.';
          auth.landingBusy = false;
          render();
          return;
        }
        if (res && res.needsEmailConfirmation) {
          auth.landingBusy = false;
          auth.landingSuccess =
            'Account created! Check your inbox to confirm your email, then sign in.';
          auth.landingMode = 'sign_in';
          render();
          return;
        }
        auth.landingBusy = false;
        auth.landingError = '';
        auth.landingSuccess = '';
        showToast('Account created & signed in.');
        if (res && res.user) {
          await handleUserSignedIn(res.user);
        } else {
          render();
        }
      } else {
        const res = await sync.signIn(email, password);
        if (res && res.error) {
          auth.landingError = res.error.message || 'Invalid email or password.';
          auth.landingBusy = false;
          render();
          return;
        }
        auth.landingBusy = false;
        auth.landingError = '';
        auth.landingSuccess = '';
        showToast('Signed in · syncing cloud progress...');
        if (res && res.user) {
          await handleUserSignedIn(res.user);
        } else {
          render();
        }
      }
    } catch (err) {
      auth.landingError = (err && err.message) || 'Authentication request failed.';
      auth.landingBusy = false;
      render();
    }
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

    // Click delegation inside #app
    app.addEventListener('click', function (e) {
      const landingModeBtn = e.target.closest('[data-landing-auth-mode]');
      if (landingModeBtn) {
        const nextMode = landingModeBtn.getAttribute('data-landing-auth-mode');
        if (nextMode === 'sign_in' || nextMode === 'sign_up') {
          const emailInput = document.getElementById('landing-auth-email');
          if (emailInput) auth.emailDraft = emailInput.value;
          auth.landingMode = nextMode;
          auth.landingError = '';
          auth.landingSuccess = '';
          render();
          const focused = document.getElementById('landing-auth-email');
          if (focused) focused.focus();
        }
        return;
      }

      if (!auth.user) {
        return;
      }

      if (e.target.closest('[data-stop-card="true"]')) {
        return;
      }

      const trackCard = e.target.closest('[data-open-track]');
      if (trackCard) {
        const tid = trackCard.getAttribute('data-open-track');
        if (tid) window.location.hash = '#/track/' + encodeURIComponent(tid);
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
        if (nextTab === 'checklist' || nextTab === 'reading' || nextTab === 'knowledge') {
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

      const readingFilterBtn = e.target.closest('[data-reading-filter]');
      if (readingFilterBtn) {
        const rf = readingFilterBtn.getAttribute('data-reading-filter');
        if (rf === 'all' || rf === 'must_read' || rf === 'unread' || rf === 'read') {
          ui.readingFilter = rf;
          render();
        }
        return;
      }

      const actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;

      const action = actionEl.getAttribute('data-action');
      const project = getActiveProject();

      switch (action) {
        case 'sign-out':
          performSignOut();
          break;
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
            syncProjectSettingsToCloud(project.id);
            ui.liveUrlEditorOpen = false;
            showToast('Cleared live deployment URL.');
            render();
          }
          break;
        case 'clear-day-note':
          if (project) {
            const entry = getSelectedDayEntry(project);
            if (entry) {
              const key = getNoteKey(project.id, entry.day.id);
              delete persisted.notes[key];
              saveState();
              if (isCloudReady()) {
                const sync = getSupabaseSync();
                const userId = auth.user.id;
                runCloudWrite(function () {
                  return sync.upsertNote(userId, key, '');
                });
              }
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

    // Track <details> open/close state for Track Essentials drawer
    app.addEventListener(
      'toggle',
      function (e) {
        if (e.target && e.target.hasAttribute('data-essentials-drawer')) {
          ui.essentialsOpen = Boolean(e.target.open);
        }
      },
      true
    );

    // Keyboard activation for clickable track & project cards
    app.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        if (e.target.closest('a, button, input, textarea')) return;

        const trackCard = e.target.closest('[data-open-track]');
        if (trackCard) {
          e.preventDefault();
          const tid = trackCard.getAttribute('data-open-track');
          if (tid) window.location.hash = '#/track/' + encodeURIComponent(tid);
          return;
        }

        const card = e.target.closest('[data-open-project]');
        if (card) {
          e.preventDefault();
          const id = card.getAttribute('data-open-project');
          if (id) window.location.hash = '#/project/' + encodeURIComponent(id);
        }
      }
    });

    // Checkbox toggling (Tasks + Reading Items)
    app.addEventListener('change', function (e) {
      const taskInput = e.target.closest('[data-toggle-task]');
      if (taskInput) {
        const taskId = taskInput.getAttribute('data-toggle-task');
        if (taskId) {
          const completed = Boolean(taskInput.checked);
          if (completed) {
            persisted.checkedTasks[taskId] = true;
          } else {
            delete persisted.checkedTasks[taskId];
          }
          saveState();
          render();

          if (isCloudReady()) {
            const sync = getSupabaseSync();
            const userId = auth.user.id;
            runCloudWrite(function () {
              return sync.upsertTask(userId, taskId, completed);
            });
          }
        }
        return;
      }

      const readingInput = e.target.closest('[data-toggle-reading]');
      if (readingInput) {
        const readingId = readingInput.getAttribute('data-toggle-reading');
        if (readingId) {
          const completed = Boolean(readingInput.checked);
          if (completed) {
            persisted.checkedReadings[readingId] = true;
          } else {
            delete persisted.checkedReadings[readingId];
          }
          saveState();
          render();

          if (isCloudReady()) {
            const sync = getSupabaseSync();
            const userId = auth.user.id;
            runCloudWrite(function () {
              return sync.upsertReading(userId, readingId, completed);
            });
          }
        }
      }
    });

    // Form submit for inline Landing Auth & Live URL editor
    app.addEventListener('submit', function (e) {
      if (e.target && e.target.id === 'landing-auth-form') {
        e.preventDefault();
        handleLandingAuthSubmit();
        return;
      }

      if (e.target && e.target.id === 'live-url-form') {
        e.preventDefault();
        if (!auth.user) return;
        const project = getActiveProject();
        const input = document.getElementById('live-url-input');
        if (!project || !input) return;

        const raw = input.value.trim();
        if (!raw) {
          delete persisted.liveUrls[project.id];
          saveState();
          syncProjectSettingsToCloud(project.id);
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
        syncProjectSettingsToCloud(project.id);
        ui.liveUrlEditorOpen = false;
        showToast('Saved live deployment URL.');
        render();
      }
    });

    // Live auto-save for Landing Email Draft, Notes Scratchpad & Markdown Editor
    app.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'landing-auth-email') {
        auth.emailDraft = e.target.value;
        return;
      }

      if (!auth.user) return;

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
          if (latestStatus) {
            latestStatus.textContent = auth.user ? 'synced to cloud' : 'saved locally';
          }
        }, 220);

        if (isCloudReady() && key) {
          clearTimeout(ui.noteCloudTimer);
          ui.noteCloudTimer = setTimeout(function () {
            if (!isCloudReady()) return;
            const sync = getSupabaseSync();
            const userId = auth.user.id;
            runCloudWrite(function () {
              return sync.upsertNote(userId, key, val);
            });
          }, 500);
        }
        return;
      }

      if (e.target && e.target.id === 'md-editor-textarea') {
        const project = getActiveProject();
        if (!project) return;
        persisted.knowledgeOverrides[project.id] = e.target.value;
        saveState();

        const counter = document.getElementById('md-char-count');
        if (counter) counter.textContent = e.target.value.length + ' chars';
        const statusBadge = document.getElementById('knowledge-status-badge');
        if (statusBadge) {
          statusBadge.className = 'badge badge-in_progress';
          statusBadge.innerHTML =
            '<span class="badge-dot"></span>' + (auth.user ? 'cloud_edit' : 'local_edit');
        }

        if (isCloudReady()) {
          const pid = project.id;
          clearTimeout(ui.mdCloudTimer);
          ui.mdCloudTimer = setTimeout(function () {
            syncProjectSettingsToCloud(pid);
          }, 500);
        }
      }
    });

    // Immediate flush when leaving notes textarea or markdown editor
    app.addEventListener('focusout', function (e) {
      if (e.target && e.target.id === 'day-notes-textarea') {
        clearTimeout(ui.noteSaveTimer);
        clearTimeout(ui.noteCloudTimer);
        const key = e.target.getAttribute('data-note-key');
        const val = e.target.value;
        if (val.length > 0) {
          persisted.notes[key] = val;
        } else {
          delete persisted.notes[key];
        }
        saveState();
        if (isCloudReady() && key) {
          const sync = getSupabaseSync();
          const userId = auth.user.id;
          runCloudWrite(function () {
            return sync.upsertNote(userId, key, val);
          });
        }
        const statusEl = document.getElementById('notes-save-status');
        if (statusEl) {
          statusEl.textContent =
            val.length > 0
              ? auth.user
                ? 'synced to cloud'
                : 'saved locally'
              : 'auto-save ready';
        }
        return;
      }

      if (e.target && e.target.id === 'md-editor-textarea') {
        clearTimeout(ui.mdCloudTimer);
        const project = getActiveProject();
        if (project && isCloudReady()) {
          syncProjectSettingsToCloud(project.id);
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  function init() {
    capturePendingRouteFromHash(window.location.hash);
    if (!window.location.hash) {
      window.history.replaceState(null, '', '#/');
    }
    ui.route = parseHash();
    bindGlobalEvents();
    render();

    // Non-blocking background Supabase bootstrap (DB reading links + Auth session)
    loadReadingLinksFromSupabase();
    initSupabaseAuth();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
