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
    <>
      {/* HUD Dashboard */}
      <div className="hud-panel">
        <div className="hud-item">
          <span className="hud-label">CREDITS</span>
          <span className="hud-val" id="credits-val">
            {credits.toLocaleString()}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">BET</span>
          <span className="hud-val" id="bet-val">
            {bet.toLocaleString()}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">WIN</span>
          <span className="hud-val" id="win-val" style={{ color: win > 0 ? '#4ade80' : undefined }}>
            {win.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Quick Controls Toolbar */}
      <div className="controls-bar">
        <button
          type="button"
          className="btn-pill"
          id="btn-bet-down"
          onClick={handleBetDown}
          disabled={disabled || bet <= 1}
          title="Decrease Bet"
        >
          Bet -5
        </button>
        <button
          type="button"
          className="btn-pill"
          id="btn-bet-up"
          onClick={handleBetUp}
          disabled={disabled || bet >= credits}
          title="Increase Bet"
        >
          Bet +5
        </button>
        <button
          type="button"
          className="btn-pill"
          id="btn-max-bet"
          onClick={handleMaxBet}
          disabled={disabled || credits <= 0}
          title="Max Bet"
        >
          Max Bet
        </button>
        <button
          type="button"
          className={`btn-pill ${autoSpin ? 'active' : ''}`}
          id="btn-auto-spin"
          onClick={onToggleAutoSpin}
          title="Auto Spin"
          style={{
            borderColor: autoSpin ? '#ef4444' : undefined,
            color: autoSpin ? '#ef4444' : undefined
          }}
        >
          Auto: {autoSpin ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          className="btn-pill"
          id="btn-sound"
          onClick={onToggleSound}
          title="Toggle Sound"
          style={{
            borderColor: soundEnabled ? '#55ff77' : '#666',
            color: soundEnabled ? '#55ff77' : '#888'
          }}
        >
          Sound: {soundEnabled ? 'ON' : 'OFF'}
        </button>
      </div>
    </>
  );
};
