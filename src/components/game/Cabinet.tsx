import React from 'react';
import { SymbolData } from '../../services/symbols';
import { ReelColumn } from './ReelColumn';
import { SlotLever } from './SlotLever';
import { slotAudio } from '../../services/audio';

interface CabinetProps {
  reels: SymbolData[];
  isSpinning: boolean;
  isWinning: boolean;
  disabled?: boolean;
  onSpin: () => void;
}

export const Cabinet: React.FC<CabinetProps> = ({
  reels,
  isSpinning,
  isWinning,
  disabled,
  onSpin
}) => {
  const handleSpinClick = () => {
    if (disabled || isSpinning) return;
    slotAudio.playButtonClick();
    onSpin();
  };

  return (
    <div className="machine-stage">
      <div className="cabinet" id="slot-cabinet">
        {/* TOP MODULE: Golden Jackpot Header */}
        <header className={`cabinet-header gold-bezel ${isWinning ? 'jackpot-win' : ''}`}>
          <div className="jackpot-marquee">
            <span className="jackpot-text">JACKPOT</span>
          </div>
        </header>

        {/* CENTER MODULE: Reel Display Window + Payline */}
        <main className="cabinet-body gold-bezel">
          <div className="payline-pointer left" title="Payline Target"></div>
          <div className="payline-pointer right" title="Payline Target"></div>

          <div className="reel-window" id="reel-window">
            <div className="payline-guide"></div>
            <div className="reel-gloss"></div>

            {reels.map((symbol, idx) => (
              <ReelColumn
                key={idx}
                reelIndex={idx}
                currentSymbol={symbol}
                isSpinning={isSpinning}
                isWinner={isWinning}
              />
            ))}
          </div>
        </main>

        {/* Mechanical Lever Mounted on the Right */}
        <SlotLever onPull={onSpin} disabled={disabled || isSpinning} />

        {/* BOTTOM MODULE: Control Deck & Big SPIN Button */}
        <footer className="cabinet-footer gold-bezel">
          <div className="spin-button-container">
            <button
              type="button"
              className="spin-button"
              id="spin-btn"
              onClick={handleSpinClick}
              disabled={disabled || isSpinning}
              aria-label="Spin the Reels"
            >
              <span>{isSpinning ? 'SPINNING...' : 'SPIN'}</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
