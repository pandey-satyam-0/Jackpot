// Live Supabase Database & Realtime WebSocket Client Manager
(function() {
  'use strict';

  const STORAGE_KEY_URL = 'jackpot_supabase_url';
  const STORAGE_KEY_KEY = 'jackpot_supabase_anon_key';

  class SupabaseManager {
    constructor() {
      this.client = null;
      this.isConnected = false;
      this.subscribers = {
        liveWins: [],
        leaderboard: [],
        playerSync: []
      };
      this.channels = {
        liveWins: null,
        leaderboard: null
      };

      // Load stored credentials
      this.url = localStorage.getItem(STORAGE_KEY_URL) || '';
      this.anonKey = localStorage.getItem(STORAGE_KEY_KEY) || '';
    }

    async loadFromEnv() {
      // 0. Check Vercel Serverless API (/api/env) when deployed on Vercel
      if ((!this.url || !this.anonKey) && location.protocol.startsWith('http')) {
        try {
          const apiResp = await fetch('/api/env');
          if (apiResp.ok) {
            const apiData = await apiResp.json();
            if (apiData.SUPABASE_URL && !apiData.SUPABASE_URL.includes('your-project')) {
              this.url = apiData.SUPABASE_URL.trim();
            }
            if (apiData.SUPABASE_ANON_KEY && !apiData.SUPABASE_ANON_KEY.includes('your-supabase')) {
              this.anonKey = apiData.SUPABASE_ANON_KEY.trim();
            }
          }
        } catch (e) {
          // Non-Vercel or offline, continue to fallback checks
        }
      }

      // 1. Check window.ENV (from env.js)
      if (window.ENV && typeof window.ENV === 'object') {
        const envUrl = (window.ENV.SUPABASE_URL || '').trim();
        const envKey = (window.ENV.SUPABASE_ANON_KEY || '').trim();
        if (envUrl && !envUrl.includes('your-project')) {
          this.url = envUrl;
        }
        if (envKey && !envKey.includes('your-supabase-anon-key')) {
          this.anonKey = envKey;
        }
      }

      // 2. Try fetching .env file dynamically if running on a web server
      if ((!this.url || !this.anonKey) && location.protocol.startsWith('http')) {
        try {
          const resp = await fetch('.env');
          if (resp.ok) {
            const text = await resp.text();
            text.split('\n').forEach(line => {
              const trimmed = line.trim();
              if (!trimmed || trimmed.startsWith('#')) return;
              const [k, ...vParts] = trimmed.split('=');
              const key = (k || '').trim();
              const val = (vParts.join('=') || '').trim();
              if ((key === 'SUPABASE_URL' || key === 'VITE_SUPABASE_URL' || key === 'NEXT_PUBLIC_SUPABASE_URL') && val && !val.includes('your-project')) {
                this.url = val;
              }
              if ((key === 'SUPABASE_PUBLISHABLE_KEY' || key === 'SUPABASE_ANON_KEY' || key === 'VITE_SUPABASE_ANON_KEY' || key === 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY' || key === 'NEXT_PUBLIC_SUPABASE_ANON_KEY') && val && !val.includes('your-supabase')) {
                this.anonKey = val;
              }
            });
          }
        } catch (e) {
          // Ignore fetch error on local file scheme
        }
      }

      // 3. Fallback to localStorage if still not set
      if (!this.url) {
        this.url = localStorage.getItem(STORAGE_KEY_URL) || '';
      }
      if (!this.anonKey) {
        this.anonKey = localStorage.getItem(STORAGE_KEY_KEY) || '';
      }

      // 4. Default live Supabase credentials
      if (!this.url || this.url.includes('your-project')) {
        this.url = 'https://uawwjrvnfbrpoqlypart.supabase.co';
      }
      if (!this.anonKey || this.anonKey.includes('your-supabase')) {
        this.anonKey = 'sb_publishable_PePRwv-LeC91PBfEEnYYfw_5RJ21MB2';
      }
    }

    isConfigured() {
      return Boolean(this.url && this.anonKey && this.url.startsWith('http'));
    }

    // Direct REST API Helpers (Guaranteed fallback across all environments)
    async restGet(endpoint) {
      if (!this.url || !this.anonKey) return null;
      const cleanUrl = this.url.replace(/\/$/, '');
      const fullUrl = `${cleanUrl}/rest/v1/${endpoint}`;
      const res = await fetch(fullUrl, {
        method: 'GET',
        headers: {
          'apikey': this.anonKey,
          'Authorization': `Bearer ${this.anonKey}`,
          'Content-Type': 'application/json'
        }
      });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`REST GET ${res.status}: ${errText}`);
      }
      return await res.json();
    }

    async restPost(endpoint, body) {
      if (!this.url || !this.anonKey) return null;
      const cleanUrl = this.url.replace(/\/$/, '');
      const fullUrl = `${cleanUrl}/rest/v1/${endpoint}`;
      const res = await fetch(fullUrl, {
        method: 'POST',
        headers: {
          'apikey': this.anonKey,
          'Authorization': `Bearer ${this.anonKey}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify(body)
      });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`REST POST ${res.status}: ${errText}`);
      }
      return await res.json();
    }

    async restPatch(endpoint, body) {
      if (!this.url || !this.anonKey) return null;
      const cleanUrl = this.url.replace(/\/$/, '');
      const fullUrl = `${cleanUrl}/rest/v1/${endpoint}`;
      const res = await fetch(fullUrl, {
        method: 'PATCH',
        headers: {
          'apikey': this.anonKey,
          'Authorization': `Bearer ${this.anonKey}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify(body)
      });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`REST PATCH ${res.status}: ${errText}`);
      }
      return await res.json();
    }

    async restDelete(endpoint) {
      if (!this.url || !this.anonKey) return false;
      const cleanUrl = this.url.replace(/\/$/, '');
      const fullUrl = `${cleanUrl}/rest/v1/${endpoint}`;
      const res = await fetch(fullUrl, {
        method: 'DELETE',
        headers: {
          'apikey': this.anonKey,
          'Authorization': `Bearer ${this.anonKey}`
        }
      });
      return res.ok;
    }

    async init() {
      await this.loadFromEnv();

      if (!this.isConfigured()) {
        console.info("[Supabase] Not yet configured.");
        this.isConnected = false;
        return { connected: false, message: "Credentials not set" };
      }

      // Wait briefly for CDN script if page is still downloading it
      let waitCount = 0;
      while (!window.supabase && waitCount < 20) {
        await new Promise(r => setTimeout(r, 100));
        waitCount++;
      }

      try {
        if (window.supabase) {
          this.client = window.supabase.createClient(this.url, this.anonKey, {
            auth: {
              persistSession: true,
              autoRefreshToken: true
            },
            realtime: {
              params: {
                eventsPerSecond: 10
              }
            }
          });
        }

        // Test connection by pinging jackpot_pool or players via client or direct REST
        let verified = false;
        if (this.client) {
          try {
            const { data, error } = await this.client.from('jackpot_pool').select('current_pool').limit(1);
            if (!error && data) verified = true;
          } catch (e) {
            // Try REST fallback
          }
        }

        if (!verified) {
          const testRes = await this.restGet('jackpot_pool?select=current_pool&limit=1');
          if (testRes && Array.isArray(testRes)) verified = true;
        }

        if (verified) {
          this.isConnected = true;
          console.info("[Supabase] Connected to live Supabase backend successfully!");
          if (this.client) {
            this.initRealtimeSubscriptions();
          }
          return { connected: true, message: "Connected to live database" };
        } else {
          throw new Error("Could not verify database connection.");
        }
      } catch (err) {
        console.warn("[Supabase] Connection test failed:", err.message);
        // Even if SDK failed, test direct REST
        try {
          const testRes = await this.restGet('jackpot_pool?select=current_pool&limit=1');
          if (testRes && Array.isArray(testRes)) {
            this.isConnected = true;
            return { connected: true, message: "Connected via REST fallback" };
          }
        } catch (restErr) {
          // Both failed
        }
        this.isConnected = false;
        return { connected: false, message: err.message };
      }
    }

    async saveCredentials(url, key) {
      this.url = (url || '').trim();
      this.anonKey = (key || '').trim();

      if (this.url) localStorage.setItem(STORAGE_KEY_URL, this.url);
      else localStorage.removeItem(STORAGE_KEY_URL);

      if (this.anonKey) localStorage.setItem(STORAGE_KEY_KEY, this.anonKey);
      else localStorage.removeItem(STORAGE_KEY_KEY);

      return await this.init();
    }

    // ================= DATA OPS =================

    // Step 1 / Register: Player Registration with Username & Full Legal Name
    async registerPlayerStep1(username, legalName = '') {
      return await this.registerNewPlayer(username, legalName);
    }

    async registerNewPlayer(username, legalName = '') {
      if (!username) return { success: false, message: "Username is required!" };
      const cleanUsername = username.trim();
      const cleanLegalName = (legalName || cleanUsername).trim();
      if (!this.isConnected) await this.init();

      try {
        if (this.client) {
          // Check if username is already registered
          const { data: existing } = await this.client
            .from('players')
            .select('*')
            .ilike('username', cleanUsername)
            .maybeSingle();

          if (existing) {
            const { data: updated } = await this.client
              .from('players')
              .update({
                legal_name: cleanLegalName || existing.legal_name || cleanUsername,
                terms_accepted: true,
                terms_accepted_at: new Date().toISOString(),
                session_status: existing.session_code ? existing.session_status : 'waiting_for_code',
                updated_at: new Date().toISOString()
              })
              .eq('id', existing.id)
              .select()
              .single();
            return { success: true, player: updated || existing, isExisting: true };
          }

          // Insert new player with both username and legal_name
          const { data: newP, error } = await this.client
            .from('players')
            .insert([{
              username: cleanUsername,
              legal_name: cleanLegalName,
              credits: 0,
              total_earned: 0,
              highest_win: 0,
              total_spins: 0,
              terms_accepted: true,
              terms_accepted_at: new Date().toISOString(),
              session_status: 'waiting_for_code'
            }])
            .select()
            .single();

          if (!error && newP) return { success: true, player: newP, isExisting: false };
        }

        // Direct REST fallback
        const existing = await this.restGet(`players?username=ilike.${encodeURIComponent(cleanUsername)}`);
        if (existing && existing.length > 0) {
          return { success: true, player: existing[0], isExisting: true };
        }

        const inserted = await this.restPost('players', {
          username: cleanUsername,
          legal_name: cleanLegalName,
          credits: 0,
          total_earned: 0,
          highest_win: 0,
          total_spins: 0,
          terms_accepted: true,
          terms_accepted_at: new Date().toISOString(),
          session_status: 'waiting_for_code'
        });
        return { success: true, player: inserted && inserted[0] ? inserted[0] : null, isExisting: false };
      } catch (err) {
        console.warn("[Supabase] Error registering player:", err.message);
        return { success: false, message: err.message };
      }
    }

    async fetchOrCreatePlayer(username) {
      if (!username) return null;
      if (!this.isConnected) await this.init();

      try {
        if (this.client) {
          const { data, error } = await this.client
            .from('players')
            .select('*')
            .eq('username', username)
            .maybeSingle();

          if (!error && data) return data;

          const { data: newPlayer, error: insErr } = await this.client
            .from('players')
            .insert([{ username, credits: 1000, total_earned: 0, highest_win: 0, total_spins: 0 }])
            .select()
            .single();

          if (!insErr && newPlayer) return newPlayer;
        }

        // REST fallback
        const rows = await this.restGet(`players?username=eq.${encodeURIComponent(username)}`);
        if (rows && rows.length > 0) return rows[0];

        const created = await this.restPost('players', {
          username,
          credits: 1000,
          total_earned: 0,
          highest_win: 0,
          total_spins: 0
        });
        return created && created[0] ? created[0] : null;
      } catch (err) {
        console.warn("[Supabase] Error in fetchOrCreatePlayer:", err.message);
        return null;
      }
    }

    async syncPlayer(player) {
      if (!player || !player.name) return;
      if (!this.isConnected) await this.init();

      try {
        if (this.client) {
          const { error } = await this.client
            .from('players')
            .upsert({
              username: player.name,
              credits: player.credits,
              total_earned: player.totalEarned,
              highest_win: player.highestWin,
              total_spins: player.spinsCount,
              session_code: player.sessionCode || null,
              session_status: 'active',
              updated_at: new Date().toISOString()
            }, { onConflict: 'username' });

          if (!error) return;
        }

        // REST fallback
        await this.restPost('players?on_conflict=username', {
          username: player.name,
          credits: player.credits,
          total_earned: player.totalEarned,
          highest_win: player.highestWin,
          total_spins: player.spinsCount,
          session_code: player.sessionCode || null,
          session_status: 'active',
          updated_at: new Date().toISOString()
        });
      } catch (err) {
        console.warn("[Supabase] Error syncing player:", err.message);
      }
    }

    async recordSpinHistory(spinRecord) {
      if (!this.isConnected) await this.init();

      try {
        const payload = {
          username: spinRecord.username,
          bet_amount: spinRecord.bet,
          win_amount: spinRecord.win,
          reels: spinRecord.reels,
          is_jackpot: spinRecord.isJackpot
        };

        if (this.client) {
          const { error } = await this.client.from('spin_history').insert([payload]);
          if (!error) return;
        }

        await this.restPost('spin_history', payload);
      } catch (err) {
        console.warn("[Supabase] Error recording spin history:", err.message);
      }
    }

    async fetchLeaderboard(limit = 10) {
      if (!this.isConnected) await this.init();

      try {
        if (this.client) {
          const { data, error } = await this.client
            .from('players')
            .select('username, highest_win, total_earned, total_spins')
            .order('highest_win', { ascending: false })
            .limit(limit);

          if (!error && data) return data;
        }

        return await this.restGet(`players?select=username,highest_win,total_earned,total_spins&order=highest_win.desc&limit=${limit}`) || [];
      } catch (err) {
        console.warn("[Supabase] Error fetching leaderboard:", err.message);
        return [];
      }
    }

    // ================= 4-DIGIT PLAY X CODE OPERATIONS =================
    async redeemPlayCode(code, username) {
      const formattedCode = (code || '').trim();
      const cleanUsername = (username || '').trim();

      if (!formattedCode || formattedCode.length !== 4) {
        return { success: false, message: "Please enter a valid 4-digit code!" };
      }

      if (!this.isConnected) await this.init();

      // 1. Check if user already exists and this code is their active session code (Returning User Login)
      if (this.client) {
        try {
          const { data: existingPlayer } = await this.client
            .from('players')
            .select('*')
            .ilike('username', cleanUsername)
            .maybeSingle();

          if (existingPlayer && existingPlayer.session_code === formattedCode) {
            return {
              success: true,
              message: "Welcome back! Session restored.",
              credits: existingPlayer.credits,
              creditsGranted: 0,
              username: existingPlayer.username,
              legalName: existingPlayer.legal_name || existingPlayer.username,
              totalEarned: existingPlayer.total_earned,
              highestWin: existingPlayer.highest_win,
              spinsCount: existingPlayer.total_spins,
              isReturning: true
            };
          }
        } catch (err) {
          console.warn("[Supabase] Check returning player error:", err.message);
        }
      } else {
        try {
          const rows = await this.restGet(`players?username=ilike.${encodeURIComponent(cleanUsername)}`);
          if (rows && rows.length > 0 && rows[0].session_code === formattedCode) {
            const p = rows[0];
            return {
              success: true,
              message: "Welcome back! Session restored.",
              credits: p.credits,
              creditsGranted: 0,
              username: p.username,
              legalName: p.legal_name || p.username,
              totalEarned: p.total_earned,
              highestWin: p.highest_win,
              spinsCount: p.total_spins,
              isReturning: true
            };
          }
        } catch (e) {
          // continue
        }
      }

      // 2. If connected to Supabase, call PostgreSQL RPC function to redeem code
      if (this.client) {
        try {
          const { data, error } = await this.client.rpc('redeem_play_code', {
            p_code: formattedCode,
            p_username: cleanUsername
          });

          if (!error && data) {
            if (data.success) {
              try {
                const { data: p } = await this.client
                  .from('players')
                  .select('*')
                  .ilike('username', cleanUsername)
                  .maybeSingle();
                if (p) {
                  data.legalName = p.legal_name || p.username;
                  data.credits = p.credits;
                  data.totalEarned = p.total_earned;
                  data.highestWin = p.highest_win;
                  data.spinsCount = p.total_spins;
                }
              } catch (profileErr) {
                // Ignore profile fetch error
              }
            }
            return data;
          }
        } catch (err) {
          console.warn("[Supabase] RPC redeem error via client:", err.message);
        }
      }

      // Fallback via RPC REST endpoint
      try {
        const rpcRes = await this.restPost('rpc/redeem_play_code', {
          p_code: formattedCode,
          p_username: cleanUsername
        });
        if (rpcRes) return rpcRes;
      } catch (rpcErr) {
        console.warn("[Supabase] REST RPC error:", rpcErr.message);
      }

      // Fallback offline validation (demo codes)
      const offlineCodes = {
        '7777': 5000,
        '1234': 1000,
        '8888': 2500,
        '9999': 10000
      };

      if (offlineCodes[formattedCode]) {
        return {
          success: true,
          message: "Demo Play Code verified!",
          credits: offlineCodes[formattedCode],
          creditsGranted: offlineCodes[formattedCode],
          username: cleanUsername,
          legalName: cleanUsername
        };
      }

      return {
        success: false,
        message: "Invalid 4-digit Play Code! Ask Admin or use demo code '7777'."
      };
    }

    // Dedicated Login wrapper
    async loginWithAuthCode(username, code) {
      return await this.redeemPlayCode(code, username);
    }

    // ================= ADMIN PANEL OPERATIONS =================
    async adminFetchCodes() {
      if (!this.isConnected) await this.init();

      try {
        if (this.client) {
          const { data, error } = await this.client
            .from('play_codes')
            .select('*')
            .order('created_at', { ascending: false });
          if (!error && data) return data;
        }

        const restData = await this.restGet('play_codes?select=*&order=created_at.desc');
        return restData || [];
      } catch (err) {
        console.warn("[Supabase Admin] Error fetching codes:", err.message);
        return [];
      }
    }

    async adminCreateCode(code, assignedUser, credits = 1000) {
      if (!this.isConnected) await this.init();

      const payload = {
        code: code.trim(),
        assigned_username: assignedUser ? assignedUser.trim() : null,
        credits_granted: parseInt(credits, 10) || 1000,
        status: 'ready'
      };

      try {
        if (this.client) {
          const { data, error } = await this.client
            .from('play_codes')
            .insert([payload])
            .select()
            .single();

          if (!error && data) return { success: true, data };
        }

        const inserted = await this.restPost('play_codes', payload);
        return { success: true, data: inserted && inserted[0] ? inserted[0] : inserted };
      } catch (err) {
        console.warn("[Supabase Admin] Error creating code:", err.message);
        return { success: false, message: err.message };
      }
    }

    async adminQuickIssueCode(username, credits = 1000) {
      if (!this.isConnected) await this.init();

      // Generate random unique 4-digit code
      const newCode = Math.floor(1000 + Math.random() * 9000).toString();
      const payload = {
        code: newCode,
        assigned_username: username ? username.trim() : null,
        credits_granted: parseInt(credits, 10) || 1000,
        status: 'ready'
      };

      try {
        if (this.client) {
          const { data, error } = await this.client
            .from('play_codes')
            .insert([payload])
            .select()
            .single();

          if (!error && data) return { success: true, code: newCode, credits: payload.credits_granted, data };
        }

        const inserted = await this.restPost('play_codes', payload);
        return { success: true, code: newCode, credits: payload.credits_granted, data: inserted && inserted[0] ? inserted[0] : inserted };
      } catch (err) {
        console.warn("[Supabase Admin] Error quick-issuing code:", err.message);
        return { success: false, message: err.message };
      }
    }

    async adminRevokeCode(codeId) {
      if (!this.isConnected) await this.init();

      try {
        if (this.client) {
          const { error } = await this.client
            .from('play_codes')
            .update({ status: 'revoked' })
            .eq('id', codeId);
          if (!error) return true;
        }

        await this.restPatch(`play_codes?id=eq.${codeId}`, { status: 'revoked' });
        return true;
      } catch (err) {
        console.warn("[Supabase Admin] Error revoking code:", err.message);
        return false;
      }
    }

    async adminDeleteCode(codeId) {
      if (!this.isConnected) await this.init();

      try {
        if (this.client) {
          const { error } = await this.client
            .from('play_codes')
            .delete()
            .eq('id', codeId);
          if (!error) return true;
        }

        return await this.restDelete(`play_codes?id=eq.${codeId}`);
      } catch (err) {
        console.warn("[Supabase Admin] Error deleting code:", err.message);
        return false;
      }
    }

    async adminFetchPlayers() {
      if (!this.isConnected) await this.init();

      try {
        if (this.client) {
          const { data, error } = await this.client
            .from('players')
            .select('*')
            .order('updated_at', { ascending: false });
          if (!error && data) return data;
        }

        const restData = await this.restGet('players?select=*&order=updated_at.desc');
        return restData || [];
      } catch (err) {
        console.warn("[Supabase Admin] Error fetching players:", err.message);
        return [];
      }
    }

    async adminAdjustCredits(username, deltaCredits) {
      if (!this.isConnected) await this.init();

      try {
        let currentCredits = 0;
        let playerId = null;

        if (this.client) {
          const { data: p } = await this.client
            .from('players')
            .select('id, credits')
            .eq('username', username)
            .single();

          if (p) {
            currentCredits = Number(p.credits) || 0;
            playerId = p.id;
          }
        }

        if (!playerId) {
          const rows = await this.restGet(`players?username=eq.${encodeURIComponent(username)}&select=id,credits`);
          if (rows && rows[0]) {
            currentCredits = Number(rows[0].credits) || 0;
            playerId = rows[0].id;
          }
        }

        const newCredits = Math.max(0, currentCredits + Number(deltaCredits));

        if (this.client && playerId) {
          const { error } = await this.client
            .from('players')
            .update({ credits: newCredits, updated_at: new Date().toISOString() })
            .eq('id', playerId);
          if (!error) return true;
        }

        if (playerId) {
          await this.restPatch(`players?id=eq.${playerId}`, {
            credits: newCredits,
            updated_at: new Date().toISOString()
          });
          return true;
        }

        return false;
      } catch (err) {
        console.warn("[Supabase Admin] Error adjusting credits:", err.message);
        return false;
      }
    }

    async adminFetchRecentSpins(limit = 25) {
      if (!this.isConnected) await this.init();

      try {
        if (this.client) {
          const { data, error } = await this.client
            .from('spin_history')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(limit);
          if (!error && data) return data;
        }

        const restData = await this.restGet(`spin_history?select=*&order=created_at.desc&limit=${limit}`);
        return restData || [];
      } catch (err) {
        console.warn("[Supabase Admin] Error fetching spins:", err.message);
        return [];
      }
    }

    // ================= REALTIME SUBSCRIPTIONS =================
    initRealtimeSubscriptions() {
      if (!this.isConnected || !this.client) return;

      try {
        // Clean old channels if any
        if (this.channels.liveWins) this.client.removeChannel(this.channels.liveWins);
        if (this.channels.leaderboard) this.client.removeChannel(this.channels.leaderboard);

        // 1. Subscribe to Live Big Wins
        this.channels.liveWins = this.client
          .channel('realtime:live-wins')
          .on(
            'postgres_changes',
            { event: 'INSERT', schema: 'public', table: 'spin_history' },
            (payload) => {
              const row = payload.new;
              if (row && row.win_amount > 0) {
                this.subscribers.liveWins.forEach(fn => fn(row));
              }
            }
          )
          .subscribe();

        // 2. Subscribe to Leaderboard & Live Player Updates (Admin Refills)
        this.channels.leaderboard = this.client
          .channel('realtime:players-leaderboard')
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'players' },
            (payload) => {
              this.subscribers.leaderboard.forEach(fn => fn());
              if (payload && payload.new && (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT')) {
                this.subscribers.playerSync.forEach(fn => fn(payload.new));
              }
            }
          )
          .subscribe();
      } catch (e) {
        console.warn("[Supabase Realtime] Setup error:", e.message);
      }
    }

    onLiveWin(callback) {
      this.subscribers.liveWins.push(callback);
    }

    onLeaderboardUpdate(callback) {
      this.subscribers.leaderboard.push(callback);
    }

    onPlayerSync(callback) {
      this.subscribers.playerSync.push(callback);
    }
  }

  window.supabaseManager = new SupabaseManager();
})();
