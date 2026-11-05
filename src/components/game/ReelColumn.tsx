import React from 'react';
import { SymbolData } from '../../services/symbols';

interface ReelColumnProps {
  reelIndex: number;
  symbols: [SymbolData, SymbolData, SymbolData];
  isSpinning: boolean;
  isWinner: boolean;
}

export const ReelColumn: React.FC<ReelColumnProps> = ({
  reelIndex,
  symbols,
  isSpinning,
  isWinner
}) => {
  const [topSymbol, centerSymbol, bottomSymbol] = symbols;

  return (
    <div
      className={`reel-column ${isSpinning ? 'is-spinning' : ''} ${isWinner ? 'is-winner' : ''}`}
      data-reel-index={reelIndex}
      title={`Reel ${reelIndex + 1}`}
    >
      <div className="reel-drum">
        {/* Top Row Symbol */}
        <div className="reel-cell cell-top">
          <div
            className="symbol-wrap"
            dangerouslySetInnerHTML={{ __html: topSymbol.svg }}
          />
        </div>

        {/* Center Payline Row Symbol */}
        <div className={`reel-cell cell-center ${isWinner ? 'win-payline-highlight' : ''}`}>
          <div
            className="symbol-wrap"
            dangerouslySetInnerHTML={{ __html: centerSymbol.svg }}
          />
        </div>

        {/* Bottom Row Symbol */}
        <div className="reel-cell cell-bottom">
          <div
            className="symbol-wrap"
            dangerouslySetInnerHTML={{ __html: bottomSymbol.svg }}
          />
        </div>
      </div>
    </div>
  );
};
