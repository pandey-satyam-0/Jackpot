export interface Player {
  id?: string;
  name: string;
  legalName?: string;
  credits: number;
  bet: number;
  totalEarned: number;
  highestWin: number;
  spinsCount: number;
  sessionCode: string;
  termsAccepted: boolean;
}

export interface PlayCode {
  id: string;
  code: string;
  assigned_username: string | null;
  credits_granted: number;
  status: 'ready' | 'used' | 'revoked';
  created_at: string;
  used_at: string | null;
  used_by_player_id: string | null;
}

export interface PlayerRecord {
  id: string;
  username: string;
  legal_name: string | null;
  credits: number;
  total_earned: number;
  highest_win: number;
  total_spins: number;
  session_code: string | null;
  session_status: string;
  terms_accepted: boolean;
  terms_accepted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SpinHistoryRecord {
  id?: string;
  player_id?: string;
  username: string;
  bet_amount: number;
  win_amount: number;
  reel_symbols: string[];
  is_jackpot: boolean;
  created_at?: string;
}

export interface ReelSymbol {
  id: string;
  name: string;
  multiplier: number;
  weight: number;
  color: string;
  svg: string;
}

export interface LiveWinEvent {
  username: string;
  winAmount: number;
  isJackpot?: boolean;
}
