import React from 'react';
import { Player } from '../../types';

interface VIPPlayerBarProps {
  player: Player;
  sessionSecondsRemaining?: number;
  onOpenLeaderboard: () => void;
  onLogout: () => void;
  onRefill: () => void;
}

export const VIPPlayerBar: React.FC<VIPPlayerBarProps> = ({
  player,
  onOpenLeaderboard,
  onLogout,
  onRefill
}) => {
  return (
    <div className="vip-player-card" id="player-bar">
      {/* Top Row: Avatar, Player Name, and Action Buttons */}
      <div className="vip-card-header">
        <div className="vip-profile-group">
          <div className="mini-slot-avatar" title="VIP Player">
            <svg viewBox="0 0 40 36" className="mini-slot-svg" width="30" height="27">
              <defs>
                <linearGradient id="miniBody" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="50%" stopColor="#e2e8f0" />
                  <stop offset="100%" stopColor="#94a3b8" />
                </linearGradient>
                <linearGradient id="miniRoof" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#f87171" />
                  <stop offset="100%" stopColor="#991b1b" />
                </linearGradient>
              </defs>
              {/* Machine Cabinet Body */}
              <rect x="2" y="7" width="28" height="25" rx="4" fill="url(#miniBody)" stroke="#334155" strokeWidth="1.5" />
              {/* Red Curved Top Header */}
              <path d="M 4 7 Q 16 1.5 28 7 Z" fill="url(#miniRoof)" stroke="#7f1d1d" strokeWidth="0.8" />
              {/* Reel Window Display */}
              <rect x="5" y="10" width="22" height="12" rx="2.5" fill="#0f172a" stroke="#1e293b" strokeWidth="1" />
              <text x="16" y="19" fontSize="7.5" fontWeight="900" fill="#ef4444" textAnchor="middle" fontFamily="'Arial Black', Impact, sans-serif" letterSpacing="0.8">
                777
              </text>
              {/* Bottom Coin Tray Dots */}
              <circle cx="9" cy="27" r="1.3" fill="#facc15" />
              <circle cx="16" cy="27" r="1.3" fill="#facc15" />
              <circle cx="23" cy="27" r="1.3" fill="#facc15" />
              {/* Lever on Right */}
              <path d="M 30 18 C 34 17, 34 13, 34 11" stroke="#64748b" strokeWidth="1.8" strokeLinecap="round" fill="none" />
              <circle cx="34" cy="10" r="2.8" fill="#dc2626" stroke="#7f1d1d" strokeWidth="0.8" />
            </svg>
          </div>
          <div className="vip-meta">
            <span className="vip-player-label">ACTIVE PLAYER</span>
            <span className="vip-player-name" id="player-name-display">
              {player.name || 'jeet'}
            </span>
          </div>
        </div>

        <div className="vip-actions-group">
          <button
            type="button"
            className="vip-btn btn-ranks"
            id="btn-leaderboard"
            onClick={onOpenLeaderboard}
            title="View Live Global Leaderboard"
          >
            <span className="btn-icon">🏆</span> Ranks
          </button>

          <button
            type="button"
            className="vip-btn btn-logout"
            id="btn-switch-player"
            onClick={onLogout}
            title="Log out and switch account"
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="logout-icon-svg">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Logout
          </button>

          <button
            type="button"
            className="vip-btn btn-refill"
            id="btn-refill-credits"
            onClick={onRefill}
            title="Instant Recharge +500 Credits"
          >
            <span className="btn-icon">💳</span> +500 Refill
          </button>
        </div>
      </div>

      {/* Bottom Row: 3 Stats Columns (TOTAL WON, HIGH WIN, PLAY X CODE) */}
      <div className="vip-stats-strip">
        {/* Stat 1: Total Won */}
        <div className="vip-stat-col">
          <div className="stat-label-row">
            <svg width="14" height="12" viewBox="0 0 20 16" fill="none" className="stat-icon-svg">
              <ellipse cx="10" cy="12" rx="7" ry="2.5" fill="#f59e0b" stroke="#78350f" strokeWidth="0.8" />
              <ellipse cx="10" cy="11" rx="7" ry="2.5" fill="#fbbf24" />
              <ellipse cx="10" cy="8.5" rx="7" ry="2.5" fill="#f59e0b" stroke="#78350f" strokeWidth="0.8" />
              <ellipse cx="10" cy="7.5" rx="7" ry="2.5" fill="#fbbf24" />
              <ellipse cx="10" cy="5" rx="7" ry="2.5" fill="#f59e0b" stroke="#78350f" strokeWidth="0.8" />
              <ellipse cx="10" cy="4" rx="7" ry="2.5" fill="#fef08a" />
            </svg>
            <span className="stat-label-text">TOTAL WON</span>
          </div>
          <div className="stat-number total-won-num" id="player-total-won">
            {player.totalEarned.toLocaleString()}
          </div>
        </div>

        <div className="vip-stat-divider" />

        {/* Stat 2: High Win */}
        <div className="vip-stat-col">
          <div className="stat-label-row">
            <svg width="13" height="12" viewBox="0 0 16 16" fill="none" className="stat-icon-svg">
              <rect x="2" y="9" width="3" height="6" rx="1" fill="#22c55e" stroke="#15803d" strokeWidth="0.6" />
              <rect x="6.5" y="5" width="3" height="10" rx="1" fill="#38bdf8" stroke="#0369a1" strokeWidth="0.6" />
              <rect x="11" y="2" width="3" height="13" rx="1" fill="#f43f5e" stroke="#be123c" strokeWidth="0.6" />
            </svg>
            <span className="stat-label-text">HIGH WIN</span>
          </div>
          <div className="stat-number high-win-num" id="player-high-win">
            {player.highestWin.toLocaleString()}
          </div>
        </div>

        <div className="vip-stat-divider" />

        {/* Stat 3: Play X Code */}
        <div className="vip-stat-col">
          <div className="stat-label-row">
            <svg width="14" height="12" viewBox="0 0 20 14" fill="none" className="stat-icon-svg">
              <path
                d="M 2 2 L 18 2 C 18 4, 19 4, 19 7 C 19 10, 18 10, 18 12 L 2 12 C 2 10, 1 10, 1 7 C 1 4, 2 4, 2 2 Z"
                fill="#facc15"
                stroke="#854d0e"
                strokeWidth="0.8"
              />
              <line x1="7" y1="4" x2="7" y2="10" stroke="#854d0e" strokeWidth="0.8" strokeDasharray="1.5 1.5" />
            </svg>
            <span className="stat-label-text">PLAY X CODE</span>
          </div>
          <div className="stat-number play-code-num" id="player-session-code">
            {player.sessionCode || '5471'}
          </div>
        </div>
      </div>
    </div>
  );
};
