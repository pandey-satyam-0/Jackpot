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
        leaderboard: []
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

    async init() {
      await this.loadFromEnv();

      if (!this.isConfigured()) {
        console.info("[Supabase] Not yet configured. Running in Local Storage Mode.");
        this.isConnected = false;
        return { connected: false, message: "Credentials not set in .env or settings" };
      }

      if (!window.supabase) {
        console.warn("[Supabase] Supabase JS library not loaded.");
        this.isConnected = false;
        return { connected: false, message: "SDK not loaded" };
      }

      try {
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

        // Test connection by pinging jackpot_pool or players
        const { data, error } = await this.client
          .from('jackpot_pool')
          .select('current_pool')
          .limit(1);

        if (error) {
          // If table doesn't exist yet, try players
          const { error: pErr } = await this.client.from('players').select('id').limit(1);
          if (pErr) throw pErr;
        }

        this.isConnected = true;
        console.info("[Supabase] Connected to live Supabase backend successfully!");
        this.initRealtimeSubscriptions();
        return { connected: true, message: "Connected to live database" };
      } catch (err) {
        console.warn("[Supabase] Connection failed:", err.message);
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
    async fetchOrCreatePlayer(username) {
      if (!this.isConnected || !this.client) return null;

      try {
        // Query existing player
        const { data, error } = await this.client
          .from('players')
          .select('*')
          .eq('username', username)
          .maybeSingle();

        if (error) throw error;

        if (data) {
          return data;
        }

        // Create new player with 1000 welcome credits
        const { data: newPlayer, error: insErr } = await this.client
          .from('players')
          .insert([{ username, credits: 1000, total_earned: 0, highest_win: 0, total_spins: 0 }])
          .select()
          .single();

        if (insErr) throw insErr;
        return newPlayer;
      } catch (err) {
        console.warn("[Supabase] Error in fetchOrCreatePlayer:", err.message);
        return null;
      }
    }

    async syncPlayer(player) {
      if (!this.isConnected || !this.client || !player.name) return;

      try {
        const { error } = await this.client
          .from('players')
          .upsert({
            username: player.name,
            credits: player.credits,
            total_earned: player.totalEarned,
            highest_win: player.highestWin,
            total_spins: player.spinsCount,
            updated_at: new Date().toISOString()
          }, { onConflict: 'username' });

        if (error) throw error;
      } catch (err) {
        console.warn("[Supabase] Error syncing player:", err.message);
      }
    }

    async recordSpinHistory(spinRecord) {
      if (!this.isConnected || !this.client) return;

      try {
        const { error } = await this.client
          .from('spin_history')
          .insert([{
            username: spinRecord.username,
            bet_amount: spinRecord.bet,
            win_amount: spinRecord.win,
            reels: spinRecord.reels,
            is_jackpot: spinRecord.isJackpot
          }]);

        if (error) throw error;
      } catch (err) {
        console.warn("[Supabase] Error recording spin history:", err.message);
      }
    }

    async fetchLeaderboard(limit = 10) {
      if (!this.isConnected || !this.client) return [];

      try {
        const { data, error } = await this.client
          .from('players')
          .select('username, highest_win, total_earned, total_spins')
          .order('highest_win', { ascending: false })
          .limit(limit);

        if (error) throw error;
        return data || [];
      } catch (err) {
        console.warn("[Supabase] Error fetching leaderboard:", err.message);
        return [];
      }
    }

    // ================= REALTIME SUBSCRIPTIONS =================
    initRealtimeSubscriptions() {
      if (!this.isConnected || !this.client) return;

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

      // 2. Subscribe to Leaderboard Updates
      this.channels.leaderboard = this.client
        .channel('realtime:players-leaderboard')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'players' },
          () => {
            this.subscribers.leaderboard.forEach(fn => fn());
          }
        )
        .subscribe();
    }

    onLiveWin(callback) {
      this.subscribers.liveWins.push(callback);
    }

    onLeaderboardUpdate(callback) {
      this.subscribers.leaderboard.push(callback);
    }
  }

  window.supabaseManager = new SupabaseManager();
})();
