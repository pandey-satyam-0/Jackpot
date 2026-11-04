import React from 'react';
import { Player } from '../../types';

interface VIPPlayerBarProps {
  player: Player;
  sessionSecondsRemaining: number;
  onOpenLeaderboard: () => void;
  onLogout: () => void;
}

export const VIPPlayerBar: React.FC<VIPPlayerBarProps> = ({
  player,
  sessionSecondsRemaining,
  onOpenLeaderboard,
  onLogout
}) => {
  const mins = Math.floor(Math.max(0, sessionSecondsRemaining) / 60);
  const secs = Math.max(0, sessionSecondsRemaining) % 60;
  const timeFormatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const isWarning = sessionSecondsRemaining <= 120 && sessionSecondsRemaining > 0;

  return (
    <div className="player-bar" id="player-bar">
      <div className="player-bar-main">
        <div className="player-info" title={player.legalName ? `Legal Name: ${player.legalName}` : undefined}>
          <span className="player-chip">🎰</span>
          <div className="player-meta">
            <span className="player-label">ACTIVE PLAYER</span>
            <span className="player-name" id="player-name-display">
              {player.name ? `@${player.name}` : 'Guest Player'}
            </span>
          </div>
        </div>

        <div className="player-actions">
          <span
            className={`session-timer-badge ${isWarning ? 'warning' : ''}`}
            id="session-timer-badge"
            title="Session Playtime Countdown"
          >
            ⏳ <span id="session-timer">{timeFormatted}</span>
          </span>
          <button
            type="button"
            className="btn-sm"
            id="btn-leaderboard"
            onClick={onOpenLeaderboard}
            title="View Live Global Leaderboard"
          >
            🏆 Ranks
          </button>
          <a
            href="/admin"
            target="_blank"
            rel="noreferrer"
            className="btn-sm"
            id="btn-admin"
            title="Open Sneat Casino Admin Suite"
            style={{
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              background: 'linear-gradient(180deg, #78350f 0%, #451a03 100%)',
              border: '1px solid #d97706',
              color: '#fef08a'
            }}
          >
            👑 Admin
          </a>
          <button
            type="button"
            className="btn-sm logout-btn"
            id="btn-switch-player"
            onClick={onLogout}
            title="Exit / Logout current account & switch player"
          >
            🚪 Logout
          </button>
        </div>
      </div>

      <div className="player-stats-strip">
        <div className="stat-badge">
          <span className="stat-label">TOTAL WON</span>
          <span className="stat-val" id="player-total-won">
            {player.totalEarned.toLocaleString()}
          </span>
        </div>
        <div className="stat-badge">
          <span className="stat-label">HIGH WIN</span>
          <span className="stat-val" id="player-high-win">
            {player.highestWin.toLocaleString()}
          </span>
        </div>
        <div className="stat-badge">
          <span className="stat-label">PLAY X CODE</span>
          <span className="stat-val code-val" id="player-session-code">
            {player.sessionCode || '----'}
          </span>
        </div>
      </div>
    </div>
  );
};
