// Interactive Slot Machine Controller & Physics Engine with Live Supabase Backend & LocalStorage
(function() {
  'use strict';

  const STORAGE_KEY = 'vegas_jackpot_player_v1';

  // Persistent Player Profile State
  let player = {
    name: '',
    credits: 0,
    bet: 5,
    totalEarned: 0,
    spinsCount: 0,
    highestWin: 0,
    sessionCode: '',
    termsAccepted: true
  };

  let isSpinning = false;
  let autoSpin = false;
  let autoSpinTimer = null;
  let forceJackpotNext = false;

  // DOM Elements - Machine & HUD
  const cabinetHeader = document.querySelector('.cabinet-header');
  const spinBtn = document.getElementById('spin-btn');
  const lever = document.getElementById('slot-lever');
  const leverArm = document.getElementById('lever-arm');
  const outputDisplay = document.getElementById('output-display');
  const outR0 = document.getElementById('out-r0');
  const outR1 = document.getElementById('out-r1');
  const outR2 = document.getElementById('out-r2');
  const creditsVal = document.getElementById('credits-val');
  const betVal = document.getElementById('bet-val');
  const winVal = document.getElementById('win-val');
  const winBanner = document.getElementById('win-banner');
  const winBannerTitle = document.getElementById('win-banner-title');
  const winBannerSub = document.getElementById('win-banner-sub');
  const fxCanvas = document.getElementById('fx-canvas');
  const ctxFx = fxCanvas.getContext('2d');

  // DOM Elements - Player Bar & Modal
  const playerNameDisplay = document.getElementById('player-name-display');
  const playerTotalWon = document.getElementById('player-total-won');
  const playerHighWin = document.getElementById('player-high-win');
  const btnSwitchPlayer = document.getElementById('btn-switch-player');
  const sessionTimerEl = document.getElementById('session-timer');
  const sessionTimerBadge = document.getElementById('session-timer-badge');

  // DOM Elements - Separated Login & Registration Modal
  const playerModal = document.getElementById('player-modal');
  const tabBtnLogin = document.getElementById('tab-btn-login');
  const tabBtnRegister = document.getElementById('tab-btn-register');
  const viewAuthLogin = document.getElementById('view-auth-login');
  const viewAuthRegister = document.getElementById('view-auth-register');
  const authLoginForm = document.getElementById('auth-login-form');
  const authRegisterForm = document.getElementById('auth-register-form');
  const loginUsernameInput = document.getElementById('login-username-input');
  const loginCodeInput = document.getElementById('login-code-input');
  const btnLoginSubmit = document.getElementById('btn-login-submit');
  const linkGotoRegister = document.getElementById('link-goto-register');
  const registerLegalNameInput = document.getElementById('register-legal-name-input');
  const registerUsernameInput = document.getElementById('register-username-input');
  const registerTermsAgree = document.getElementById('register-terms-agree');
  const btnRegisterSubmit = document.getElementById('btn-register-submit');
  const linkGotoLogin = document.getElementById('link-goto-login');

  // DOM Elements - Live Ticker & Cloud Status
  const tickerMsg = document.getElementById('ticker-msg');
  const cloudStatusBadge = document.getElementById('cloud-status-badge');
  const statusIndicator = document.getElementById('status-indicator');
  const cloudStatusText = document.getElementById('cloud-status-text');

  // DOM Elements - Leaderboard Modal
  const btnLeaderboard = document.getElementById('btn-leaderboard');
  const leaderboardModal = document.getElementById('leaderboard-modal');
  const leaderboardBody = document.getElementById('leaderboard-body');
  const btnRefreshLeaderboard = document.getElementById('btn-refresh-leaderboard');
  const btnCloseLeaderboard = document.getElementById('btn-close-leaderboard');

  // Control Buttons
  const btnBetDown = document.getElementById('btn-bet-down');
  const btnBetUp = document.getElementById('btn-bet-up');
  const btnMaxBet = document.getElementById('btn-max-bet');
  const btnAutoSpin = document.getElementById('btn-auto-spin');
  const btnSound = document.getElementById('btn-sound');

  // Particle System
  let particles = [];
  let isFxRunning = false;

  // Reel Configuration
  const reelDefinitions = [
    ['cherry', 'grapes', 'seven', 'clover', 'bell', 'lemon', 'diamond', 'orange', 'seven', 'grapes', 'clover', 'bell'],
    ['orange', 'cherry', 'seven', 'lemon', 'grapes', 'diamond', 'clover', 'bell', 'seven', 'cherry', 'lemon', 'grapes'],
    ['lemon', 'orange', 'seven', 'cherry', 'bell', 'clover', 'diamond', 'grapes', 'seven', 'orange', 'cherry', 'bell']
  ];

  const reels = [];
  const REEL_COUNT = 3;

  // ================= 1. LOCAL STORAGE & DATA LAYER =================
  function loadPlayerData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          player.name = (typeof parsed.name === 'string' && parsed.name.trim()) ? parsed.name.trim() : '';
          player.credits = typeof parsed.credits === 'number' && !isNaN(parsed.credits) ? parsed.credits : 0;
          player.bet = typeof parsed.bet === 'number' && parsed.bet >= 1 ? parsed.bet : 5;
          player.totalEarned = typeof parsed.totalEarned === 'number' ? parsed.totalEarned : 0;
          player.spinsCount = typeof parsed.spinsCount === 'number' ? parsed.spinsCount : 0;
          player.highestWin = typeof parsed.highestWin === 'number' ? parsed.highestWin : 0;
          player.sessionCode = typeof parsed.sessionCode === 'string' ? parsed.sessionCode : '';
          player.termsAccepted = parsed.termsAccepted !== false;
        }
      }
    } catch (e) {
      console.warn("Could not read localStorage:", e);
    }
  }

  function savePlayerData() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(player));
      // Cloud synchronization if connected
      if (window.supabaseManager && window.supabaseManager.isConnected) {
        window.supabaseManager.syncPlayer(player);
      }
    } catch (e) {
      console.warn("Could not write to localStorage:", e);
    }
  }

  function updateHUD() {
    creditsVal.textContent = player.credits.toLocaleString();
    betVal.textContent = player.bet.toLocaleString();
    playerNameDisplay.textContent = player.name || 'Guest Player';
    playerTotalWon.textContent = player.totalEarned.toLocaleString();
    playerHighWin.textContent = player.highestWin.toLocaleString();

    const sessionCodeEl = document.getElementById('player-session-code');
    if (sessionCodeEl) {
      sessionCodeEl.textContent = player.sessionCode || '----';
    }
  }

  let toastTimer = null;
  function showControlToast(msg) {
    if (winBanner.classList.contains('show')) return;
    winBannerTitle.textContent = msg;
    winBannerSub.textContent = `CREDITS: ${player.credits.toLocaleString()}`;
    winBanner.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      winBanner.classList.remove('show');
    }, 1200);
  }

  // ================= 2. SUPABASE CLOUD SYNC & REALTIME =================
  async function initSupabaseCloud() {
    updateCloudStatusUI(false, "Connecting to Supabase...");

    if (!window.supabaseManager) return;
    const res = await window.supabaseManager.init();

    if (res.connected) {
      updateCloudStatusUI(true, "Connected to Live Supabase DB");

      // Sync active player with Supabase
      if (player.name) {
        const remotePlayer = await window.supabaseManager.fetchOrCreatePlayer(player.name);
        if (remotePlayer) {
          player.credits = Number(remotePlayer.credits) || player.credits;
          player.totalEarned = Number(remotePlayer.total_earned) || player.totalEarned;
          player.highestWin = Number(remotePlayer.highest_win) || player.highestWin;
          player.spinsCount = Number(remotePlayer.total_spins) || player.spinsCount;
          savePlayerData();
          updateHUD();
        }
      }

      // Realtime Live Wins broadcast subscriber
      window.supabaseManager.onLiveWin(row => {
        if (row && row.username) {
          const winText = `🔥 REALTIME: ${row.username} just won ${Number(row.win_amount).toLocaleString()} coins! ${row.is_jackpot ? '🎉 7-7-7 GRAND JACKPOT!' : '⭐'}`;
          tickerMsg.textContent = winText;
        }
      });

      // Realtime Leaderboard updates subscriber
      window.supabaseManager.onLeaderboardUpdate(() => {
        if (leaderboardModal.classList.contains('active')) {
          renderLeaderboard();
        }
      });

      // Realtime Live Player updates (e.g. Admin Refilled Credits live from Admin Panel!)
      window.supabaseManager.onPlayerSync(updatedRow => {
        if (updatedRow && player.name && updatedRow.username && updatedRow.username.toLowerCase() === player.name.toLowerCase()) {
          const newCreds = Number(updatedRow.credits) || 0;
          const diff = newCreds - player.credits;
          player.credits = newCreds;
          savePlayerData();
          updateHUD();
          if (diff > 0) {
            window.slotAudio.playSmallWin();
            spawnCoins(25);
            showWinBanner(`ADMIN REFILL!`, `+${diff.toLocaleString()} CREDITS LOADED LIVE`);
          }
        }
      });

      tickerMsg.textContent = `🔥 Welcome to Vegas Jackpot! Place your bet and spin for the Grand Jackpot!`;
    } else {
      updateCloudStatusUI(false, res.message || "Offline Mode");
    }
  }

  function updateCloudStatusUI(isOnline, statusMessage) {
    if (statusIndicator) {
      statusIndicator.className = isOnline ? 'status-dot online' : 'status-dot';
    }
    if (cloudStatusText) {
      cloudStatusText.textContent = isOnline ? 'Live Casino' : 'Offline';
    }
  }

  // ================= 3. LEADERBOARD RENDERING =================
  async function renderLeaderboard() {
    leaderboardBody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding: 20px; color:#a16207;">Loading rankings...</td></tr>`;

    let data = [];
    if (window.supabaseManager && window.supabaseManager.isConnected) {
      data = await window.supabaseManager.fetchLeaderboard(10);
    }

    if (!data || data.length === 0) {
      // Local fallback showing current user
      leaderboardBody.innerHTML = `
        <tr class="current-user-row">
          <td>🥇 1</td>
          <td>${player.name} (You)</td>
          <td>${player.highestWin.toLocaleString()}</td>
          <td>${player.totalEarned.toLocaleString()}</td>
        </tr>
        <tr>
          <td colspan="4" style="text-align:center; padding: 14px; font-size:12px; color:#78350f;">
            💡 Connect Supabase in <strong>Cloud DB</strong> settings to compete on the live global leaderboard!
          </td>
        </tr>
      `;
      return;
    }

    const medals = ['🥇 1', '🥈 2', '🥉 3'];
    let html = '';

    data.forEach((row, idx) => {
      const rank = idx < 3 ? medals[idx] : `#${idx + 1}`;
      const isMe = row.username.toLowerCase() === (player.name || '').toLowerCase();
      html += `
        <tr class="${isMe ? 'current-user-row' : ''}">
          <td><strong>${rank}</strong></td>
          <td>${row.username} ${isMe ? '(You)' : ''}</td>
          <td><span style="color:#d97706; font-weight:900;">${Number(row.highest_win).toLocaleString()}</span></td>
          <td>${Number(row.total_earned).toLocaleString()}</td>
        </tr>
      `;
    });

    leaderboardBody.innerHTML = html;
  }

  // ================= 4. SEPARATED PLAYER LOGIN & REGISTRATION FLOWS =================
  function switchAuthTab(tab = 'login') {
    if (tab === 'login') {
      tabBtnLogin.classList.add('active');
      tabBtnRegister.classList.remove('active');
      viewAuthLogin.style.display = 'block';
      viewAuthRegister.style.display = 'none';

      // Prefill saved username if input is empty
      if (!loginUsernameInput.value.trim()) {
        const savedUser = player.name || localStorage.getItem('jackpot_saved_username') || '';
        loginUsernameInput.value = savedUser;
      }

      setTimeout(() => {
        if (loginUsernameInput.value.trim()) {
          loginCodeInput.focus();
        } else {
          loginUsernameInput.focus();
        }
      }, 100);
    } else {
      tabBtnRegister.classList.add('active');
      tabBtnLogin.classList.remove('active');
      viewAuthRegister.style.display = 'block';
      viewAuthLogin.style.display = 'none';
      setTimeout(() => registerLegalNameInput.focus(), 100);
    }
  }

  function openPlayerModal(defaultTab = 'login', isFirstTime = false) {
    playerModal.classList.add('active');
    switchAuthTab(defaultTab);
  }

  function closePlayerModal() {
    playerModal.classList.remove('active');
  }

  // FLOW A: New Player Registration (Legal Name + Handle + 18+ Consent)
  async function handleRegisterSubmit(e) {
    if (e) e.preventDefault();
    const legalName = registerLegalNameInput.value.trim();
    const username = registerUsernameInput.value.trim().replace(/^@+/, '');

    if (!legalName || legalName.length < 2) {
      alert("Please enter your full legal name as per government ID.");
      registerLegalNameInput.focus();
      return;
    }

    if (!username || username.length < 3) {
      alert("Please choose a player username / handle (at least 3 characters).");
      registerUsernameInput.focus();
      return;
    }

    if (!/^[a-zA-Z0-9_]{3,24}$/.test(username)) {
      alert("Username can only contain letters, numbers, and underscores (3-24 characters, no spaces).");
      registerUsernameInput.focus();
      return;
    }

    if (!registerTermsAgree.checked) {
      alert("You must confirm you are 18+ and accept the Indian Gaming Terms & Conditions to proceed.");
      return;
    }

    window.slotAudio.playButtonClick();
    const origBtnText = btnRegisterSubmit.querySelector('span').textContent;
    btnRegisterSubmit.querySelector('span').textContent = 'REGISTERING ACCOUNT...';
    btnRegisterSubmit.disabled = true;

    try {
      if (window.supabaseManager) {
        const res = await window.supabaseManager.registerNewPlayer(username, legalName);
        if (res && res.success === false) {
          alert(res.message || "Could not register player profile. Please try another username.");
          btnRegisterSubmit.querySelector('span').textContent = origBtnText;
          btnRegisterSubmit.disabled = false;
          return;
        }
      }
    } catch (err) {
      console.warn("Registration network notice:", err);
    }

    btnRegisterSubmit.querySelector('span').textContent = origBtnText;
    btnRegisterSubmit.disabled = false;

    // Save username locally so login is prefilled
    localStorage.setItem('jackpot_saved_username', username);
    loginUsernameInput.value = username;

    window.slotAudio.playSmallWin();
    showWinBanner(`ACCOUNT CREATED!`, `WELCOME @${username.toUpperCase()}`);

    // Switch smoothly to the separated Login tab
    switchAuthTab('login');
    loginCodeInput.value = '';
    setTimeout(() => {
      loginCodeInput.focus();
      showControlToast("Account registered! Enter your 4-digit Play X Code to start playing.");
    }, 150);
  }

  // FLOW B: Player Login with Username & 4-Digit Play X Code
  async function handleLoginSubmit(e) {
    if (e) e.preventDefault();
    const username = loginUsernameInput.value.trim().replace(/^@+/, '');
    const code = loginCodeInput.value.trim();

    if (!username) {
      alert("Please enter your registered Username!");
      loginUsernameInput.focus();
      return;
    }

    if (!code || code.length !== 4) {
      alert("Please enter a 4-digit numeric Play X Code!");
      loginCodeInput.focus();
      return;
    }

    window.slotAudio.playButtonClick();
    const origBtnText = btnLoginSubmit.querySelector('span').textContent;
    btnLoginSubmit.querySelector('span').textContent = 'VALIDATING CODE...';
    btnLoginSubmit.disabled = true;

    const res = await window.supabaseManager.loginWithAuthCode(username, code);
    btnLoginSubmit.querySelector('span').textContent = origBtnText;
    btnLoginSubmit.disabled = false;

    if (res && res.success) {
      player.name = res.username || username;
      player.legalName = res.legalName || player.name;
      player.sessionCode = code;
      player.credits = Number(res.credits) || 1000;
      player.termsAccepted = true;
      if (res.totalEarned !== undefined) player.totalEarned = Number(res.totalEarned);
      if (res.highestWin !== undefined) player.highestWin = Number(res.highestWin);
      if (res.spinsCount !== undefined) player.spinsCount = Number(res.spinsCount);

      localStorage.setItem('jackpot_saved_username', player.name);
      savePlayerData();
      updateHUD();
      closePlayerModal();

      // Start 15-minute Session Timer
      startSessionTimer();

      window.slotAudio.playSmallWin();
      spawnCoins(35);

      if (res.isReturning) {
        showWinBanner(`WELCOME BACK, ${player.name.toUpperCase()}!`, `RESTORED ${player.credits.toLocaleString()} CREDITS`);
      } else {
        showWinBanner(`SESSION ACTIVATED: ${code}`, `+${Number(res.creditsGranted || 1000).toLocaleString()} CREDITS LOADED!`);
      }
    } else {
      loginCodeInput.style.borderColor = '#ef4444';
      loginCodeInput.style.boxShadow = '0 0 12px rgba(239, 68, 68, 0.6)';
      setTimeout(() => {
        loginCodeInput.style.borderColor = '#78350f';
        loginCodeInput.style.boxShadow = 'inset 0 3px 6px rgba(0,0,0,0.15)';
      }, 1500);
      alert(res.message || "Invalid or unauthorized 4-digit Play Code! Ask Admin or use demo code '7777'.");
    }
  }

  // ================= 5. SESSION EXPIRATION & INACTIVITY ENGINE =================
  const SESSION_DURATION_SECONDS = 15 * 60; // 15 Minutes session lifetime
  const INACTIVITY_TIMEOUT_MS = 5 * 60 * 1000; // 5 Minutes idle timeout
  let sessionSecondsRemaining = SESSION_DURATION_SECONDS;
  let sessionTimerInterval = null;
  let lastActivityTimestamp = Date.now();

  function startSessionTimer() {
    stopSessionTimer();
    sessionSecondsRemaining = SESSION_DURATION_SECONDS;
    lastActivityTimestamp = Date.now();
    updateSessionTimerUI();

    sessionTimerInterval = setInterval(() => {
      sessionSecondsRemaining--;
      updateSessionTimerUI();

      // Check inactivity
      if (Date.now() - lastActivityTimestamp > INACTIVITY_TIMEOUT_MS) {
        expireSession("Session timed out due to 5 minutes of inactivity. Please re-login with your Auth Code.");
        return;
      }

      // Check time expiry
      if (sessionSecondsRemaining <= 0) {
        expireSession("Session expired! Your 15-minute game playtime has completed. Please re-login with your Auth Code.");
      }
    }, 1000);
  }

  function stopSessionTimer() {
    if (sessionTimerInterval) {
      clearInterval(sessionTimerInterval);
      sessionTimerInterval = null;
    }
  }

  function resetActivityTimer() {
    lastActivityTimestamp = Date.now();
  }

  function updateSessionTimerUI() {
    if (!sessionTimerEl) return;
    const mins = Math.floor(Math.max(0, sessionSecondsRemaining) / 60);
    const secs = Math.max(0, sessionSecondsRemaining) % 60;
    sessionTimerEl.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    if (sessionTimerBadge) {
      if (sessionSecondsRemaining <= 120 && sessionSecondsRemaining > 0) {
        sessionTimerBadge.classList.add('warning');
      } else {
        sessionTimerBadge.classList.remove('warning');
      }
    }
  }

  function expireSession(reason) {
    stopSessionTimer();
    if (autoSpin) {
      toggleAutoSpin(false);
    }

    const expiredPlayerName = player.name;

    // Mark player session expired in Supabase if online
    if (window.supabaseManager && window.supabaseManager.isConnected && expiredPlayerName) {
      try {
        window.supabaseManager.syncPlayer({ ...player, session_status: 'expired' });
      } catch (e) {
        console.warn("Could not sync session expiry:", e);
      }
    }

    // Reset active session
    player.sessionCode = '';
    player.termsAccepted = false;
    savePlayerData();
    updateHUD();

    window.slotAudio.playLeverPull();
    showWinBanner("SESSION EXPIRED", "ENTER AUTH CODE TO CONTINUE");

    setTimeout(() => {
      // Pre-fill username and clear code so user can easily re-authenticate with their admin authcode
      loginUsernameInput.value = expiredPlayerName || '';
      loginCodeInput.value = '';
      openPlayerModal('login', true);
      if (reason) {
        showControlToast(reason);
      }
    }, 1600);
  }

  // Frontend Player Exit / Logout & Account Switch Handler
  function handlePlayerLogout() {
    window.slotAudio.playButtonClick();
    const currentName = player.name || 'Current Player';
    if (!confirm(`Do you want to log out of "${currentName}" and switch account?`)) {
      return;
    }

    // 1. Stop timer & auto spin
    stopSessionTimer();
    if (autoSpin) {
      toggleAutoSpin(false);
    }

    // 2. Clear storage & reset player state
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.warn("Could not clear localStorage:", e);
    }

    player = {
      name: '',
      credits: 0,
      bet: 5,
      totalEarned: 0,
      spinsCount: 0,
      highestWin: 0,
      sessionCode: '',
      termsAccepted: false
    };

    // 3. Reset inputs
    pendingPlayerName = '';
    playerNameInput.value = '';
    playCodeInput.value = '';
    termsAgreeCheck.checked = true;

    // 4. Update HUD
    updateHUD();
    showControlToast("LOGGED OUT — SWITCH ACCOUNT");

    // 5. Open Login Modal Step 1
    openPlayerModal(true);
  }

  // ================= 5. REEL CLASS & MATHEMATICAL PHYSICS =================
  class Reel {
    constructor(index, element, symbolKeys) {
      this.index = index;
      this.container = element;
      this.parentColumn = element.parentElement;
      this.symbolKeys = symbolKeys;
      this.cycleLength = symbolKeys.length;
      this.symbolHeight = 72;
      this.currentIndex = 2;
      this.currentY = 0;
      this.isSpinning = false;
      this.stripElements = [];

      this.buildStrip();
      this.measure();
      this.setIndexInstant(this.cycleLength + 2);
      this.setupManualScroll();
    }

    measure() {
      const firstCell = this.container.querySelector('.reel-symbol-cell');
      if (firstCell && firstCell.offsetHeight > 0) {
        this.symbolHeight = firstCell.offsetHeight;
      } else {
        const rootSize = getComputedStyle(document.documentElement).getPropertyValue('--symbol-size');
        this.symbolHeight = parseInt(rootSize, 10) || 72;
      }
      this.windowHeight = this.parentColumn.offsetHeight || 220;
      this.offsetCenter = (this.windowHeight - this.symbolHeight) / 2;
    }

    buildStrip() {
      this.container.innerHTML = '';
      this.stripElements = [];

      const totalCycles = 8;
      for (let c = 0; c < totalCycles; c++) {
        this.symbolKeys.forEach((symId, idxInCycle) => {
          const globalIdx = c * this.cycleLength + idxInCycle;
          const symData = SYMBOLS.find(s => s.id === symId) || SYMBOLS[0];
          const cell = document.createElement('div');
          cell.className = 'reel-symbol-cell';
          cell.setAttribute('data-symbol', symId);
          cell.setAttribute('data-global-index', globalIdx);
          cell.innerHTML = symData.svg;
          this.container.appendChild(cell);
          this.stripElements.push(cell);
        });
      }
    }

    setIndexInstant(index) {
      this.currentIndex = index;
      this.currentY = this.offsetCenter - (index * this.symbolHeight);
      this.container.style.transition = 'none';
      this.container.style.transform = `translate3d(0, ${this.currentY}px, 0)`;
      this.updateOutput();
    }

    getCenterSymbol() {
      const normalized = ((this.currentIndex % this.cycleLength) + this.cycleLength) % this.cycleLength;
      const symId = this.symbolKeys[normalized];
      return SYMBOLS.find(s => s.id === symId);
    }

    updateOutput() {
      const sym = this.getCenterSymbol();
      const targetSpan = [outR0, outR1, outR2][this.index];
      if (targetSpan && sym) {
        targetSpan.textContent = sym.name;
      }
    }

    spinTo(targetSymbolId, spinDuration) {
      return new Promise(resolve => {
        this.isSpinning = true;
        this.clearWinner();

        let symIdxInCycle = this.symbolKeys.indexOf(targetSymbolId);
        if (symIdxInCycle === -1) symIdxInCycle = 0;

        const currentNorm = ((this.currentIndex % this.cycleLength) + this.cycleLength) % this.cycleLength;
        const diff = (symIdxInCycle - currentNorm + this.cycleLength) % this.cycleLength;

        const fullRotations = 3 + this.index;
        const targetGlobalIndex = this.currentIndex + (fullRotations * this.cycleLength) + diff;

        const startY = this.currentY;
        const finalY = this.offsetCenter - (targetGlobalIndex * this.symbolHeight);
        const totalDistance = startY - finalY;

        const startTime = performance.now();
        let lastClickDistance = 0;

        const animate = (time) => {
          const elapsed = time - startTime;
          const progress = Math.min(elapsed / spinDuration, 1);

          let ease;
          if (progress < 0.15) {
            ease = Math.pow(progress / 0.15, 2) * 0.15;
          } else if (progress < 0.70) {
            ease = 0.15 + ((progress - 0.15) / 0.55) * 0.75;
          } else {
            const t = (progress - 0.70) / 0.30;
            const s = 1.25;
            const bounce = (t - 1) * (t - 1) * ((s + 1) * (t - 1) + s) + 1;
            ease = 0.90 + bounce * 0.10;
          }

          const currentPos = startY - (ease * totalDistance);

          if (Math.abs(currentPos - lastClickDistance) >= this.symbolHeight) {
            window.slotAudio.playSpinClick();
            lastClickDistance = currentPos;
          }

          this.currentY = currentPos;
          this.container.style.transition = 'none';
          this.container.style.transform = `translate3d(0, ${currentPos}px, 0)`;

          if (progress < 1) {
            requestAnimationFrame(animate);
          } else {
            this.currentY = finalY;
            this.currentIndex = targetGlobalIndex;
            this.container.style.transform = `translate3d(0, ${finalY}px, 0)`;

            // Settle to cycle 1 for infinite repetition without visual shift
            const safeNormalized = this.cycleLength + (targetGlobalIndex % this.cycleLength);
            this.currentIndex = safeNormalized;
            this.currentY = this.offsetCenter - (safeNormalized * this.symbolHeight);
            this.container.style.transform = `translate3d(0, ${this.currentY}px, 0)`;

            this.isSpinning = false;
            window.slotAudio.playReelStop(this.index);
            this.updateOutput();
            resolve(this.getCenterSymbol());
          }
        };

        requestAnimationFrame(animate);
      });
    }

    highlightWinner() {
      const activeCell = this.stripElements[this.currentIndex];
      if (activeCell) {
        activeCell.classList.add('winner');
      }
    }

    clearWinner() {
      this.stripElements.forEach(c => c.classList.remove('winner'));
    }

    setupManualScroll() {
      let isDragging = false;
      let startMouseY = 0;
      let startStripY = 0;

      const onStart = (clientY) => {
        if (isSpinning) return;
        isDragging = true;
        startMouseY = clientY;
        startStripY = this.currentY;
      };

      const onMove = (clientY) => {
        if (!isDragging || isSpinning) return;
        const delta = clientY - startMouseY;
        this.currentY = startStripY + delta;
        this.container.style.transition = 'none';
        this.container.style.transform = `translate3d(0, ${this.currentY}px, 0)`;

        const approxIndex = Math.round((this.offsetCenter - this.currentY) / this.symbolHeight);
        const norm = ((approxIndex % this.cycleLength) + this.cycleLength) % this.cycleLength;
        const sym = SYMBOLS.find(s => s.id === this.symbolKeys[norm]);
        const targetSpan = [outR0, outR1, outR2][this.index];
        if (targetSpan && sym) {
          targetSpan.textContent = sym.name;
        }
      };

      const onEnd = () => {
        if (!isDragging) return;
        isDragging = false;
        let snapIndex = Math.round((this.offsetCenter - this.currentY) / this.symbolHeight);
        snapIndex = ((snapIndex % this.cycleLength) + this.cycleLength) % this.cycleLength + this.cycleLength;
        this.currentIndex = snapIndex;
        this.container.style.transition = 'transform 0.25s cubic-bezier(0.17, 0.89, 0.32, 1.28)';
        this.currentY = this.offsetCenter - (snapIndex * this.symbolHeight);
        this.container.style.transform = `translate3d(0, ${this.currentY}px, 0)`;
        window.slotAudio.playSpinClick();
        this.updateOutput();
      };

      this.parentColumn.addEventListener('mousedown', e => onStart(e.clientY));
      window.addEventListener('mousemove', e => onMove(e.clientY));
      window.addEventListener('mouseup', onEnd);

      this.parentColumn.addEventListener('touchstart', e => onStart(e.touches[0].clientY), { passive: true });
      window.addEventListener('touchmove', e => onMove(e.touches[0].clientY), { passive: true });
      window.addEventListener('touchend', onEnd);
    }
  }

  function initReels() {
    for (let i = 0; i < REEL_COUNT; i++) {
      const reelEl = document.getElementById(`reel-${i}`);
      const reelObj = new Reel(i, reelEl, reelDefinitions[i]);
      reels.push(reelObj);
    }

    window.addEventListener('resize', () => {
      reels.forEach(r => {
        r.measure();
        r.setIndexInstant(r.currentIndex);
      });
      resizeFxCanvas();
    });
  }

  // ================= 6. SPIN ENGINE & CLOUD RECORDING =================
  async function performSpin() {
    if (isSpinning) return;

    resetActivityTimer();

    if (!player.name || !player.sessionCode) {
      openPlayerModal(true);
      return;
    }

    if (player.credits < player.bet) {
      if (player.credits <= 0) {
        showWinBanner("OUT OF CREDITS!", "ASK ADMIN TO RECHARGE ACCOUNT");
        toggleAutoSpin(false);
        setTimeout(() => {
          expireSession("Credits depleted! Ask Admin to recharge your account from the Admin Panel.");
        }, 2200);
        return;
      } else {
        player.bet = Math.max(1, player.credits);
        savePlayerData();
        updateHUD();
        showControlToast(`BET SET TO ${player.bet}`);
      }
    }

    isSpinning = true;

    // Deduct bet points
    player.credits -= player.bet;
    player.spinsCount++;
    savePlayerData();
    updateHUD();

    cabinetHeader.classList.remove('jackpot-win');
    hideWinBanner();
    reels.forEach(r => r.clearWinner());

    lever.classList.add('lever-pulled');
    spinBtn.classList.add('pressed');
    window.slotAudio.playLeverPull();

    setTimeout(() => {
      lever.classList.remove('lever-pulled');
      spinBtn.classList.remove('pressed');
    }, 350);

    let target1, target2, target3;

    if (forceJackpotNext) {
      target1 = 'seven';
      target2 = 'seven';
      target3 = 'seven';
      forceJackpotNext = false;
    } else {
      const rand = Math.random();
      if (rand < 0.08) {
        target1 = 'seven';
        target2 = 'seven';
        target3 = 'seven';
      } else if (rand < 0.24) {
        const winSym = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)].id;
        target1 = winSym;
        target2 = winSym;
        target3 = winSym;
      } else if (rand < 0.50) {
        const winSym = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)].id;
        const otherSym = SYMBOLS.filter(s => s.id !== winSym)[Math.floor(Math.random() * (SYMBOLS.length - 1))].id;
        target1 = winSym;
        target2 = winSym;
        target3 = otherSym;
      } else {
        target1 = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)].id;
        target2 = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)].id;
        target3 = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)].id;
      }
    }

    const spin1 = reels[0].spinTo(target1, 1600);
    const spin2 = reels[1].spinTo(target2, 2100);
    const spin3 = reels[2].spinTo(target3, 2600);

    const [res1, res2, res3] = await Promise.all([spin1, spin2, spin3]);

    isSpinning = false;
    evaluateResults(res1, res2, res3);
  }

  // ================= 7. EVALUATE OUTCOME & REALTIME EMISSION =================
  function evaluateResults(s1, s2, s3) {
    let winAmount = 0;
    let isGrandJackpot = false;

    triggerOutputGlow();

    if (s1.id === s2.id && s2.id === s3.id) {
      if (s1.id === 'seven') {
        isGrandJackpot = true;
        winAmount = player.bet * s1.payout;
        showWinBanner("JACKPOT! 7-7-7", `+${winAmount.toLocaleString()} COINS`);
        cabinetHeader.classList.add('jackpot-win');
        window.slotAudio.playJackpot();
        spawnFireworks(true);
      } else {
        winAmount = player.bet * s1.payout;
        showWinBanner(`3x ${s1.name.toUpperCase()}!`, `+${winAmount.toLocaleString()} COINS`);
        window.slotAudio.playJackpot();
        spawnFireworks(false);
      }
      reels.forEach(r => r.highlightWinner());
    } 
    else if (s1.id === s2.id || s2.id === s3.id || s1.id === s3.id) {
      const matchedSym = (s1.id === s2.id || s1.id === s3.id) ? s1 : s2;
      winAmount = Math.max(1, Math.round(player.bet * (matchedSym.payout * 0.12)));
      showWinBanner(`2x ${matchedSym.name}!`, `+${winAmount.toLocaleString()} COINS`);
      window.slotAudio.playSmallWin();
      spawnCoins(25);
    }

    // Award Points & Persist
    if (winAmount > 0) {
      player.credits += winAmount;
      player.totalEarned += winAmount;
      if (winAmount > player.highestWin) {
        player.highestWin = winAmount;
      }
      savePlayerData();
      animateWinCounter(winAmount);

      // Record to Supabase
      if (window.supabaseManager && window.supabaseManager.isConnected) {
        window.supabaseManager.recordSpinHistory({
          username: player.name,
          bet: player.bet,
          win: winAmount,
          reels: [s1.id, s2.id, s3.id],
          isJackpot: isGrandJackpot
        });
      }
    } else {
      winVal.textContent = '0';
      savePlayerData();
    }

    updateHUD();

    if (autoSpin) {
      clearTimeout(autoSpinTimer);
      autoSpinTimer = setTimeout(() => {
        if (autoSpin && !isSpinning) {
          if (player.credits >= player.bet) {
            performSpin();
          } else if (player.credits > 0) {
            player.bet = Math.max(1, player.credits);
            savePlayerData();
            updateHUD();
            performSpin();
          } else {
            toggleAutoSpin(false);
            showWinBanner("OUT OF CREDITS!", "ASK ADMIN TO RECHARGE ACCOUNT");
            expireSession("Credits depleted! Ask Admin to recharge your balance.");
          }
        }
      }, isGrandJackpot ? 4000 : 1300);
    }
  }

  function triggerOutputGlow() {
    outputDisplay.animate([
      { boxShadow: '0 0 0 0px hsl(45 100% 50% / 80%)' },
      { boxShadow: '0 0 0 24px hsl(45 100% 50% / 0%)' }
    ], {
      duration: 900,
      iterations: 1,
      easing: 'ease-out'
    });
  }

  function animateWinCounter(targetWin) {
    let current = 0;
    const step = Math.max(1, Math.floor(targetWin / 25));
    const timer = setInterval(() => {
      current += step;
      if (current >= targetWin) {
        current = targetWin;
        clearInterval(timer);
      }
      winVal.textContent = current.toLocaleString();
    }, 25);
  }

  function showWinBanner(title, sub) {
    winBannerTitle.textContent = title;
    winBannerSub.textContent = sub;
    winBanner.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      hideWinBanner();
    }, 3500);
  }

  function hideWinBanner() {
    winBanner.classList.remove('show');
  }

  function toggleAutoSpin(forceState) {
    autoSpin = typeof forceState === 'boolean' ? forceState : !autoSpin;
    if (autoSpin) {
      btnAutoSpin.innerHTML = 'Auto: <span style="color:#55ff77;font-weight:900">ON</span>';
      btnAutoSpin.style.borderColor = '#55ff77';
      btnAutoSpin.style.color = '#55ff77';
      showControlToast("AUTO SPIN: ACTIVE");
      if (!isSpinning) {
        performSpin();
      }
    } else {
      clearTimeout(autoSpinTimer);
      autoSpinTimer = null;
      btnAutoSpin.innerHTML = 'Auto: OFF';
      btnAutoSpin.style.borderColor = '#b8860b';
      btnAutoSpin.style.color = '#f7d58a';
      showControlToast("AUTO SPIN: OFF");
    }
  }

  // ================= 8. PARTICLE FX SYSTEM =================
  function resizeFxCanvas() {
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
  }

  function spawnCoins(count) {
    const originX = window.innerWidth / 2;
    const originY = window.innerHeight / 2 - 20;

    for (let i = 0; i < count; i++) {
      const angle = (Math.random() * Math.PI) + Math.PI;
      const speed = 7 + Math.random() * 14;
      particles.push({
        type: 'coin',
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 8 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: 0.1 + Math.random() * 0.2,
        gravity: 0.45,
        alpha: 1,
        life: 1
      });
    }
    startFxLoop();
  }

  function spawnFireworks(isMega) {
    spawnCoins(isMega ? 120 : 60);

    const colors = ['#ffd700', '#ff3b30', '#ff9500', '#ffcc00', '#4cd964', '#5ac8fa', '#ffffff'];
    const originX = window.innerWidth / 2;
    const originY = window.innerHeight / 2 - 40;

    const count = isMega ? 150 : 80;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 12;
      particles.push({
        type: 'confetti',
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        w: 6 + Math.random() * 8,
        h: 4 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        rotSpeed: 0.15 + Math.random() * 0.2,
        gravity: 0.28,
        alpha: 1,
        life: 1
      });
    }
    startFxLoop();
  }

  function startFxLoop() {
    if (!isFxRunning) {
      isFxRunning = true;
      requestAnimationFrame(renderFx);
    }
  }

  function renderFx() {
    ctxFx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.rot += p.rotSpeed;
      p.life -= 0.009;

      if (p.life <= 0 || p.y > fxCanvas.height + 50) {
        particles.splice(i, 1);
        continue;
      }

      ctxFx.save();
      ctxFx.globalAlpha = Math.max(0, p.life);

      if (p.type === 'coin') {
        ctxFx.translate(p.x, p.y);
        ctxFx.rotate(p.rot);
        ctxFx.scale(Math.cos(p.rot * 1.5), 1);

        ctxFx.beginPath();
        ctxFx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctxFx.fillStyle = '#b8860b';
        ctxFx.fill();

        ctxFx.beginPath();
        ctxFx.arc(0, 0, p.radius * 0.8, 0, Math.PI * 2);
        ctxFx.fillStyle = '#ffd700';
        ctxFx.fill();

        ctxFx.fillStyle = '#b8860b';
        ctxFx.font = 'bold 9px Arial';
        ctxFx.textAlign = 'center';
        ctxFx.textBaseline = 'middle';
        ctxFx.fillText('$', 0, 0);
      } else {
        ctxFx.translate(p.x, p.y);
        ctxFx.rotate(p.rot);
        ctxFx.fillStyle = p.color;
        ctxFx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }

      ctxFx.restore();
    }

    if (particles.length > 0) {
      requestAnimationFrame(renderFx);
    } else {
      isFxRunning = false;
      ctxFx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    }
  }

  // ================= 9. EVENT LISTENERS =================
  function setupEvents() {
    // Bet -5 Button
    btnBetDown.addEventListener('click', () => {
      resetActivityTimer();
      window.slotAudio.playButtonClick();
      if (player.bet > 5) {
        player.bet = Math.max(5, player.bet - 5);
      } else if (player.bet > 1) {
        player.bet = 1;
      } else {
        player.bet = Math.min(player.credits, 25);
      }
      savePlayerData();
      updateHUD();
      showControlToast(`BET: ${player.bet}`);
    });

    // Bet +5 Button
    btnBetUp.addEventListener('click', () => {
      resetActivityTimer();
      window.slotAudio.playButtonClick();
      if (player.bet === 1) {
        player.bet = 5;
      } else {
        const nextBet = player.bet + 5;
        player.bet = Math.min(player.credits, Math.min(nextBet, 500));
      }
      savePlayerData();
      updateHUD();
      showControlToast(`BET: ${player.bet}`);
    });

    // Max Bet Button
    btnMaxBet.addEventListener('click', () => {
      resetActivityTimer();
      window.slotAudio.playButtonClick();
      const maxAllowed = Math.min(player.credits, 500);
      player.bet = maxAllowed > 0 ? maxAllowed : 1;
      savePlayerData();
      updateHUD();
      showControlToast(`MAX BET: ${player.bet}`);
    });

    // Auto: OFF / ON Button
    btnAutoSpin.addEventListener('click', () => {
      resetActivityTimer();
      window.slotAudio.playButtonClick();
      toggleAutoSpin();
    });

    // Sound: ON / OFF Button
    btnSound.addEventListener('click', () => {
      window.slotAudio.enabled = !window.slotAudio.enabled;
      if (window.slotAudio.enabled) {
        btnSound.innerHTML = 'Sound: <span style="color:#55ff77;font-weight:900">ON</span>';
        btnSound.style.borderColor = '#55ff77';
        btnSound.style.color = '#55ff77';
        window.slotAudio.playButtonClick();
        showControlToast("SOUND: ON");
      } else {
        btnSound.innerHTML = 'Sound: <span style="color:#ef4444;font-weight:900">OFF</span>';
        btnSound.style.borderColor = '#666';
        btnSound.style.color = '#888';
        showControlToast("SOUND: MUTED");
      }
    });

    // Big Red SPIN Button
    spinBtn.addEventListener('click', () => {
      window.slotAudio.playButtonClick();
      performSpin();
    });

    // Mechanical Right-Side Lever
    lever.addEventListener('click', () => {
      performSpin();
    });

    // Spacebar to Spin
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && !e.repeat && document.activeElement.tagName !== 'INPUT') {
        e.preventDefault();
        window.slotAudio.playButtonClick();
        performSpin();
      }
    });

    // Separated Login and Registration Tab & Form Handlers
    tabBtnLogin.addEventListener('click', () => switchAuthTab('login'));
    tabBtnRegister.addEventListener('click', () => switchAuthTab('register'));
    linkGotoRegister.addEventListener('click', () => switchAuthTab('register'));
    linkGotoLogin.addEventListener('click', () => switchAuthTab('login'));

    authLoginForm.addEventListener('submit', handleLoginSubmit);
    authRegisterForm.addEventListener('submit', handleRegisterSubmit);
    btnSwitchPlayer.addEventListener('click', handlePlayerLogout);

    // Leaderboard Modal Handlers
    btnLeaderboard.addEventListener('click', () => {
      window.slotAudio.playButtonClick();
      renderLeaderboard();
      leaderboardModal.classList.add('active');
    });
    btnRefreshLeaderboard.addEventListener('click', () => {
      window.slotAudio.playButtonClick();
      renderLeaderboard();
    });
    btnCloseLeaderboard.addEventListener('click', () => {
      leaderboardModal.classList.remove('active');
    });
  }

  // ================= 10. INITIALIZATION =================
  window.addEventListener('DOMContentLoaded', () => {
    resizeFxCanvas();
    loadPlayerData();
    initReels();
    setupEvents();
    updateHUD();

    // Initialize Supabase in background
    initSupabaseCloud();

    if (!player.name || !player.sessionCode) {
      setTimeout(() => openPlayerModal('login', true), 400);
    } else {
      startSessionTimer();
      showControlToast(`WELCOME BACK, ${player.name.toUpperCase()}!`);
    }
  });

})();
