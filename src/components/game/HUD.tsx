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
            <img src="/icons/flaticon/coins.png" alt="Credits" className="hud-flaticon-icon" draggable={false} />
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
            <img src="/icons/flaticon/star.png" alt="Bet" className="hud-flaticon-icon" draggable={false} />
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
            <img src="/icons/flaticon/trophy.png" alt="Win" className="hud-flaticon-icon" draggable={false} />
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
