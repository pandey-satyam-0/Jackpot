// Beautiful SVG vector symbols matching the authentic slot machine aesthetic
const SYMBOLS = [
  {
    id: 'seven',
    name: 'Lucky 7',
    payout: 500, // Grand jackpot multiplier
    svg: `
      <svg viewBox="0 0 100 100" class="symbol-svg symbol-seven">
        <defs>
          <linearGradient id="sevenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ff4b4b"/>
            <stop offset="35%" stop-color="#dc2626"/>
            <stop offset="70%" stop-color="#991b1b"/>
            <stop offset="100%" stop-color="#7f1d1d"/>
          </linearGradient>
          <filter id="sevenShadow" x="-20%" y="-20%" width="150%" height="150%">
            <feDropShadow dx="2" dy="4" stdDeviation="2" flood-color="#000000" flood-opacity="0.6"/>
          </filter>
          <linearGradient id="sevenBevel" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.8"/>
            <stop offset="50%" stop-color="#ffffff" stop-opacity="0"/>
            <stop offset="100%" stop-color="#000000" stop-opacity="0.5"/>
          </linearGradient>
        </defs>
        <!-- Outer Dark Shadow/Border -->
        <path d="M 22 20 L 78 20 C 82 20, 84 23, 82 27 L 48 84 C 46 87, 42 88, 38 88 L 30 88 C 26 88, 24 85, 26 81 L 58 29 L 22 29 C 18 29, 16 26, 17 22 Z"
              fill="#1e1e1e" filter="url(#sevenShadow)" />
        <!-- White Inner Border Outline -->
        <path d="M 24 22 L 76 22 C 78 22, 79 24, 78 26 L 46 82 C 45 84, 43 85, 40 85 L 32 85 C 30 85, 29 83, 30 81 L 60 27 L 24 27 Z"
              fill="#ffffff" />
        <!-- Red Core Body -->
        <path d="M 26 24 L 74 24 L 44 80 L 34 80 L 62 26 L 26 26 Z"
              fill="url(#sevenGrad)" />
        <!-- 3D Glaze Bevel Overlay -->
        <path d="M 26 24 L 74 24 L 62 26 L 26 26 Z"
              fill="url(#sevenBevel)" opacity="0.6" />
        <!-- Diagonal Highlight Stripe -->
        <path d="M 52 42 L 58 32 L 68 32 L 48 64 L 43 64 Z"
              fill="#ffffff" opacity="0.4" />
      </svg>
    `
  },
  {
    id: 'cherry',
    name: 'Cherry',
    payout: 80,
    svg: `
      <svg viewBox="0 0 100 100" class="symbol-svg symbol-cherry">
        <defs>
          <radialGradient id="cherryRed" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#ff6b6b"/>
            <stop offset="40%" stop-color="#e11d48"/>
            <stop offset="85%" stop-color="#881337"/>
            <stop offset="100%" stop-color="#4c0519"/>
          </radialGradient>
          <linearGradient id="stemGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#4ade80"/>
            <stop offset="100%" stop-color="#15803d"/>
          </linearGradient>
        </defs>
        <!-- Stems -->
        <path d="M 50 18 Q 40 38 32 58" fill="none" stroke="#22c55e" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M 50 18 Q 62 38 68 58" fill="none" stroke="#16a34a" stroke-width="4.5" stroke-linecap="round"/>
        <!-- Leaf -->
        <path d="M 50 18 Q 66 12 74 24 Q 60 28 50 18 Z" fill="url(#stemGrad)" stroke="#14532d" stroke-width="1"/>
        <!-- Left Cherry -->
        <circle cx="32" cy="65" r="19" fill="url(#cherryRed)" stroke="#4c0519" stroke-width="2"/>
        <ellipse cx="27" cy="58" rx="6" ry="3.5" transform="rotate(-30 27 58)" fill="#ffffff" opacity="0.75"/>
        <!-- Right Cherry -->
        <circle cx="68" cy="65" r="19" fill="url(#cherryRed)" stroke="#4c0519" stroke-width="2"/>
        <ellipse cx="63" cy="58" rx="6" ry="3.5" transform="rotate(-30 63 58)" fill="#ffffff" opacity="0.75"/>
      </svg>
    `
  },
  {
    id: 'grapes',
    name: 'Grapes',
    payout: 100,
    svg: `
      <svg viewBox="0 0 100 100" class="symbol-svg symbol-grapes">
        <defs>
          <radialGradient id="grapePurple" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#c084fc"/>
            <stop offset="50%" stop-color="#7e22ce"/>
            <stop offset="100%" stop-color="#3b0764"/>
          </radialGradient>
        </defs>
        <!-- Stem & Tendril -->
        <path d="M 50 15 Q 46 28 48 35" fill="none" stroke="#65a30d" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M 50 20 Q 64 16 68 26" fill="none" stroke="#4d7c0f" stroke-width="3" stroke-linecap="round"/>
        <!-- Vine Leaf -->
        <path d="M 48 24 Q 32 18 28 32 Q 40 34 48 26 Z" fill="#84cc16" stroke="#365314" stroke-width="1.5"/>
        <!-- Row 1 Grapes (Top - 3) -->
        <circle cx="36" cy="42" r="11" fill="url(#grapePurple)" stroke="#2e1065" stroke-width="1.5"/>
        <circle cx="53" cy="40" r="11" fill="url(#grapePurple)" stroke="#2e1065" stroke-width="1.5"/>
        <circle cx="68" cy="44" r="10.5" fill="url(#grapePurple)" stroke="#2e1065" stroke-width="1.5"/>
        <!-- Row 2 Grapes (Middle - 3) -->
        <circle cx="28" cy="58" r="11" fill="url(#grapePurple)" stroke="#2e1065" stroke-width="1.5"/>
        <circle cx="46" cy="56" r="11.5" fill="url(#grapePurple)" stroke="#2e1065" stroke-width="1.5"/>
        <circle cx="64" cy="58" r="11" fill="url(#grapePurple)" stroke="#2e1065" stroke-width="1.5"/>
        <!-- Row 3 Grapes (Lower - 2) -->
        <circle cx="38" cy="72" r="10.5" fill="url(#grapePurple)" stroke="#2e1065" stroke-width="1.5"/>
        <circle cx="56" cy="72" r="10.5" fill="url(#grapePurple)" stroke="#2e1065" stroke-width="1.5"/>
        <!-- Bottom Grape (1) -->
        <circle cx="47" cy="85" r="9.5" fill="url(#grapePurple)" stroke="#2e1065" stroke-width="1.5"/>
        <!-- Highlights -->
        <ellipse cx="43" cy="53" rx="3" ry="1.5" fill="#fff" opacity="0.6"/>
        <ellipse cx="51" cy="38" rx="2.5" ry="1.2" fill="#fff" opacity="0.6"/>
        <ellipse cx="45" cy="82" rx="2" ry="1" fill="#fff" opacity="0.6"/>
      </svg>
    `
  },
  {
    id: 'lemon',
    name: 'Lemon',
    payout: 60,
    svg: `
      <svg viewBox="0 0 100 100" class="symbol-svg symbol-lemon">
        <defs>
          <radialGradient id="lemonYellow" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="45%" stop-color="#eab308"/>
            <stop offset="90%" stop-color="#ca8a04"/>
            <stop offset="100%" stop-color="#854d0e"/>
          </radialGradient>
        </defs>
        <!-- Leaf behind -->
        <path d="M 68 32 Q 85 24 88 40 Q 75 48 65 38 Z" fill="#22c55e" stroke="#15803d" stroke-width="2"/>
        <!-- Lemon Body -->
        <path d="M 20 54 Q 14 50 16 46 Q 30 24 55 25 Q 82 26 86 52 Q 88 56 84 58 Q 70 78 45 77 Q 22 75 20 54 Z"
              fill="url(#lemonYellow)" stroke="#713f12" stroke-width="2" />
        <!-- Pores & highlight texture -->
        <ellipse cx="46" cy="42" rx="14" ry="7" transform="rotate(-15 46 42)" fill="#ffffff" opacity="0.55" />
      </svg>
    `
  },
  {
    id: 'clover',
    name: 'Four Leaf Clover',
    payout: 150,
    svg: `
      <svg viewBox="0 0 100 100" class="symbol-svg symbol-clover">
        <defs>
          <radialGradient id="cloverGrad" cx="40%" cy="40%" r="65%">
            <stop offset="0%" stop-color="#86efac"/>
            <stop offset="45%" stop-color="#22c55e"/>
            <stop offset="85%" stop-color="#15803d"/>
            <stop offset="100%" stop-color="#052e16"/>
          </radialGradient>
        </defs>
        <!-- Stem -->
        <path d="M 50 50 Q 52 75 62 88" fill="none" stroke="#16a34a" stroke-width="4" stroke-linecap="round"/>
        <!-- Top Leaf -->
        <path d="M 50 50 C 35 34 32 18 45 15 C 50 14 50 20 50 20 C 50 20 50 14 55 15 C 68 18 65 34 50 50 Z"
              fill="url(#cloverGrad)" stroke="#052e16" stroke-width="1.5" />
        <!-- Bottom Leaf -->
        <path d="M 50 50 C 35 66 32 82 45 85 C 50 86 50 80 50 80 C 50 80 50 86 55 85 C 68 82 65 66 50 50 Z"
              fill="url(#cloverGrad)" stroke="#052e16" stroke-width="1.5" />
        <!-- Left Leaf -->
        <path d="M 50 50 C 34 35 18 32 15 45 C 14 50 20 50 20 50 C 20 50 14 50 15 55 C 18 68 34 65 50 50 Z"
              fill="url(#cloverGrad)" stroke="#052e16" stroke-width="1.5" />
        <!-- Right Leaf -->
        <path d="M 50 50 C 66 35 82 32 85 45 C 86 50 80 50 80 50 C 80 50 86 50 85 55 C 82 68 66 65 50 50 Z"
              fill="url(#cloverGrad)" stroke="#052e16" stroke-width="1.5" />
        <circle cx="50" cy="50" r="4" fill="#14532d"/>
      </svg>
    `
  },
  {
    id: 'orange',
    name: 'Orange',
    payout: 70,
    svg: `
      <svg viewBox="0 0 100 100" class="symbol-svg symbol-orange">
        <defs>
          <radialGradient id="orangeGrad" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#fdba74"/>
            <stop offset="45%" stop-color="#f97316"/>
            <stop offset="85%" stop-color="#c2410c"/>
            <stop offset="100%" stop-color="#7c2d12"/>
          </radialGradient>
        </defs>
        <!-- Leaf and Twig -->
        <path d="M 50 24 Q 48 15 52 12" fill="none" stroke="#78350f" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M 52 18 Q 68 12 72 24 Q 60 26 52 18 Z" fill="#4ade80" stroke="#15803d" stroke-width="1.5"/>
        <!-- Orange Circle -->
        <circle cx="50" cy="56" r="32" fill="url(#orangeGrad)" stroke="#7c2d12" stroke-width="2.5"/>
        <!-- Highlight -->
        <ellipse cx="40" cy="44" rx="10" ry="5" transform="rotate(-35 40 44)" fill="#ffffff" opacity="0.6"/>
      </svg>
    `
  },
  {
    id: 'bell',
    name: 'Golden Bell',
    payout: 200,
    svg: `
      <svg viewBox="0 0 100 100" class="symbol-svg symbol-bell">
        <defs>
          <linearGradient id="bellGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="40%" stop-color="#eab308"/>
            <stop offset="80%" stop-color="#ca8a04"/>
            <stop offset="100%" stop-color="#713f12"/>
          </linearGradient>
        </defs>
        <!-- Top ring -->
        <rect x="44" y="14" width="12" height="10" rx="4" fill="#a16207" stroke="#713f12" stroke-width="1.5"/>
        <!-- Bell Body -->
        <path d="M 50 22 C 34 22 30 52 24 68 C 22 74 20 78 40 78 L 60 78 C 80 78 78 74 76 68 C 70 52 66 22 50 22 Z"
              fill="url(#bellGold)" stroke="#713f12" stroke-width="2.5" />
        <!-- Bottom Lip -->
        <ellipse cx="50" cy="78" rx="30" ry="6" fill="#ca8a04" stroke="#713f12" stroke-width="2.5" />
        <!-- Clapper -->
        <circle cx="50" cy="85" r="7.5" fill="#854d0e" stroke="#451a03" stroke-width="2"/>
        <!-- Shiny highlight -->
        <path d="M 38 32 C 34 44 32 58 29 68" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.65"/>
      </svg>
    `
  },
  {
    id: 'diamond',
    name: 'Diamond',
    payout: 300,
    svg: `
      <svg viewBox="0 0 100 100" class="symbol-svg symbol-diamond">
        <defs>
          <linearGradient id="gemGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#a5f3fc"/>
            <stop offset="45%" stop-color="#38bdf8"/>
            <stop offset="85%" stop-color="#0284c7"/>
            <stop offset="100%" stop-color="#0c4a6e"/>
          </linearGradient>
        </defs>
        <!-- Diamond Shape -->
        <polygon points="50,15 85,38 50,85 15,38" fill="url(#gemGrad)" stroke="#082f49" stroke-width="2.5"/>
        <!-- Facets -->
        <polygon points="32,38 50,15 68,38" fill="#e0f2fe" opacity="0.8"/>
        <polygon points="15,38 32,38 50,85" fill="#38bdf8" opacity="0.9"/>
        <polygon points="85,38 68,38 50,85" fill="#0369a1" opacity="0.9"/>
        <polygon points="32,38 68,38 50,85" fill="#0284c7" opacity="0.95"/>
        <!-- Sparkle point -->
        <circle cx="36" cy="34" r="2.5" fill="#ffffff"/>
      </svg>
    `
  }
];
