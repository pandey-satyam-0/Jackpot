import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Player, PlayerRecord, PlayCode, SpinHistoryRecord, LiveWinEvent } from '../types';

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || 'https://uawwjrvnfbrpoqlypart.supabase.co').trim();
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_PePRwv-LeC91PBfEEnYYfw_5RJ21MB2').trim();

class SupabaseService {
  private client: SupabaseClient | null = null;
  public isConnected: boolean = false;
  private url: string = SUPABASE_URL;
  private key: string = SUPABASE_ANON_KEY;

  constructor() {
    this.init();
  }

  public init(): boolean {
    if (this.url && this.key) {
      try {
        this.client = createClient(this.url, this.key, {
          auth: { persistSession: false },
          realtime: { params: { eventsPerSecond: 10 } }
        });
        this.isConnected = true;
        return true;
      } catch (e) {
        console.warn('[Supabase] Failed to init client, falling back to REST:', e);
      }
    }
    return false;
  }

  // Guaranteed REST API Fallback
  private async restGet<T>(endpoint: string): Promise<T | null> {
    const fullUrl = `${this.url.replace(/\/$/, '')}/rest/v1/${endpoint}`;
    try {
      const res = await fetch(fullUrl, {
        headers: {
          'apikey': this.key,
          'Authorization': `Bearer ${this.key}`,
          'Content-Type': 'application/json'
        }
      });
      if (!res.ok) throw new Error(`REST GET ${res.status}`);
      return (await res.json()) as T;
    } catch (err) {
      console.warn(`[Supabase REST GET] ${endpoint} failed:`, err);
      return null;
    }
  }

  private async restPost<T>(endpoint: string, body: unknown): Promise<T | null> {
    const fullUrl = `${this.url.replace(/\/$/, '')}/rest/v1/${endpoint}`;
    try {
      const res = await fetch(fullUrl, {
        method: 'POST',
        headers: {
          'apikey': this.key,
          'Authorization': `Bearer ${this.key}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error(`REST POST ${res.status}`);
      return (await res.json()) as T;
    } catch (err) {
      console.warn(`[Supabase REST POST] ${endpoint} failed:`, err);
      return null;
    }
  }

  private async restPatch<T>(endpoint: string, body: unknown): Promise<T | null> {
    const fullUrl = `${this.url.replace(/\/$/, '')}/rest/v1/${endpoint}`;
    try {
      const res = await fetch(fullUrl, {
        method: 'PATCH',
        headers: {
          'apikey': this.key,
          'Authorization': `Bearer ${this.key}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error(`REST PATCH ${res.status}`);
      return (await res.json()) as T;
    } catch (err) {
      console.warn(`[Supabase REST PATCH] ${endpoint} failed:`, err);
      return null;
    }
  }

  private async restDelete(endpoint: string): Promise<boolean> {
    const fullUrl = `${this.url.replace(/\/$/, '')}/rest/v1/${endpoint}`;
    try {
      const res = await fetch(fullUrl, {
        method: 'DELETE',
        headers: {
          'apikey': this.key,
          'Authorization': `Bearer ${this.key}`
        }
      });
      return res.ok;
    } catch (err) {
      console.warn(`[Supabase REST DELETE] ${endpoint} failed:`, err);
      return false;
    }
  }

  // ================= 1. PLAYER OPERATIONS =================

  async registerPlayer(username: string, legalName: string): Promise<{ success: boolean; message?: string; player?: PlayerRecord }> {
    const cleanUser = username.trim();
    const cleanLegal = (legalName || cleanUser).trim();

    try {
      if (this.client) {
        // Check existing
        const { data: existing } = await this.client
          .from('players')
          .select('*')
          .ilike('username', cleanUser)
          .maybeSingle();

        if (existing) {
          const { data: updated } = await this.client
            .from('players')
            .update({
              legal_name: cleanLegal || existing.legal_name,
              terms_accepted: true,
              terms_accepted_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            })
            .eq('id', existing.id)
            .select()
            .single();

          return { success: true, player: updated || existing };
        }

        const { data: created, error } = await this.client
          .from('players')
          .insert([{
            username: cleanUser,
            legal_name: cleanLegal,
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

        if (!error && created) {
          return { success: true, player: created };
        }
      }

      // REST fallback
      const list = await this.restGet<PlayerRecord[]>(`players?username=ilike.${encodeURIComponent(cleanUser)}`);
      if (list && list.length > 0) {
        return { success: true, player: list[0] };
      }

      const inserted = await this.restPost<PlayerRecord[]>('players', {
        username: cleanUser,
        legal_name: cleanLegal,
        credits: 0,
        total_earned: 0,
        highest_win: 0,
        total_spins: 0,
        terms_accepted: true,
        terms_accepted_at: new Date().toISOString(),
        session_status: 'waiting_for_code'
      });

      return { success: true, player: inserted && inserted[0] ? inserted[0] : undefined };
    } catch (e: any) {
      return { success: false, message: e.message || 'Registration failed' };
    }
  }

  async loginWithAuthCode(username: string, code: string): Promise<{
    success: boolean;
    message?: string;
    credits?: number;
    creditsGranted?: number;
    username?: string;
    legalName?: string;
    totalEarned?: number;
    highestWin?: number;
    spinsCount?: number;
    isReturning?: boolean;
  }> {
    const cleanUser = username.trim();
    const cleanCode = code.trim();

    // 1. Check if user already exists and this code is their active session code
    try {
      if (this.client) {
        const { data: existing } = await this.client
          .from('players')
          .select('*')
          .ilike('username', cleanUser)
          .maybeSingle();

        if (existing && existing.session_code === cleanCode) {
          return {
            success: true,
            message: 'Session resumed',
            credits: Number(existing.credits),
            creditsGranted: 0,
            username: existing.username,
            legalName: existing.legal_name || existing.username,
            totalEarned: Number(existing.total_earned),
            highestWin: Number(existing.highest_win),
            spinsCount: Number(existing.total_spins),
            isReturning: true
          };
        }
      } else {
        const rows = await this.restGet<PlayerRecord[]>(`players?username=ilike.${encodeURIComponent(cleanUser)}`);
        if (rows && rows[0] && rows[0].session_code === cleanCode) {
          const p = rows[0];
          return {
            success: true,
            credits: Number(p.credits),
            creditsGranted: 0,
            username: p.username,
            legalName: p.legal_name || p.username,
            totalEarned: Number(p.total_earned),
            highestWin: Number(p.highest_win),
            spinsCount: Number(p.total_spins),
            isReturning: true
          };
        }
      }
    } catch (e) {}

    // 2. Call PostgreSQL RPC function `redeem_play_code`
    if (this.client) {
      try {
        const { data, error } = await this.client.rpc('redeem_play_code', {
          p_code: cleanCode,
          p_username: cleanUser
        });

        if (!error && data) {
          if (data.success) {
            // Fetch updated profile
            const { data: p } = await this.client
              .from('players')
              .select('*')
              .ilike('username', cleanUser)
              .maybeSingle();

            return {
              ...data,
              legalName: p?.legal_name || cleanUser,
              credits: p ? Number(p.credits) : data.credits,
              totalEarned: p ? Number(p.total_earned) : 0,
              highestWin: p ? Number(p.highest_win) : 0,
              spinsCount: p ? Number(p.total_spins) : 0
            };
          }
          return data;
        }
      } catch (err: any) {
        console.warn('[Supabase] RPC redeem error:', err.message);
      }
    }

    // 3. REST RPC fallback
    try {
      const res = await this.restPost<any>('rpc/redeem_play_code', {
        p_code: cleanCode,
        p_username: cleanUser
      });
      if (res) return res;
    } catch (e) {}

    // 4. Offline Demo Codes Fallback (for testing / demo kiosk)
    const demoCodes: Record<string, number> = {
      '7777': 5000,
      '1234': 1000,
      '8888': 2500,
      '9999': 10000
    };

    if (demoCodes[cleanCode]) {
      return {
        success: true,
        message: 'Demo Play X Code activated!',
        credits: demoCodes[cleanCode],
        creditsGranted: demoCodes[cleanCode],
        username: cleanUser,
        legalName: cleanUser
      };
    }

    return {
      success: false,
      message: 'Invalid 4-digit code. Please request a Play X Code from the Admin.'
    };
  }

  async syncPlayer(player: Player): Promise<void> {
    if (!player.name) return;
    try {
      if (this.client) {
        await this.client
          .from('players')
          .update({
            credits: player.credits,
            total_earned: player.totalEarned,
            highest_win: player.highestWin,
            total_spins: player.spinsCount,
            session_code: player.sessionCode,
            updated_at: new Date().toISOString()
          })
          .ilike('username', player.name);
      } else {
        await this.restPatch(`players?username=ilike.${encodeURIComponent(player.name)}`, {
          credits: player.credits,
          total_earned: player.totalEarned,
          highest_win: player.highestWin,
          total_spins: player.spinsCount,
          session_code: player.sessionCode,
          updated_at: new Date().toISOString()
        });
      }
    } catch (e) {}
  }

  async recordSpin(spinRecord: SpinHistoryRecord): Promise<void> {
    try {
      const payload = {
        username: spinRecord.username,
        bet_amount: spinRecord.bet_amount,
        win_amount: spinRecord.win_amount,
        reels: spinRecord.reel_symbols,
        is_jackpot: spinRecord.is_jackpot
      };

      if (this.client) {
        await this.client.from('spin_history').insert([payload]);
      } else {
        await this.restPost('spin_history', payload);
      }
    } catch (e) {}
  }

  async fetchLeaderboard(limit = 10): Promise<PlayerRecord[]> {
    try {
      if (this.client) {
        const { data } = await this.client
          .from('players')
          .select('*')
          .gt('total_earned', 0)
          .order('highest_win', { ascending: false })
          .limit(limit);

        if (data) return data;
      }

      const rows = await this.restGet<PlayerRecord[]>(`players?total_earned=gt.0&order=highest_win.desc&limit=${limit}`);
      return rows || [];
    } catch (e) {
      return [];
    }
  }

  // Realtime WebSocket Subscription for Live Wins
  subscribeLiveWins(callback: (event: LiveWinEvent) => void): () => void {
    if (!this.client) return () => {};
    const channel = this.client
      .channel('public:spin_history:live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'spin_history' }, payload => {
        const newRow = payload.new as SpinHistoryRecord;
        if (newRow && newRow.win_amount > 0) {
          callback({
            username: newRow.username,
            winAmount: newRow.win_amount,
            isJackpot: newRow.is_jackpot
          });
        }
      })
      .subscribe();

    return () => {
      this.client?.removeChannel(channel);
    };
  }

  // Realtime Player Sync (Listen for Admin credits recharges)
  subscribePlayerCredits(username: string, callback: (newCredits: number) => void): () => void {
    if (!this.client || !username) return () => {};
    const channel = this.client
      .channel(`player_sync_${username.toLowerCase()}`)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'players',
        filter: `username=ilike.${username}`
      }, payload => {
        const updated = payload.new as PlayerRecord;
        if (updated && typeof updated.credits === 'number') {
          callback(updated.credits);
        }
      })
      .subscribe();

    return () => {
      this.client?.removeChannel(channel);
    };
  }

  // ================= 2. ADMIN OPERATIONS =================

  async adminFetchCodes(): Promise<PlayCode[]> {
    try {
      if (this.client) {
        const { data, error } = await this.client
          .from('play_codes')
          .select('*')
          .order('created_at', { ascending: false });
        if (!error && data) return data;
      }
      const rows = await this.restGet<PlayCode[]>('play_codes?select=*&order=created_at.desc');
      return rows || [];
    } catch (e) {
      return [];
    }
  }

  async adminCreateCode(code: string, assignedUser: string | null, credits = 1000): Promise<{ success: boolean; data?: any; message?: string }> {
    const payload = {
      code: code.trim(),
      assigned_username: assignedUser?.trim() || null,
      credits_granted: credits,
      status: 'ready'
    };

    try {
      if (this.client) {
        const { data, error } = await this.client.from('play_codes').insert([payload]).select().single();
        if (!error && data) return { success: true, data };
      }
      const inserted = await this.restPost<PlayCode[]>('play_codes', payload);
      return { success: true, data: inserted && inserted[0] ? inserted[0] : inserted };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  }

  async adminQuickIssueCode(username: string, credits = 1000): Promise<{ success: boolean; code?: string; credits?: number; message?: string }> {
    const newCode = Math.floor(1000 + Math.random() * 9000).toString();
    const res = await this.adminCreateCode(newCode, username, credits);
    if (res.success) {
      return { success: true, code: newCode, credits };
    }
    return { success: false, message: res.message };
  }

  async adminRevokeCode(codeId: string): Promise<boolean> {
    try {
      if (this.client) {
        const { error } = await this.client.from('play_codes').update({ status: 'revoked' }).eq('id', codeId);
        return !error;
      }
      await this.restPatch(`play_codes?id=eq.${codeId}`, { status: 'revoked' });
      return true;
    } catch (e) {
      return false;
    }
  }

  async adminDeleteCode(codeId: string): Promise<boolean> {
    try {
      if (this.client) {
        const { error } = await this.client.from('play_codes').delete().eq('id', codeId);
        return !error;
      }
      return await this.restDelete(`play_codes?id=eq.${codeId}`);
    } catch (e) {
      return false;
    }
  }

  async adminFetchPlayers(): Promise<PlayerRecord[]> {
    try {
      if (this.client) {
        const { data, error } = await this.client
          .from('players')
          .select('*')
          .order('updated_at', { ascending: false });
        if (!error && data) return data;
      }
      const rows = await this.restGet<PlayerRecord[]>('players?select=*&order=updated_at.desc');
      return rows || [];
    } catch (e) {
      return [];
    }
  }

  async adminAdjustCredits(username: string, deltaCredits: number): Promise<boolean> {
    try {
      let currentCredits = 0;
      let playerId = '';

      if (this.client) {
        const { data: p } = await this.client
          .from('players')
          .select('id, credits')
          .ilike('username', username)
          .single();

        if (p) {
          currentCredits = Number(p.credits) || 0;
          playerId = p.id;
        }
      }

      if (!playerId) {
        const rows = await this.restGet<PlayerRecord[]>(`players?username=ilike.${encodeURIComponent(username)}&select=id,credits`);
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
        return !error;
      }

      if (playerId) {
        await this.restPatch(`players?id=eq.${playerId}`, {
          credits: newCredits,
          updated_at: new Date().toISOString()
        });
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  }

  async adminFetchSpins(limit = 25): Promise<SpinHistoryRecord[]> {
    try {
      if (this.client) {
        const { data } = await this.client
          .from('spin_history')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(limit);
        if (data) return data;
      }
      const rows = await this.restGet<SpinHistoryRecord[]>(`spin_history?select=*&order=created_at.desc&limit=${limit}`);
      return rows || [];
    } catch (e) {
      return [];
    }
  }
}

export const supabaseService = new SupabaseService();
