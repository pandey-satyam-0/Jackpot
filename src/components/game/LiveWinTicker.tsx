import React, { useEffect, useState } from 'react';
import { supabaseService } from '../../services/supabase';

export const LiveWinTicker: React.FC = () => {
  const [announcement, setAnnouncement] = useState<string>(
    ': to Vegas Jackpot! Place your bet and spin for the Grand Jackpot!'
  );

  useEffect(() => {
    const unsubscribe = supabaseService.subscribeLiveWins(event => {
      if (event.isJackpot) {
        setAnnouncement(`: 🌟 GRAND JACKPOT! ${event.username} struck 7-7-7 and won ${event.winAmount.toLocaleString()} credits!`);
      } else {
        setAnnouncement(`: 🔥 ${event.username} just won ${event.winAmount.toLocaleString()} credits! Place your bet and spin!`);
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  return (
    <div className="top-live-banner" id="live-ticker-bar">
      <div className="live-casino-pill">
        <span className="live-dot" />
        <span className="live-casino-text">LIVE CASINO</span>
      </div>

      <div className="banner-divider" />

      <div className="banner-message-wrap">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="megaphone-icon-svg" style={{ flexShrink: 0 }}>
          <path d="M11 5L6 9H2V15H6L11 19V5Z" fill="#ffd700" stroke="#b45309" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M15 8C16.5 9.5 16.5 14.5 15 16" stroke="#ffd700" strokeWidth="2" strokeLinecap="round" />
          <path d="M18.5 5.5C21 8 21 16 18.5 18.5" stroke="#ffd700" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="banner-text" id="ticker-msg">{announcement}</span>
      </div>
    </div>
  );
};
