import React, { useEffect, useState } from 'react';
import { supabaseService } from '../../services/supabase';

export const LiveWinTicker: React.FC = () => {
  const [message, setMessage] = useState<string>(
    '🔥 Welcome to Vegas Jackpot! Spin and hit 7-7-7 for the Grand Progressive Jackpot!'
  );

  useEffect(() => {
    const unsubscribe = supabaseService.subscribeLiveWins(event => {
      if (event.isJackpot) {
        setMessage(`🌟 GRAND JACKPOT! ${event.username} just struck 7-7-7 and won ${event.winAmount.toLocaleString()} credits! 🌟`);
      } else {
        setMessage(`🔥 REALTIME: ${event.username} won ${event.winAmount.toLocaleString()} credits!`);
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  return (
    <div className="live-ticker-bar" id="live-ticker-bar">
      <div className="ticker-badge">
        <span className="ticker-pulse"></span> LIVE CASINO
      </div>
      <div className="ticker-track">
        <span id="ticker-msg">{message}</span>
      </div>
    </div>
  );
};
