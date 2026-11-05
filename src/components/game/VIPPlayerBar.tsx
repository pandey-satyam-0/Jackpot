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
            <img
              src="/icons/flaticon/slot-machine.png"
              alt="VIP Slot Machine"
              className="vip-avatar-img"
              draggable={false}
            />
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
            <img src="/icons/flaticon/trophy.png" alt="Ranks" className="btn-flaticon-icon" draggable={false} /> Ranks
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
            <img src="/icons/flaticon/credit-card.png" alt="Refill" className="btn-flaticon-icon" draggable={false} /> +500 Refill
          </button>
        </div>
      </div>

      {/* Bottom Row: 3 Stats Columns (TOTAL WON, HIGH WIN, PLAY X CODE) */}
      <div className="vip-stats-strip">
        {/* Stat 1: Total Won */}
        <div className="vip-stat-col">
          <div className="stat-label-row">
            <img src="/icons/flaticon/coins.png" alt="Coins" className="stat-flaticon-icon" draggable={false} />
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
            <img src="/icons/flaticon/ticket.png" alt="Ticket" className="stat-flaticon-icon" draggable={false} />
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
