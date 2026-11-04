import { Player } from '../types';

const STORAGE_KEY = 'vegas_jackpot_player_v2';
const SAVED_USERNAME_KEY = 'jackpot_saved_username';

export const initialPlayer: Player = {
  name: '',
  legalName: '',
  credits: 0,
  bet: 5,
  totalEarned: 0,
  highestWin: 0,
  spinsCount: 0,
  sessionCode: '',
  termsAccepted: true
};

export function loadSavedPlayer(): Player {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          ...initialPlayer,
          ...parsed,
          credits: typeof parsed.credits === 'number' ? parsed.credits : 0,
          bet: typeof parsed.bet === 'number' && parsed.bet >= 1 ? parsed.bet : 5
        };
      }
    }
  } catch (e) {
    console.warn('Could not read player from localStorage', e);
  }
  return { ...initialPlayer };
}

export function savePlayerLocally(player: Player): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(player));
    if (player.name) {
      localStorage.setItem(SAVED_USERNAME_KEY, player.name);
    }
  } catch (e) {
    console.warn('Could not write player to localStorage', e);
  }
}

export function getSavedUsername(): string {
  return localStorage.getItem(SAVED_USERNAME_KEY) || '';
}

export function clearPlayerStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {}
}
