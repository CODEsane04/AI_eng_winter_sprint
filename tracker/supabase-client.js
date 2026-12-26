/* ==========================================================================
   AI Engineering Portfolio & Curriculum Hub — Supabase Cloud Sync Client
   Zero-build static browser wrapper around window.supabase (v2 UMD SDK)
   ==========================================================================
   SECURITY NOTE:
   - Only PUBLIC non-secret Supabase project values belong here
     (project URL + publishable key).
   - NEVER place service_role / secret keys or database passwords in client JS.
   - All per-user tables are protected by Postgres Row-Level Security (RLS)
     enforcing `auth.uid() = user_id`.
   ========================================================================== */

(function (global) {
  'use strict';

  const DEFAULT_PROJECT_REF = 'xrvdudeqkmfpbtyradio';
  const DEFAULT_SUPABASE_URL = 'https://xrvdudeqkmfpbtyradio.supabase.co';
  const DEFAULT_SUPABASE_PUBLISHABLE_KEY =
    'sb_publishable_IP1TIlSLbqoq60gQD_KpMw_rfvq7Q15';

  function getEnvConfig() {
    const env =
      global &&
      global.__TRACKER_ENV__ &&
      typeof global.__TRACKER_ENV__ === 'object'
        ? global.__TRACKER_ENV__
        : {};

    return {
      projectRef:
        typeof env.SUPABASE_PROJECT_REF === 'string' &&
        env.SUPABASE_PROJECT_REF.trim()
          ? env.SUPABASE_PROJECT_REF.trim()
          : DEFAULT_PROJECT_REF,
      url:
        typeof env.SUPABASE_URL === 'string' && env.SUPABASE_URL.trim()
          ? env.SUPABASE_URL.trim()
          : DEFAULT_SUPABASE_URL,
      publishableKey:
        typeof env.SUPABASE_PUBLISHABLE_KEY === 'string' &&
        env.SUPABASE_PUBLISHABLE_KEY.trim()
          ? env.SUPABASE_PUBLISHABLE_KEY.trim()
          : DEFAULT_SUPABASE_PUBLISHABLE_KEY,
    };
  }

  let cachedClient = null;
  let clientInitAttempted = false;

  /**
   * Lazily initializes and caches the Supabase client if the UMD SDK is loaded.
   * Never throws when offline or when window.supabase is missing.
   */
  function getClient() {
    if (cachedClient) return cachedClient;
    if (clientInitAttempted) return null;

    if (
      !global ||
      !global.supabase ||
      typeof global.supabase.createClient !== 'function'
    ) {
      return null;
    }

    const cfg = getEnvConfig();
    if (!cfg.url || !cfg.publishableKey) {
      return null;
    }

    clientInitAttempted = true;
    try {
      cachedClient = global.supabase.createClient(cfg.url, cfg.publishableKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      });
      return cachedClient;
    } catch (_err) {
      cachedClient = null;
      return null;
    }
  }

  function unavailableError() {
    return new Error('Supabase client is unavailable (offline or SDK not loaded).');
  }

  function mapReadingRow(row) {
    const extraLinks = Array.isArray(row.extra_links)
      ? row.extra_links
          .filter(function (item) {
            return item && typeof item === 'object' && item.url;
          })
          .map(function (item) {
            return {
              label: typeof item.label === 'string' ? item.label : '',
              url: String(item.url),
            };
          })
      : [];

    const tags = Array.isArray(row.tags)
      ? row.tags.map(function (tag) {
          return String(tag);
        })
      : [];

    return {
      id: String(row.id),
      title: typeof row.title === 'string' ? row.title : '',
      url: typeof row.url === 'string' ? row.url : '',
      extraLinks: extraLinks,
      note: typeof row.note === 'string' ? row.note : '',
      mustRead: Boolean(row.must_read),
      tags: tags,
    };
  }

  /* ------------------------------------------------------------------------
     Public API: window.SUPABASE_SYNC
     ------------------------------------------------------------------------ */
  const SUPABASE_SYNC = {
    get projectRef() {
      return getEnvConfig().projectRef;
    },

    isAvailable: function isAvailable() {
      return Boolean(getClient());
    },

    getSession: async function getSession() {
      const client = getClient();
      if (!client) return null;

      try {
        const res = await client.auth.getSession();
        if (res.error || !res.data || !res.data.session) {
          return null;
        }
        return {
          user: res.data.session.user || null,
          session: res.data.session,
        };
      } catch (_err) {
        return null;
      }
    },

    onAuthStateChange: function onAuthStateChange(cb) {
      const client = getClient();
      if (!client || typeof cb !== 'function') {
        return function noop() {};
      }

      try {
        const res = client.auth.onAuthStateChange(function (_event, session) {
          try {
            cb(session && session.user ? session.user : null);
          } catch (_cbErr) {
            // Isolate listener errors from auth client internals
          }
        });

        const subscription = res && res.data ? res.data.subscription : null;
        return function unsubscribe() {
          if (subscription && typeof subscription.unsubscribe === 'function') {
            subscription.unsubscribe();
          }
        };
      } catch (_err) {
        return function noop() {};
      }
    },

    signIn: async function signIn(email, password) {
      const client = getClient();
      if (!client) {
        return { user: null, error: unavailableError() };
      }

      try {
        const res = await client.auth.signInWithPassword({
          email: String(email || '').trim(),
          password: String(password || ''),
        });
        return {
          user: res.data && res.data.user ? res.data.user : null,
          error: res.error || null,
        };
      } catch (err) {
        return { user: null, error: err };
      }
    },

    signUp: async function signUp(email, password) {
      const client = getClient();
      if (!client) {
        return {
          user: null,
          needsEmailConfirmation: false,
          error: unavailableError(),
        };
      }

      try {
        const res = await client.auth.signUp({
          email: String(email || '').trim(),
          password: String(password || ''),
        });
        const user = res.data && res.data.user ? res.data.user : null;
        const session = res.data && res.data.session ? res.data.session : null;
        const needsEmailConfirmation = Boolean(!res.error && user && !session);

        return {
          user: user,
          needsEmailConfirmation: needsEmailConfirmation,
          error: res.error || null,
        };
      } catch (err) {
        return {
          user: null,
          needsEmailConfirmation: false,
          error: err,
        };
      }
    },

    signOut: async function signOut() {
      const client = getClient();
      if (!client) {
        return { error: null };
      }

      try {
        const res = await client.auth.signOut();
        return { error: res.error || null };
      } catch (err) {
        return { error: err };
      }
    },

    fetchReadingLinks: async function fetchReadingLinks() {
      const client = getClient();
      if (!client) {
        return {
          byProject: null,
          essentialByTrack: null,
          error: unavailableError(),
        };
      }

      try {
        const res = await client
          .from('reading_links')
          .select(
            'id, track_id, project_id, is_track_essential, title, url, extra_links, note, must_read, tags, sort_order'
          )
          .order('sort_order', { ascending: true });

        if (res.error || !Array.isArray(res.data)) {
          return {
            byProject: null,
            essentialByTrack: null,
            error: res.error || new Error('Failed to load reading links.'),
          };
        }

        const byProject = {};
        const essentialByTrack = {};

        for (let i = 0; i < res.data.length; i += 1) {
          const row = res.data[i];
          if (!row || !row.id) continue;

          const mapped = mapReadingRow(row);

          if (row.is_track_essential && row.track_id) {
            const trackKey = String(row.track_id);
            if (!essentialByTrack[trackKey]) {
              essentialByTrack[trackKey] = [];
            }
            essentialByTrack[trackKey].push(mapped);
          }

          if (row.project_id) {
            const projectKey = String(row.project_id);
            if (!byProject[projectKey]) {
              byProject[projectKey] = [];
            }
            byProject[projectKey].push(mapped);
          }
        }

        return {
          byProject: byProject,
          essentialByTrack: essentialByTrack,
          error: null,
        };
      } catch (err) {
        return {
          byProject: null,
          essentialByTrack: null,
          error: err,
        };
      }
    },

    pullUserState: async function pullUserState(userId) {
      const empty = {
        checkedTasks: {},
        checkedReadings: {},
        notes: {},
        liveUrls: {},
        knowledgeOverrides: {},
      };

      const client = getClient();
      if (!client) {
        return Object.assign({}, empty, { error: unavailableError() });
      }
      if (!userId) {
        return Object.assign({}, empty, {
          error: new Error('Missing userId for pullUserState.'),
        });
      }

      try {
        const results = await Promise.all([
          client
            .from('user_task_progress')
            .select('task_id, completed')
            .eq('user_id', userId),
          client
            .from('user_reading_progress')
            .select('reading_id, completed')
            .eq('user_id', userId),
          client
            .from('user_day_notes')
            .select('note_key, content')
            .eq('user_id', userId),
          client
            .from('user_project_settings')
            .select('project_id, live_url, knowledge_override')
            .eq('user_id', userId),
        ]);

        const tasksRes = results[0];
        const readingsRes = results[1];
        const notesRes = results[2];
        const settingsRes = results[3];

        const firstError =
          tasksRes.error ||
          readingsRes.error ||
          notesRes.error ||
          settingsRes.error ||
          null;

        const checkedTasks = {};
        if (Array.isArray(tasksRes.data)) {
          for (let i = 0; i < tasksRes.data.length; i += 1) {
            const row = tasksRes.data[i];
            if (row && row.task_id && row.completed === true) {
              checkedTasks[String(row.task_id)] = true;
            }
          }
        }

        const checkedReadings = {};
        if (Array.isArray(readingsRes.data)) {
          for (let i = 0; i < readingsRes.data.length; i += 1) {
            const row = readingsRes.data[i];
            if (row && row.reading_id && row.completed === true) {
              checkedReadings[String(row.reading_id)] = true;
            }
          }
        }

        const notes = {};
        if (Array.isArray(notesRes.data)) {
          for (let i = 0; i < notesRes.data.length; i += 1) {
            const row = notesRes.data[i];
            if (
              row &&
              row.note_key &&
              typeof row.content === 'string' &&
              row.content.length > 0
            ) {
              notes[String(row.note_key)] = row.content;
            }
          }
        }

        const liveUrls = {};
        const knowledgeOverrides = {};
        if (Array.isArray(settingsRes.data)) {
          for (let i = 0; i < settingsRes.data.length; i += 1) {
            const row = settingsRes.data[i];
            if (!row || !row.project_id) continue;
            const pid = String(row.project_id);
            if (typeof row.live_url === 'string' && row.live_url.trim().length > 0) {
              liveUrls[pid] = row.live_url.trim();
            }
            if (
              typeof row.knowledge_override === 'string' &&
              row.knowledge_override.length > 0
            ) {
              knowledgeOverrides[pid] = row.knowledge_override;
            }
          }
        }

        return {
          checkedTasks: checkedTasks,
          checkedReadings: checkedReadings,
          notes: notes,
          liveUrls: liveUrls,
          knowledgeOverrides: knowledgeOverrides,
          error: firstError,
        };
      } catch (err) {
        return Object.assign({}, empty, { error: err });
      }
    },

    mergeLocalToCloud: async function mergeLocalToCloud(userId, localState) {
      const client = getClient();
      if (!client) {
        return { error: unavailableError() };
      }
      if (!userId) {
        return { error: new Error('Missing userId for mergeLocalToCloud.') };
      }

      const state =
        localState && typeof localState === 'object' ? localState : {};
      const checkedTasks =
        state.checkedTasks && typeof state.checkedTasks === 'object'
          ? state.checkedTasks
          : state.checked && typeof state.checked === 'object'
            ? state.checked
            : {};
      const checkedReadings =
        state.checkedReadings && typeof state.checkedReadings === 'object'
          ? state.checkedReadings
          : {};
      const notes =
        state.notes && typeof state.notes === 'object' ? state.notes : {};
      const liveUrls =
        state.liveUrls && typeof state.liveUrls === 'object'
          ? state.liveUrls
          : {};
      const knowledgeOverrides =
        state.knowledgeOverrides && typeof state.knowledgeOverrides === 'object'
          ? state.knowledgeOverrides
          : state.mdOverrides && typeof state.mdOverrides === 'object'
            ? state.mdOverrides
            : {};

      try {
        const taskRows = [];
        const taskEntries = Object.entries(checkedTasks);
        for (let i = 0; i < taskEntries.length; i += 1) {
          const taskId = taskEntries[i][0];
          const completed = taskEntries[i][1];
          if (completed === true && taskId) {
            taskRows.push({
              user_id: userId,
              task_id: String(taskId),
              completed: true,
            });
          }
        }

        const readingRows = [];
        const readingEntries = Object.entries(checkedReadings);
        for (let i = 0; i < readingEntries.length; i += 1) {
          const readingId = readingEntries[i][0];
          const completed = readingEntries[i][1];
          if (completed === true && readingId) {
            readingRows.push({
              user_id: userId,
              reading_id: String(readingId),
              completed: true,
            });
          }
        }

        const noteRows = [];
        const noteEntries = Object.entries(notes);
        for (let i = 0; i < noteEntries.length; i += 1) {
          const noteKey = noteEntries[i][0];
          const content = noteEntries[i][1];
          if (
            noteKey &&
            typeof content === 'string' &&
            content.trim().length > 0
          ) {
            noteRows.push({
              user_id: userId,
              note_key: String(noteKey),
              content: content,
            });
          }
        }

        // Collect all project IDs that have a non-empty local live_url or knowledge_override.
        const settingsProjectIds = new Set();
        for (const [pid, urlVal] of Object.entries(liveUrls)) {
          if (pid && typeof urlVal === 'string' && urlVal.trim().length > 0) {
            settingsProjectIds.add(String(pid));
          }
        }
        for (const [pid, mdVal] of Object.entries(knowledgeOverrides)) {
          if (pid && typeof mdVal === 'string' && mdVal.trim().length > 0) {
            settingsProjectIds.add(String(pid));
          }
        }

        const settingsRows = [];
        if (settingsProjectIds.size > 0) {
          // Fetch existing cloud settings first so batch upserts never overwrite an untouched field with null.
          const existingRes = await client
            .from('user_project_settings')
            .select('project_id, live_url, knowledge_override')
            .eq('user_id', userId);

          const existingByProject = {};
          if (!existingRes.error && Array.isArray(existingRes.data)) {
            for (let i = 0; i < existingRes.data.length; i += 1) {
              const row = existingRes.data[i];
              if (row && row.project_id) {
                existingByProject[String(row.project_id)] = row;
              }
            }
          }

          settingsProjectIds.forEach(function (pid) {
            const existing = existingByProject[pid] || {};
            const localUrl =
              typeof liveUrls[pid] === 'string' && liveUrls[pid].trim().length > 0
                ? liveUrls[pid].trim()
                : null;
            const localMd =
              typeof knowledgeOverrides[pid] === 'string' &&
              knowledgeOverrides[pid].trim().length > 0
                ? knowledgeOverrides[pid]
                : null;

            settingsRows.push({
              user_id: userId,
              project_id: pid,
              live_url:
                localUrl !== null
                  ? localUrl
                  : existing.live_url != null
                    ? existing.live_url
                    : null,
              knowledge_override:
                localMd !== null
                  ? localMd
                  : existing.knowledge_override != null
                    ? existing.knowledge_override
                    : null,
            });
          });
        }

        const ops = [];
        if (taskRows.length > 0) {
          ops.push(
            client
              .from('user_task_progress')
              .upsert(taskRows, { onConflict: 'user_id,task_id' })
          );
        }
        if (readingRows.length > 0) {
          ops.push(
            client
              .from('user_reading_progress')
              .upsert(readingRows, { onConflict: 'user_id,reading_id' })
          );
        }
        if (noteRows.length > 0) {
          ops.push(
            client
              .from('user_day_notes')
              .upsert(noteRows, { onConflict: 'user_id,note_key' })
          );
        }
        if (settingsRows.length > 0) {
          ops.push(
            client
              .from('user_project_settings')
              .upsert(settingsRows, { onConflict: 'user_id,project_id' })
          );
        }

        if (ops.length === 0) {
          return { error: null };
        }

        const results = await Promise.all(ops);
        for (let i = 0; i < results.length; i += 1) {
          if (results[i] && results[i].error) {
            return { error: results[i].error };
          }
        }
        return { error: null };
      } catch (err) {
        return { error: err };
      }
    },

    upsertTask: async function upsertTask(userId, taskId, completed) {
      const client = getClient();
      if (!client) return { error: unavailableError() };
      if (!userId || !taskId) {
        return { error: new Error('Missing userId or taskId for upsertTask.') };
      }

      try {
        const res = await client.from('user_task_progress').upsert(
          {
            user_id: userId,
            task_id: String(taskId),
            completed: Boolean(completed),
          },
          { onConflict: 'user_id,task_id' }
        );
        return { error: res.error || null };
      } catch (err) {
        return { error: err };
      }
    },

    upsertReading: async function upsertReading(userId, readingId, completed) {
      const client = getClient();
      if (!client) return { error: unavailableError() };
      if (!userId || !readingId) {
        return {
          error: new Error('Missing userId or readingId for upsertReading.'),
        };
      }

      try {
        const res = await client.from('user_reading_progress').upsert(
          {
            user_id: userId,
            reading_id: String(readingId),
            completed: Boolean(completed),
          },
          { onConflict: 'user_id,reading_id' }
        );
        return { error: res.error || null };
      } catch (err) {
        return { error: err };
      }
    },

    upsertNote: async function upsertNote(userId, noteKey, content) {
      const client = getClient();
      if (!client) return { error: unavailableError() };
      if (!userId || !noteKey) {
        return { error: new Error('Missing userId or noteKey for upsertNote.') };
      }

      try {
        const res = await client.from('user_day_notes').upsert(
          {
            user_id: userId,
            note_key: String(noteKey),
            content: content == null ? '' : String(content),
          },
          { onConflict: 'user_id,note_key' }
        );
        return { error: res.error || null };
      } catch (err) {
        return { error: err };
      }
    },

    upsertProjectSettings: async function upsertProjectSettings(
      userId,
      projectId,
      patch
    ) {
      const client = getClient();
      if (!client) return { error: unavailableError() };
      if (!userId || !projectId) {
        return {
          error: new Error(
            'Missing userId or projectId for upsertProjectSettings.'
          ),
        };
      }

      const safePatch = patch && typeof patch === 'object' ? patch : {};
      const hasLiveUrl = Object.prototype.hasOwnProperty.call(
        safePatch,
        'live_url'
      );
      const hasKnowledgeOverride = Object.prototype.hasOwnProperty.call(
        safePatch,
        'knowledge_override'
      );

      if (!hasLiveUrl && !hasKnowledgeOverride) {
        return { error: null };
      }

      try {
        let liveUrl = hasLiveUrl
          ? safePatch.live_url == null
            ? null
            : String(safePatch.live_url)
          : undefined;
        let knowledgeOverride = hasKnowledgeOverride
          ? safePatch.knowledge_override == null
            ? null
            : String(safePatch.knowledge_override)
          : undefined;

        // If only one field is supplied in patch, fetch existing row so we never wipe the other field.
        if (!hasLiveUrl || !hasKnowledgeOverride) {
          const existingRes = await client
            .from('user_project_settings')
            .select('live_url, knowledge_override')
            .eq('user_id', userId)
            .eq('project_id', String(projectId))
            .maybeSingle();

          const existing =
            !existingRes.error && existingRes.data ? existingRes.data : {};

          if (!hasLiveUrl) {
            liveUrl = existing.live_url != null ? existing.live_url : null;
          }
          if (!hasKnowledgeOverride) {
            knowledgeOverride =
              existing.knowledge_override != null
                ? existing.knowledge_override
                : null;
          }
        }

        const res = await client.from('user_project_settings').upsert(
          {
            user_id: userId,
            project_id: String(projectId),
            live_url: liveUrl,
            knowledge_override: knowledgeOverride,
          },
          { onConflict: 'user_id,project_id' }
        );
        return { error: res.error || null };
      } catch (err) {
        return { error: err };
      }
    },
  };

  if (global) {
    global.SUPABASE_SYNC = SUPABASE_SYNC;
  }
})(typeof window !== 'undefined' ? window : globalThis);
