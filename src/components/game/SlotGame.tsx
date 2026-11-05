import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Player } from '../../types';
import { SYMBOLS, SymbolData, getRandomSymbol, evaluateSpin } from '../../services/symbols';
import { slotAudio } from '../../services/audio';
import { loadSavedPlayer, savePlayerLocally, clearPlayerStorage, getSavedUsername } from '../../services/storage';
import { supabaseService } from '../../services/supabase';
import { CasinoScene } from './CasinoScene';
import { LiveWinTicker } from './LiveWinTicker';
import { VIPPlayerBar } from './VIPPlayerBar';
import { Cabinet } from './Cabinet';
import { HUD } from './HUD';
import { AuthModal } from './AuthModal';
import { LeaderboardModal } from './LeaderboardModal';
import { FxCanvas, FxCanvasRef } from './FxCanvas';
import '../../styles/game.css';

const SESSION_DURATION = 15 * 60; // 15 Minutes
const IDLE_TIMEOUT_MS = 5 * 60 * 1000; // 5 Minutes

// Helper to look up symbol by id
const getSym = (id: string): SymbolData => {
  return SYMBOLS.find(s => s.id === id) || SYMBOLS[0];
};

export const SlotGame: React.FC = () => {
  const [player, setPlayer] = useState<Player>(loadSavedPlayer);

  // 3 Reels x 3 Rows visible Grid matching the reference screenshot!
  // Reel 0: Grapes, 7, Clover
  // Reel 1: Cherry, 7, Lemon
  // Reel 2: Orange, 7, Cherry
  const [reelsGrid, setReelsGrid] = useState<[SymbolData, SymbolData, SymbolData][]>([
    [getSym('grapes'), getSym('seven'), getSym('clover')],
    [getSym('cherry'), getSym('seven'), getSym('lemon')],
    [getSym('orange'), getSym('seven'), getSym('cherry')]
  ]);

  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [lastWin, setLastWin] = useState<number>(0);
  const [isJackpotWin, setIsJackpotWin] = useState<boolean>(false);
  const [autoSpin, setAutoSpin] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Modals & Banner
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [leaderboardOpen, setLeaderboardOpen] = useState<boolean>(false);
  const [banner, setBanner] = useState<{ title: string; subtitle: string; show: boolean }>({
    title: '',
    subtitle: '',
    show: false
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // 15-Minute Session Timer
  const [sessionSeconds, setSessionSeconds] = useState<number>(SESSION_DURATION);
  const lastActivityRef = useRef<number>(Date.now());
  const fxCanvasRef = useRef<FxCanvasRef | null>(null);
  const autoSpinRef = useRef<boolean>(false);
  autoSpinRef.current = autoSpin;

  // Show Toast
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  }, []);

  // Show Win Banner
  const showWinBanner = useCallback((title: string, subtitle: string, duration = 3000) => {
    setBanner({ title, subtitle, show: true });
    setTimeout(() => {
      setBanner(b => ({ ...b, show: false }));
    }, duration);
  }, []);

  // Update Activity
  const touchActivity = useCallback(() => {
    lastActivityRef.current = Date.now();
  }, []);

  // Set body class for 100vh game layout
  useEffect(() => {
    document.body.classList.add('game-mode');
    document.body.classList.remove('admin-mode');
    return () => {
      document.body.classList.remove('game-mode');
    };
  }, []);

  // Realtime Player Recharge Subscription from Admin Panel
  useEffect(() => {
    if (!player.name) return;
    const unsub = supabaseService.subscribePlayerCredits(player.name, newCredits => {
      setPlayer(prev => {
        const diff = newCredits - prev.credits;
        if (diff > 0) {
          slotAudio.playSmallWin();
          fxCanvasRef.current?.spawnCoins(25);
          showWinBanner('ADMIN REFILL!', `+${diff.toLocaleString()} CREDITS LOADED LIVE`);
        }
        const updated = { ...prev, credits: newCredits };
        savePlayerLocally(updated);
        return updated;
      });
    });

    return () => unsub();
  }, [player.name, showWinBanner]);

  // Session Expiration Countdown & Inactivity Engine
  useEffect(() => {
    if (!player.name || !player.sessionCode) return;

    const timer = setInterval(() => {
      setSessionSeconds(prev => {
        if (Date.now() - lastActivityRef.current > IDLE_TIMEOUT_MS) {
          handleSessionExpire('Session timed out due to 5 minutes of inactivity.');
          return SESSION_DURATION;
        }

        if (prev <= 1) {
          handleSessionExpire('Your 15-minute game session has completed.');
          return SESSION_DURATION;
        }

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [player.name, player.sessionCode]);

  const handleSessionExpire = (reason: string) => {
    setAutoSpin(false);
    slotAudio.playLeverPull();
    showWinBanner('SESSION EXPIRED', 'RE-ENTER AUTH CODE TO CONTINUE', 3500);

    setPlayer(prev => {
      const updated = { ...prev, sessionCode: '' };
      savePlayerLocally(updated);
      supabaseService.syncPlayer(updated);
      return updated;
    });

    setTimeout(() => {
      setAuthTab('login');
      setAuthModalOpen(true);
      showToast(reason);
    }, 1200);
  };

  const handleLogout = () => {
    slotAudio.playButtonClick();
    if (!confirm(`Log out of @${player.name || 'player'} and switch accounts?`)) return;

    setAutoSpin(false);
    clearPlayerStorage();
    setPlayer({
      name: '',
      legalName: '',
      credits: 0,
      bet: 5,
      totalEarned: 0,
      highestWin: 0,
      spinsCount: 0,
      sessionCode: '',
      termsAccepted: true
    });
    setSessionSeconds(SESSION_DURATION);
    setAuthTab('login');
    setAuthModalOpen(true);
  };

  // Instant +500 Refill Action
  const handleRefill = () => {
    touchActivity();
    slotAudio.playSmallWin();
    fxCanvasRef.current?.spawnCoins(20);
    setPlayer(prev => {
      const nextCredits = prev.credits + 500;
      const updated = { ...prev, credits: nextCredits };
      savePlayerLocally(updated);
      supabaseService.syncPlayer(updated);
      return updated;
    });
    showToast('+500 Credits added!');
  };

  // Perform Spin
  const performSpin = useCallback(async () => {
    if (isSpinning) return;
    touchActivity();

    // Check credits
    if (player.credits < player.bet) {
      setAutoSpin(false);
      showWinBanner('OUT OF CREDITS!', 'CLICK +500 REFILL TO RELOAD', 3000);
      return;
    }

    // Deduct Bet
    const newCredits = player.credits - player.bet;
    const spinsCount = player.spinsCount + 1;
    setPlayer(p => {
      const updated = { ...p, credits: newCredits, spinsCount };
      savePlayerLocally(updated);
      return updated;
    });

    setIsSpinning(true);
    setIsJackpotWin(false);
    setLastWin(0);

    // Reel Shuffling Visuals (all 3 reels roll)
    const shuffleInterval = setInterval(() => {
      setReelsGrid([
        [getRandomSymbol(), getRandomSymbol(), getRandomSymbol()],
        [getRandomSymbol(), getRandomSymbol(), getRandomSymbol()],
        [getRandomSymbol(), getRandomSymbol(), getRandomSymbol()]
      ]);
    }, 85);

    // Stop reels after 1.1s
    setTimeout(async () => {
      clearInterval(shuffleInterval);

      // Determine final outcome for the center payline row
      const center0 = getRandomSymbol();
      const center1 = getRandomSymbol();
      const center2 = getRandomSymbol();

      const finalGrid: [SymbolData, SymbolData, SymbolData][] = [
        [getRandomSymbol(), center0, getRandomSymbol()],
        [getRandomSymbol(), center1, getRandomSymbol()],
        [getRandomSymbol(), center2, getRandomSymbol()]
      ];

      setReelsGrid(finalGrid);
      setIsSpinning(false);
      slotAudio.playReelStop();

      // Evaluate center row
      const centerSymbols = [center0, center1, center2];
      const { winAmount, isJackpot } = evaluateSpin(centerSymbols, player.bet);

      if (winAmount > 0) {
        setLastWin(winAmount);
        setIsJackpotWin(isJackpot);

        if (isJackpot) {
          slotAudio.playJackpotFanfare();
          fxCanvasRef.current?.spawnCoins(65);
          showWinBanner('🌟 GRAND JACKPOT! 🌟', `+${winAmount.toLocaleString()} CREDITS!`, 5000);
        } else {
          slotAudio.playSmallWin();
          fxCanvasRef.current?.spawnCoins(25);
          showWinBanner('WINNER!', `+${winAmount.toLocaleString()} CREDITS`, 2500);
        }

        setPlayer(prev => {
          const updatedCredits = prev.credits + winAmount;
          const updatedEarned = prev.totalEarned + winAmount;
          const updatedHigh = Math.max(prev.highestWin, winAmount);
          const updated = {
            ...prev,
            credits: updatedCredits,
            totalEarned: updatedEarned,
            highestWin: updatedHigh
          };
          savePlayerLocally(updated);
          supabaseService.syncPlayer(updated);
          return updated;
        });
      }

      // Record Spin to Supabase Audit Log
      supabaseService.recordSpin({
        username: player.name || 'Guest',
        bet_amount: player.bet,
        win_amount: winAmount,
        reel_symbols: centerSymbols.map(s => s.id),
        is_jackpot: isJackpot
      });

      // Auto spin continuation
      if (autoSpinRef.current) {
        setTimeout(() => {
          if (autoSpinRef.current) {
            performSpin();
          }
        }, 1200);
      }
    }, 1100);
  }, [isSpinning, player.credits, player.bet, player.spinsCount, player.name, touchActivity, showWinBanner]);

  // Spacebar to Spin
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        slotAudio.playButtonClick();
        performSpin();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [performSpin]);

  // The active center payline symbols
  const centerRow = [reelsGrid[0][1], reelsGrid[1][1], reelsGrid[2][1]];

  return (
    <div className="slot-game-root">
      {/* 1. Realistic Casino Ballroom Background, Lighting, Dais, and Floating Coins */}
      <CasinoScene />
      <FxCanvas ref={fxCanvasRef} />

      {/* Floating Win Banner */}
      <div className={`win-banner-toast ${banner.show ? 'active' : ''}`} id="win-banner">
        <div className="win-banner-title">{banner.title}</div>
        <div className="win-banner-subtitle">{banner.subtitle}</div>
      </div>

      {/* Control Toast */}
      {toastMessage && (
        <div className="control-toast-pill">
          {toastMessage}
        </div>
      )}

      {/* 2. Main Game Vertical Centered Stack */}
      <main className="game-layout">
        {/* Top Live Casino Notification Capsule */}
        <LiveWinTicker />

        {/* VIP Player Header Bar */}
        <VIPPlayerBar
          player={player}
          sessionSecondsRemaining={sessionSeconds}
          onOpenLeaderboard={() => setLeaderboardOpen(true)}
          onLogout={handleLogout}
          onRefill={handleRefill}
        />

        {/* Slot Machine Cabinet & SPIN Button */}
        <Cabinet
          reelsGrid={reelsGrid}
          isSpinning={isSpinning}
          isWinning={isJackpotWin || lastWin > 0}
          disabled={false}
          onSpin={performSpin}
        />

        {/* Outcome Capsule Badge directly below SPIN button */}
        <div className="outcome-capsule-badge" id="output-display">
          <img src="/icons/flaticon/trophy.png" alt="Trophy" className="outcome-flaticon-icon" draggable={false} />
          <span className="outcome-text">
            Outcome: <strong className="outcome-strong">{centerRow[0].name} - {centerRow[1].name} - {centerRow[2].name}</strong>
          </span>
        </div>

        {/* HUD Dashboard & Player Controls */}
        <HUD
          credits={player.credits}
          bet={player.bet}
          win={lastWin}
          autoSpin={autoSpin}
          soundEnabled={soundEnabled}
          disabled={isSpinning}
          onBetChange={newBet => {
            touchActivity();
            setPlayer(p => {
              const updated = { ...p, bet: newBet };
              savePlayerLocally(updated);
              return updated;
            });
          }}
          onToggleAutoSpin={() => {
            touchActivity();
            slotAudio.playButtonClick();
            const next = !autoSpin;
            setAutoSpin(next);
            if (next && !isSpinning) {
              performSpin();
            }
          }}
          onToggleSound={() => {
            const next = !soundEnabled;
            setSoundEnabled(next);
            slotAudio.enabled = next;
            if (next) slotAudio.playButtonClick();
          }}
        />
      </main>

      {/* Login / Registration Modal */}
      <AuthModal
        isOpen={authModalOpen}
        initialTab={authTab}
        initialUsername={player.name || getSavedUsername()}
        onSuccess={data => {
          setPlayer(prev => {
            const updated: Player = {
              ...prev,
              name: data.username,
              legalName: data.legalName,
              sessionCode: data.sessionCode,
              credits: data.credits,
              totalEarned: data.totalEarned ?? prev.totalEarned,
              highestWin: data.highestWin ?? prev.highestWin,
              spinsCount: data.spinsCount ?? prev.spinsCount
            };
            savePlayerLocally(updated);
            return updated;
          });
          setSessionSeconds(SESSION_DURATION);
          setAuthModalOpen(false);
          slotAudio.playSmallWin();
          fxCanvasRef.current?.spawnCoins(35);
          showWinBanner(
            data.isReturning ? `WELCOME BACK, @${data.username.toUpperCase()}!` : `SESSION ACTIVATED: ${data.sessionCode}`,
            `RESTORED ${data.credits.toLocaleString()} CREDITS`
          );
        }}
        onToast={showToast}
      />

      {/* Global Leaderboard Modal */}
      <LeaderboardModal
        isOpen={leaderboardOpen}
        currentUsername={player.name}
        onClose={() => setLeaderboardOpen(false)}
      />
    </div>
  );
};
