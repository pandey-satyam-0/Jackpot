import React from 'react';
import { slotAudio } from '../../services/audio';

interface HUDProps {
  credits: number;
  bet: number;
  win: number;
  autoSpin: boolean;
  soundEnabled: boolean;
  disabled?: boolean;
  onBetChange: (newBet: number) => void;
  onToggleAutoSpin: () => void;
  onToggleSound: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  credits,
  bet,
  win,
  autoSpin,
  soundEnabled,
  disabled,
  onBetChange,
  onToggleAutoSpin,
  onToggleSound
}) => {
  const handleBetDown = () => {
    slotAudio.playButtonClick();
    onBetChange(Math.max(1, bet - 5));
  };

  const handleBetUp = () => {
    slotAudio.playButtonClick();
    onBetChange(Math.min(credits > 0 ? credits : 500, bet + 5));
  };

  const handleMaxBet = () => {
    slotAudio.playButtonClick();
    const max = Math.min(credits > 0 ? credits : 500, 500);
    onBetChange(max > 0 ? max : 1);
  };

  return (
    <div className="hud-controls-container">
      {/* 1. HUD Capsule Dashboard (CREDITS, BET, WIN) */}
      <div className="hud-capsule-panel">
        {/* Credits Stat */}
        <div className="hud-capsule-col">
          <div className="hud-col-header">
            <svg width="15" height="13" viewBox="0 0 20 16" fill="none" className="hud-icon-svg">
              <ellipse cx="10" cy="12" rx="7" ry="2.5" fill="#f59e0b" stroke="#78350f" strokeWidth="0.8" />
              <ellipse cx="10" cy="11" rx="7" ry="2.5" fill="#fbbf24" />
              <ellipse cx="10" cy="8.5" rx="7" ry="2.5" fill="#f59e0b" stroke="#78350f" strokeWidth="0.8" />
              <ellipse cx="10" cy="7.5" rx="7" ry="2.5" fill="#fbbf24" />
              <ellipse cx="10" cy="5" rx="7" ry="2.5" fill="#f59e0b" stroke="#78350f" strokeWidth="0.8" />
              <ellipse cx="10" cy="4" rx="7" ry="2.5" fill="#fef08a" />
            </svg>
            <span className="hud-label">CREDITS</span>
          </div>
          <div className="hud-value credits-neon-green" id="credits-val">
            {credits.toLocaleString()}
          </div>
        </div>

        <div className="hud-capsule-divider" />

        {/* Bet Stat */}
        <div className="hud-capsule-col">
          <div className="hud-col-header">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="hud-icon-svg">
              <polygon
                points="12,2 15,9 22,9.5 17,14.5 18.5,22 12,18 5.5,22 7,14.5 2,9.5 9,9"
                fill="#facc15"
                stroke="#b45309"
                strokeWidth="1.2"
              />
            </svg>
            <span className="hud-label">BET</span>
          </div>
          <div className="hud-value bet-cyan-blue" id="bet-val">
            {bet.toLocaleString()}
          </div>
        </div>

        <div className="hud-capsule-divider" />

        {/* Win Stat */}
        <div className="hud-capsule-col">
          <div className="hud-col-header">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="hud-icon-svg">
              <path
                d="M6 3H18V10C18 13.3 15.3 16 12 16C8.7 16 6 13.3 6 10V3Z"
                fill="#facc15"
                stroke="#b45309"
                strokeWidth="1.2"
              />
              <path d="M6 5H3C2.4 5 2 5.4 2 6C2 8.5 3.5 10.5 5.5 10.9" stroke="#b45309" strokeWidth="1.2" />
              <path d="M18 5H21C21.6 5 22 5.4 22 6C22 8.5 20.5 10.5 18.5 10.9" stroke="#b45309" strokeWidth="1.2" />
              <path d="M12 16V19" stroke="#b45309" strokeWidth="1.5" />
              <path d="M8 20H16" stroke="#b45309" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span className="hud-label">WIN</span>
          </div>
          <div className="hud-value win-gold-yellow" id="win-val">
            {win.toLocaleString()}
          </div>
        </div>
      </div>

      {/* 2. Quick Control Pill Buttons */}
      <div className="hud-pill-toolbar">
        <button
          type="button"
          className="hud-pill-btn"
          id="btn-bet-down"
          onClick={handleBetDown}
          disabled={disabled || bet <= 1}
          title="Decrease Bet by 5"
        >
          Bet -5
        </button>

        <button
          type="button"
          className="hud-pill-btn"
          id="btn-bet-up"
          onClick={handleBetUp}
          disabled={disabled || bet >= credits}
          title="Increase Bet by 5"
        >
          Bet +5
        </button>

        <button
          type="button"
          className="hud-pill-btn"
          id="btn-max-bet"
          onClick={handleMaxBet}
          disabled={disabled || credits <= 0}
          title="Place Maximum Bet"
        >
          Max Bet
        </button>

        <button
          type="button"
          className={`hud-pill-btn ${autoSpin ? 'pill-active-auto' : ''}`}
          id="btn-auto-spin"
          onClick={onToggleAutoSpin}
          title="Toggle Auto Spin"
        >
          ⚙ Auto: {autoSpin ? 'ON' : 'OFF'}
        </button>

        <button
          type="button"
          className={`hud-pill-btn ${soundEnabled ? 'pill-active-sound' : ''}`}
          id="btn-sound"
          onClick={onToggleSound}
          title="Toggle Game Audio"
        >
          {soundEnabled ? '🔊 Sound: ON' : '🔇 Sound: OFF'}
        </button>
      </div>
    </div>
  );
};
