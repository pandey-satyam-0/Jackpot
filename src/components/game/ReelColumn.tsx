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

  const renderSymbol = (sym: SymbolData) => {
    if (sym.imageUrl) {
      return (
        <img
          src={sym.imageUrl}
          alt={sym.name}
          className="symbol-img"
          draggable={false}
          loading="eager"
        />
      );
    }
    return <div dangerouslySetInnerHTML={{ __html: sym.svg }} />;
  };

  return (
    <div
      className={`reel-column ${isSpinning ? 'is-spinning' : ''} ${isWinner ? 'is-winner' : ''}`}
      data-reel-index={reelIndex}
      title={`Reel ${reelIndex + 1}`}
    >
      <div className="reel-drum">
        {/* Top Row Symbol */}
        <div className="reel-cell cell-top">
          <div className="symbol-wrap">
            {renderSymbol(topSymbol)}
          </div>
        </div>

        {/* Center Payline Row Symbol */}
        <div className={`reel-cell cell-center ${isWinner ? 'win-payline-highlight' : ''}`}>
          <div className="symbol-wrap">
            {renderSymbol(centerSymbol)}
          </div>
        </div>

        {/* Bottom Row Symbol */}
        <div className="reel-cell cell-bottom">
          <div className="symbol-wrap">
            {renderSymbol(bottomSymbol)}
          </div>
        </div>
      </div>
    </div>
  );
};
