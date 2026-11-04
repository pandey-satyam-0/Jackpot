import React from 'react';
import { SymbolData } from '../../services/symbols';

interface ReelColumnProps {
  reelIndex: number;
  currentSymbol: SymbolData;
  isSpinning: boolean;
  isWinner: boolean;
}

export const ReelColumn: React.FC<ReelColumnProps> = ({
  reelIndex,
  currentSymbol,
  isSpinning,
  isWinner
}) => {
  return (
    <div
      className={`reel-track-column ${isSpinning ? 'spinning' : ''} ${isWinner ? 'winner-column' : ''}`}
      data-reel-index={reelIndex}
      title={`Reel ${reelIndex + 1}`}
    >
      <div
        className="reel-strip"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          filter: isSpinning ? 'blur(1.5px)' : 'none',
          transition: isSpinning ? 'none' : 'filter 0.15s ease'
        }}
      >
        <div
          className={`symbol-cell ${isWinner ? 'symbol-win-highlight' : ''}`}
          dangerouslySetInnerHTML={{ __html: currentSymbol.svg }}
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        />
      </div>
    </div>
  );
};
