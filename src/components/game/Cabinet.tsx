import React from 'react';
import { SymbolData } from '../../services/symbols';
import { ReelColumn } from './ReelColumn';
import { slotAudio } from '../../services/audio';

interface CabinetProps {
  reelsGrid: [SymbolData, SymbolData, SymbolData][];
  isSpinning: boolean;
  isWinning: boolean;
  disabled?: boolean;
  onSpin: () => void;
}

export const Cabinet: React.FC<CabinetProps> = ({
  reelsGrid,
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
    <div className="cabinet-wrapper" id="slot-cabinet">
      {/* 1. Golden 5-Point Royal Crown atop the Arched Jackpot Marquee Header */}
      <div className={`jackpot-marquee-container ${isWinning ? 'jackpot-glow-active' : ''}`}>
        <svg viewBox="0 -6 340 142" className="marquee-crown-svg" width="100%" height="auto">
          <defs>
            {/* Metallic Gold Gradients */}
            <linearGradient id="mGoldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fff9c2" />
              <stop offset="25%" stopColor="#fcd34d" />
              <stop offset="60%" stopColor="#d97706" />
              <stop offset="85%" stopColor="#92400e" />
              <stop offset="100%" stopColor="#451a03" />
            </linearGradient>

            <linearGradient id="mGoldBevel" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fffbeb" />
              <stop offset="40%" stopColor="#fbbf24" />
              <stop offset="80%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>

            <linearGradient id="textGoldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="20%" stopColor="#fffbeb" />
              <stop offset="48%" stopColor="#fde047" />
              <stop offset="78%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>

            <linearGradient id="mRedPlate" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#f43f5e" />
              <stop offset="30%" stopColor="#dc2626" />
              <stop offset="70%" stopColor="#991b1b" />
              <stop offset="100%" stopColor="#450a0a" />
            </linearGradient>

            <radialGradient id="rubyGem" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fca5a5" />
              <stop offset="45%" stopColor="#dc2626" />
              <stop offset="90%" stopColor="#7f1d1d" />
              <stop offset="100%" stopColor="#450000" />
            </radialGradient>

            <filter id="bulbGlowFilter" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="1.8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter id="mDropShadow" x="-10%" y="-10%" width="120%" height="130%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000000" floodOpacity="0.85" />
            </filter>
          </defs>

          {/* Golden Royal 5-Point Crown Perched Tall Above Arch */}
          <g id="marquee-crown" filter="url(#mDropShadow)">
            {/* Crown Base Band */}
            <path
              d="M 118 48 C 142 53, 198 53, 222 48 L 220 57 C 196 62, 144 62, 120 57 Z"
              fill="url(#mGoldGrad)"
              stroke="#451a03"
              strokeWidth="1.2"
            />
            {/* Crown 5 Spikes */}
            <path
              d="M 120 48 L 114 20 L 140 33 L 170 6 L 200 33 L 226 20 L 220 48 C 198 52, 142 52, 120 48 Z"
              fill="url(#mGoldBevel)"
              stroke="#451a03"
              strokeWidth="1.2"
            />
            {/* 5 Pinnacle Rubies */}
            <circle cx="114" cy="19.5" r="4.5" fill="url(#rubyGem)" stroke="#fde047" strokeWidth="0.8" />
            <circle cx="140" cy="32.5" r="4.2" fill="url(#rubyGem)" stroke="#fde047" strokeWidth="0.8" />
            <circle cx="170" cy="6" r="7.5" fill="url(#rubyGem)" stroke="#fde047" strokeWidth="1" />
            <circle cx="200" cy="32.5" r="4.2" fill="url(#rubyGem)" stroke="#fde047" strokeWidth="0.8" />
            <circle cx="226" cy="19.5" r="4.5" fill="url(#rubyGem)" stroke="#fde047" strokeWidth="0.8" />
            {/* Base Band Jewels */}
            <circle cx="140" cy="53" r="2.5" fill="#38bdf8" stroke="#0369a1" strokeWidth="0.6" />
            <polygon points="170,49 174,53 170,57 166,53" fill="url(#rubyGem)" stroke="#450000" strokeWidth="0.6" />
            <circle cx="200" cy="53" r="2.5" fill="#38bdf8" stroke="#0369a1" strokeWidth="0.6" />
          </g>

          {/* Arched Marquee Outer Golden Frame */}
          <g id="marquee-frame" filter="url(#mDropShadow)">
            {/* Golden Outer Casing */}
            <path
              d="M 28 132 C 28 102, 36 78, 44 68 C 85 44, 130 40, 170 40 C 210 40, 255 44, 296 68 C 304 78, 312 102, 312 132 Z"
              fill="url(#mGoldGrad)"
              stroke="#381a02"
              strokeWidth="2.2"
            />
            {/* Inner Golden Rim Bevel */}
            <path
              d="M 36 130 C 36 104, 42 82, 50 74 C 88 50, 130 46, 170 46 C 210 46, 252 50, 290 74 C 298 82, 304 104, 304 130 Z"
              fill="url(#mGoldBevel)"
              stroke="#542c03"
              strokeWidth="1"
            />

            {/* Glowing Golden Round Bulbs Along the Upper Arch */}
            <g className="marquee-svg-bulbs" filter="url(#bulbGlowFilter)">
              {[
                { cx: 48, cy: 77 },
                { cx: 65, cy: 66 },
                { cx: 85, cy: 57 },
                { cx: 107, cy: 50 },
                { cx: 130, cy: 46 },
                { cx: 153, cy: 44 },
                { cx: 170, cy: 43 },
                { cx: 187, cy: 44 },
                { cx: 210, cy: 46 },
                { cx: 233, cy: 50 },
                { cx: 255, cy: 57 },
                { cx: 275, cy: 66 },
                { cx: 292, cy: 77 },
                { cx: 304, cy: 95 },
                { cx: 304, cy: 116 },
                { cx: 36, cy: 95 },
                { cx: 36, cy: 116 }
              ].map((pt, idx) => (
                <g key={idx}>
                  <circle cx={pt.cx} cy={pt.cy} r="5" fill="rgba(255, 235, 120, 0.45)" />
                  <circle cx={pt.cx} cy={pt.cy} r="3" fill="#ffffff" stroke="#facc15" strokeWidth="0.8" />
                </g>
              ))}
            </g>

            {/* Inner Crimson Red Glossy Arched Plate */}
            <path
              d="M 46 128 C 46 106, 52 88, 60 80 C 94 58, 132 54, 170 54 C 208 54, 246 58, 280 80 C 288 88, 294 106, 294 128 Z"
              fill="url(#mRedPlate)"
              stroke="#fef08a"
              strokeWidth="1.8"
            />
            {/* Specular curved reflection on red plate */}
            <path
              d="M 52 92 C 60 80, 94 60, 170 60 C 246 60, 280 80, 288 92 C 248 74, 185 72, 52 92 Z"
              fill="#ffffff"
              opacity="0.32"
            />

            {/* Embossed 3D Golden JACKPOT Text */}
            <text
              x="170"
              y="110"
              textAnchor="middle"
              fontFamily="'Arial Black', Impact, sans-serif"
              fontSize="34"
              fontWeight="900"
              letterSpacing="3.5"
              fill="#450a0a"
            >
              JACKPOT
            </text>
            <text
              x="170"
              y="107"
              textAnchor="middle"
              fontFamily="'Arial Black', Impact, sans-serif"
              fontSize="34"
              fontWeight="900"
              letterSpacing="3.5"
              fill="url(#textGoldGrad)"
              stroke="#542c03"
              strokeWidth="0.8"
            >
              JACKPOT
            </text>
          </g>
        </svg>
      </div>

      {/* 3. Slot Machine Body & Flared Base */}
      <div className="cabinet-body-group">
        {/* Flared Dark Metallic Base Plate Sitting Flush on Pedestal */}
        <div className="cabinet-flared-base" />

        {/* Golden Reel Housing Frame */}
        <div className="cabinet-main-frame">
          {/* Perimeter Light Bulbs on Golden Frame */}
          <div className="frame-bulbs-track">
            {/* Top bulbs */}
            <div className="bulbs-row bulbs-top">
              {[...Array(16)].map((_, i) => (
                <span key={`bt-${i}`} className="frame-bulb" />
              ))}
            </div>
            {/* Left bulbs */}
            <div className="bulbs-col bulbs-left">
              {[...Array(8)].map((_, i) => (
                <span key={`bl-${i}`} className="frame-bulb" />
              ))}
            </div>
            {/* Right bulbs */}
            <div className="bulbs-col bulbs-right">
              {[...Array(8)].map((_, i) => (
                <span key={`br-${i}`} className="frame-bulb" />
              ))}
            </div>
            {/* Bottom bulbs */}
            <div className="bulbs-row bulbs-bottom">
              {[...Array(16)].map((_, i) => (
                <span key={`bb-${i}`} className="frame-bulb" />
              ))}
            </div>
          </div>

          {/* Left & Right Payline Pointer Triangles */}
          <div className="payline-arrow arrow-left" title="Payline Marker" />
          <div className="payline-arrow arrow-right" title="Payline Marker" />

          {/* White Drum Reel Window (3 Columns x 3 Rows) */}
          <div className="reels-window-glass" id="reel-window">
            {/* Top and Bottom Barrel Cylinder Shadows */}
            <div className="drum-shadow-top" />
            <div className="drum-shadow-bottom" />
            <div className="center-payline-bar" />

            {/* 3 Reels Columns */}
            <div className="reels-track-grid">
              {reelsGrid.map((columnSymbols, colIdx) => (
                <ReelColumn
                  key={colIdx}
                  reelIndex={colIdx}
                  symbols={columnSymbols}
                  isSpinning={isSpinning}
                  isWinner={isWinning}
                />
              ))}
            </div>
          </div>
        </div>

        {/* 4. Big Crimson Red 3D SPIN Button */}
        <div className="spin-button-pedestal-anchor">
          <button
            type="button"
            className={`big-spin-button ${isSpinning ? 'spinning-press' : ''}`}
            id="spin-btn"
            onClick={handleSpinClick}
            disabled={disabled || isSpinning}
            aria-label="Spin the Reels"
          >
            <span className="spin-play-triangle">▶</span>
            <span className="spin-label-text">
              {isSpinning ? 'SPINNING...' : 'SPIN'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
