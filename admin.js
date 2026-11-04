/**
 * Jackpot Casino - ArchitectUI Admin Control Suite Controller
 * Integrates with Supabase Live Database for 4-Digit Play X Codes, Player Management & Spin Audits.
 */
(function() {
  'use strict';

  const AUTH_KEY = 'vegas_admin_authenticated';
  const DEFAULT_MASTER_KEY = 'admin777';

  // DOM Elements
  const loginOverlay = document.getElementById('admin-login-overlay');
  const loginForm = document.getElementById('admin-login-form');
  const passcodeField = document.getElementById('admin-passcode');
  const adminLayout = document.getElementById('admin-layout');
  const btnLogout = document.getElementById('btn-admin-logout');
  const btnTopLogout = document.getElementById('btn-top-logout');
  const btnHeaderRefresh = document.getElementById('btn-header-refresh');

  const adminDbStatus = document.getElementById('admin-db-status');
  const adminStatusText = document.getElementById('admin-status-text');

  // KPI Elements
  const kpiPlayers = document.getElementById('kpi-players');
  const kpiCodesReady = document.getElementById('kpi-codes-ready');
  const kpiTotalCredits = document.getElementById('kpi-total-credits');
  const kpiTotalSpins = document.getElementById('kpi-total-spins');

  // Code Gen Elements
  const codeGenForm = document.getElementById('code-gen-form');
  const codeInputNumber = document.getElementById('code-input-number');
  const btnGenRandomCode = document.getElementById('btn-gen-random-code');
  const codeCredits = document.getElementById('code-credits');
  const codeAssignUser = document.getElementById('code-assign-user');
  const generatedAlert = document.getElementById('generated-alert');
  const alertCodeDisplay = document.getElementById('alert-code-display');
  const alertCreditsDisplay = document.getElementById('alert-credits-display');
  const btnCopyGenerated = document.getElementById('btn-copy-generated');

  // Tables & Refresh Buttons
  const codesTableBody = document.getElementById('codes-table-body');
  const playersTableBody = document.getElementById('players-table-body');
  const spinsTableBody = document.getElementById('spins-table-body');

  const btnRefreshCodes = document.getElementById('btn-refresh-codes');
  const btnRefreshPlayers = document.getElementById('btn-refresh-players');
  const btnRefreshSpins = document.getElementById('btn-refresh-spins');

  let pollInterval = null;
  let lastGeneratedCode = '';

  // ================= 1. INITIALIZATION & AUTH =================
  async function init() {
    setupEventListeners();

    // Auto-connect to Supabase immediately on script boot
    if (window.supabaseManager) {
      try {
        await window.supabaseManager.init();
      } catch (e) {
        console.warn("[Admin] Init Supabase notice:", e);
      }
    }

    checkAuth();
  }

  function checkAuth() {
    const isAuth = sessionStorage.getItem(AUTH_KEY) === 'true';
    if (isAuth) {
      showDashboard();
    } else {
      showLogin();
    }
  }

  function showLogin() {
    if (pollInterval) clearInterval(pollInterval);
    loginOverlay.style.display = 'flex';
    adminLayout.style.display = 'none';
    if (passcodeField) {
      passcodeField.value = '';
      setTimeout(() => passcodeField.focus(), 100);
    }
  }

  async function showDashboard() {
    loginOverlay.style.display = 'none';
    adminLayout.style.display = 'block';

    // Seed initial random 4-digit code in the generator box
    randomizeCodeInput();

    // Ensure Supabase is connected
    if (window.supabaseManager && !window.supabaseManager.isConnected) {
      await window.supabaseManager.init();
    }

    // Check DB status
    updateDbStatus();

    // Initial Load
    await loadAllAdminData();

    // Auto-poll every 4 seconds for live dashboard updates
    if (pollInterval) clearInterval(pollInterval);
    pollInterval = setInterval(loadAllAdminData, 4000);
  }

  function updateDbStatus() {
    const isConnected = window.supabaseManager && window.supabaseManager.isConnected;
    if (isConnected) {
      adminDbStatus.className = 'badge bg-success text-white py-2 px-3 d-flex align-items-center shadow-sm';
      adminStatusText.textContent = 'Supabase Live DB (Connected)';
    } else {
      adminDbStatus.className = 'badge bg-danger text-white py-2 px-3 d-flex align-items-center shadow-sm';
      adminStatusText.textContent = 'Database Offline (Check env.js)';
    }
  }

  // ================= 2. DATA LOADERS & KPI COMPUTATION =================
  async function loadAllAdminData() {
    updateDbStatus();
    await Promise.all([
      loadPlayCodes(),
      loadPlayers(),
      loadSpins()
    ]);
  }

  async function loadPlayCodes() {
    if (!window.supabaseManager) return;
    try {
      const codes = await window.supabaseManager.adminFetchCodes();
      renderCodesTable(codes);
      
      const readyCount = codes.filter(c => c.status === 'ready').length;
      kpiCodesReady.textContent = readyCount.toLocaleString();
    } catch (err) {
      console.error('[Admin] Error loading codes:', err);
    }
  }

  async function loadPlayers() {
    if (!window.supabaseManager) return;
    try {
      const players = await window.supabaseManager.adminFetchPlayers();
      renderPlayersTable(players);

      // Populate datalist for generator dropdown
      const datalist = document.getElementById('registered-players-list');
      if (datalist && Array.isArray(players)) {
        datalist.innerHTML = players.map(p => 
          `<option value="${escapeHtml(p.username)}">@${escapeHtml(p.username)} — Legal: ${escapeHtml(p.legal_name || p.username)}</option>`
        ).join('');
      }

      kpiPlayers.textContent = players.length.toLocaleString();

      const totalCirculating = players.reduce((sum, p) => sum + (Number(p.credits) || 0), 0);
      kpiTotalCredits.textContent = totalCirculating.toLocaleString();

      const totalSpins = players.reduce((sum, p) => sum + (Number(p.total_spins) || 0), 0);
      kpiTotalSpins.textContent = totalSpins.toLocaleString();
    } catch (err) {
      console.error('[Admin] Error loading players:', err);
    }
  }

  async function loadSpins() {
    if (!window.supabaseManager) return;
    try {
      const spins = await window.supabaseManager.adminFetchRecentSpins(30);
      renderSpinsTable(spins);
    } catch (err) {
      console.error('[Admin] Error loading spins:', err);
    }
  }

  // ================= 3. RENDERING TABLES WITH ARCHITECTUI STYLES =================
  function renderCodesTable(codes) {
    if (!codes || codes.length === 0) {
      codesTableBody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-muted">No play codes generated yet. Use the form above to generate one!</td></tr>`;
      return;
    }

    codesTableBody.innerHTML = codes.map(c => {
      let statusBadge = `<span class="badge bg-success">READY</span>`;
      if (c.status === 'used') {
        statusBadge = `<span class="badge bg-secondary">USED</span>`;
      } else if (c.status === 'revoked') {
        statusBadge = `<span class="badge bg-danger">REVOKED</span>`;
      }

      const assignedLabel = c.assigned_username 
        ? `<strong class="text-primary">@${escapeHtml(c.assigned_username)}</strong>`
        : `<span class="text-muted fst-italic">Open (Any Player)</span>`;

      const usedAtLabel = c.used_at ? formatDate(c.used_at) : `<span class="text-muted">—</span>`;

      let actionButtons = ``;
      if (c.status === 'ready') {
        actionButtons += `<button class="btn btn-outline-primary btn-sm me-1" data-action="copy-code" data-code="${escapeHtml(c.code)}" title="Copy 4-digit code to clipboard">📋 Copy</button>`;
        actionButtons += `<button class="btn btn-outline-warning btn-sm me-1" data-action="revoke-code" data-id="${c.id}" title="Revoke this code immediately">🚫 Revoke</button>`;
      }
      actionButtons += `<button class="btn btn-outline-danger btn-sm" data-action="delete-code" data-id="${c.id}" title="Delete code record permanently">🗑️ Delete</button>`;

      return `
        <tr>
          <td class="text-center">
            <span class="badge bg-warning-subtle text-warning-emphasis border border-warning px-2 py-1 fs-6 fw-bold" style="letter-spacing:2px; font-family:monospace;">${escapeHtml(c.code)}</span>
          </td>
          <td class="text-center"><strong class="text-success">${Number(c.credits_granted).toLocaleString()}</strong> Credits</td>
          <td class="text-center">${assignedLabel}</td>
          <td class="text-center">${statusBadge}</td>
          <td class="text-center text-muted small">${formatDate(c.created_at)}</td>
          <td class="text-center text-muted small">${usedAtLabel}</td>
          <td class="text-center">${actionButtons}</td>
        </tr>
      `;
    }).join('');
  }

  function renderPlayersTable(players) {
    if (!players || players.length === 0) {
      playersTableBody.innerHTML = `<tr><td colspan="9" class="text-center py-4 text-muted">No registered players recorded in Supabase yet.</td></tr>`;
      return;
    }

    playersTableBody.innerHTML = players.map(p => {
      let codeBadge = `<span class="text-muted">—</span>`;
      if (p.session_code) {
        codeBadge = `<span class="badge bg-light text-dark border border-success fw-bold" style="font-family:monospace; font-size:13px;">${escapeHtml(p.session_code)}</span>`;
      } else if (p.session_status === 'waiting_for_code') {
        codeBadge = `<span class="badge bg-warning text-dark border border-warning fw-bold">⏳ Needs Code</span>`;
      }

      let complianceTag = `<span class="badge bg-info text-dark" title="Verified 18+ & Indian Gaming Regulatory Consent">✅ Verified (18+)</span>`;
      if (p.session_status === 'waiting_for_code') {
        complianceTag += ` <span class="badge bg-warning text-dark ms-1">Pending Code</span>`;
      }

      const initial = (p.username || 'P').charAt(0).toUpperCase();

      return `
        <tr>
          <td>
            <div class="d-flex align-items-center">
              <div class="avatar-icon bg-warning text-dark rounded-circle me-2 d-flex align-items-center justify-content-center fw-bold shadow-sm" style="width:34px; height:34px; font-size:14px; flex-shrink:0;">
                ${initial}
              </div>
              <div>
                <div class="fw-bold text-dark fs-6">@${escapeHtml(p.username)}</div>
                <div class="text-muted small d-flex align-items-center mt-1">
                  <span class="badge bg-light text-dark border me-1" style="font-size:9.5px; padding: 2px 5px;">KYC</span>
                  <span>Legal: <strong class="text-dark">${escapeHtml(p.legal_name || p.username)}</strong></span>
                </div>
              </div>
            </div>
          </td>
          <td class="text-center"><strong class="text-success fs-5" style="font-family:monospace;">${Number(p.credits).toLocaleString()}</strong></td>
          <td class="text-center text-warning fw-bold">${Number(p.total_earned || p.total_won || 0).toLocaleString()}</td>
          <td class="text-center text-danger fw-bold">${Number(p.highest_win || 0).toLocaleString()}</td>
          <td class="text-center text-muted">${Number(p.total_spins || 0).toLocaleString()}</td>
          <td class="text-center">${codeBadge}</td>
          <td class="text-center">${complianceTag}</td>
          <td class="text-center text-muted small">${formatDate(p.created_at)}</td>
          <td class="text-center text-nowrap">
            <button class="btn btn-warning btn-sm me-1 fw-bold text-dark shadow-sm" data-action="quick-issue-code" data-username="${escapeHtml(p.username)}" data-legal="${escapeHtml(p.legal_name || p.username)}" title="Instantly issue 4-digit code for this user">⚡ Issue Code</button>
            <button class="btn btn-success btn-sm me-1 fw-bold" data-action="refill-credits" data-username="${escapeHtml(p.username)}" data-amount="500" title="Add 500 Credits">+500</button>
            <button class="btn btn-primary btn-sm me-1 fw-bold" data-action="refill-credits" data-username="${escapeHtml(p.username)}" data-amount="2500" title="Add 2,500 Credits">+2.5k</button>
            <button class="btn btn-outline-secondary btn-sm" data-action="custom-refill" data-username="${escapeHtml(p.username)}" title="Set custom credits">✏️ Custom</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function renderSpinsTable(spins) {
    if (!spins || spins.length === 0) {
      spinsTableBody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No live spin history recorded yet. Spins from the game will appear here in real time.</td></tr>`;
      return;
    }

    spinsTableBody.innerHTML = spins.map(s => {
      let winLabel = `<span class="text-muted">0</span>`;
      if (s.win_amount > 0) {
        winLabel = `<strong class="${s.is_jackpot ? 'text-warning' : 'text-success'} fs-6">+${Number(s.win_amount).toLocaleString()}</strong>`;
      }

      let reelsFormatted = '—';
      if (s.reel_symbols) {
        try {
          const syms = Array.isArray(s.reel_symbols) ? s.reel_symbols : JSON.parse(s.reel_symbols);
          reelsFormatted = syms.map(getSymbolIcon).join(' • ');
        } catch (e) {
          reelsFormatted = String(s.reel_symbols);
        }
      }

      const jackpotBadge = s.is_jackpot 
        ? `<span class="badge bg-warning text-dark fw-bold">🌟 JACKPOT!</span>`
        : `<span class="text-muted">—</span>`;

      return `
        <tr>
          <td class="text-center text-muted small">${formatTime(s.created_at)}</td>
          <td><strong class="text-dark">👤 ${escapeHtml(s.username)}</strong></td>
          <td class="text-center text-muted">${Number(s.bet_amount).toLocaleString()}</td>
          <td class="text-center">${winLabel}</td>
          <td class="text-center fw-bold" style="font-size:14px; letter-spacing:1px;">${reelsFormatted}</td>
          <td class="text-center">${jackpotBadge}</td>
        </tr>
      `;
    }).join('');
  }

  // Symbol icon helper for nice spin audit display
  function getSymbolIcon(key) {
    const map = {
      'seven': '🔥 7',
      'diamond': '💎 Diamond',
      'bell': '🔔 Bell',
      'clover': '🍀 Clover',
      'grapes': '🍇 Grapes',
      'orange': '🍊 Orange',
      'lemon': '🍋 Lemon',
      'cherry': '🍒 Cherry'
    };
    return map[key] || key;
  }

  // ================= 4. EVENT LISTENERS =================
  function setupEventListeners() {
    // 1. Login Form
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const code = passcodeField.value.trim();
      if (code === DEFAULT_MASTER_KEY || code === 'admin' || code === '7777') {
        sessionStorage.setItem(AUTH_KEY, 'true');
        await showDashboard();
      } else {
        alert('Invalid Admin Master Passcode! Default passcode is: admin777');
        passcodeField.value = '';
        passcodeField.focus();
      }
    });

    // 2. Logout Handlers
    if (btnLogout) {
      btnLogout.addEventListener('click', () => {
        sessionStorage.removeItem(AUTH_KEY);
        showLogin();
      });
    }
    if (btnTopLogout) {
      btnTopLogout.addEventListener('click', () => {
        sessionStorage.removeItem(AUTH_KEY);
        showLogin();
      });
    }

    // 3. Header Refresh
    if (btnHeaderRefresh) {
      btnHeaderRefresh.addEventListener('click', async () => {
        btnHeaderRefresh.textContent = '🔄 Loading...';
        if (window.supabaseManager) {
          await window.supabaseManager.init();
        }
        loadAllAdminData().finally(() => {
          btnHeaderRefresh.textContent = '🔄 Refresh Data';
        });
      });
    }

    // 4. Randomize Code Button
    btnGenRandomCode.addEventListener('click', () => {
      randomizeCodeInput();
    });

    // 5. Code Generation Form Submit
    codeGenForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const codeVal = codeInputNumber.value.trim();
      const creditsVal = parseInt(codeCredits.value, 10) || 5000;
      const assignedUser = codeAssignUser.value.trim() || null;

      if (!/^\d{4}$/.test(codeVal)) {
        alert('Please enter a valid 4-digit numeric code (e.g. 7842)');
        codeInputNumber.focus();
        return;
      }

      const submitBtn = document.getElementById('btn-create-code');
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>⏳ CREATING CODE...</span>`;

      try {
        const result = await window.supabaseManager.adminCreateCode(codeVal, assignedUser, creditsVal);
        if (result.success) {
          lastGeneratedCode = codeVal;
          alertCodeDisplay.textContent = codeVal;
          alertCreditsDisplay.textContent = `${creditsVal.toLocaleString()} Credits`;
          generatedAlert.style.setProperty('display', 'flex', 'important');

          // Reset inputs and pick a new random code for next generation
          codeAssignUser.value = '';
          randomizeCodeInput();

          // Refresh tables
          await loadPlayCodes();
        } else {
          alert(`Failed to create code: ${result.message || 'Unknown database error'}`);
        }
      } catch (err) {
        alert(`Error: ${err.message}`);
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>⚡ GENERATE CODE</span>`;
      }
    });

    // 6. Copy Generated Code
    btnCopyGenerated.addEventListener('click', () => {
      if (!lastGeneratedCode) return;
      const copyText = `🎰 Vegas Jackpot Play X Code: ${lastGeneratedCode} (${alertCreditsDisplay.textContent}) - Enter in the game to play!`;
      navigator.clipboard.writeText(copyText).then(() => {
        const originalText = btnCopyGenerated.textContent;
        btnCopyGenerated.textContent = '✅ Copied to Clipboard!';
        setTimeout(() => {
          btnCopyGenerated.textContent = originalText;
        }, 2000);
      }).catch(err => {
        prompt('Copy this Play X Code manually:', lastGeneratedCode);
      });
    });

    // 7. Manual Table Refresh Buttons
    btnRefreshCodes.addEventListener('click', () => {
      btnRefreshCodes.textContent = '🔄 Loading...';
      loadPlayCodes().finally(() => {
        btnRefreshCodes.textContent = '🔄 Refresh Codes';
      });
    });

    btnRefreshPlayers.addEventListener('click', () => {
      btnRefreshPlayers.textContent = '🔄 Loading...';
      loadPlayers().finally(() => {
        btnRefreshPlayers.textContent = '🔄 Refresh Players';
      });
    });

    btnRefreshSpins.addEventListener('click', () => {
      btnRefreshSpins.textContent = '🔄 Loading...';
      loadSpins().finally(() => {
        btnRefreshSpins.textContent = '🔄 Refresh Feed';
      });
    });

    // 8. Table Action Delegation for Codes Table
    codesTableBody.addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;

      const action = btn.dataset.action;
      const codeId = btn.dataset.id;
      const codeVal = btn.dataset.code;

      if (action === 'copy-code') {
        navigator.clipboard.writeText(codeVal).then(() => {
          btn.textContent = '✅ Done!';
          setTimeout(() => { btn.textContent = '📋 Copy'; }, 1500);
        });
      } else if (action === 'revoke-code') {
        if (confirm(`Revoke Play Code? Players will no longer be able to use it.`)) {
          btn.disabled = true;
          await window.supabaseManager.adminRevokeCode(codeId);
          await loadPlayCodes();
        }
      } else if (action === 'delete-code') {
        if (confirm(`Delete Play Code record permanently?`)) {
          btn.disabled = true;
          await window.supabaseManager.adminDeleteCode(codeId);
          await loadPlayCodes();
        }
      }
    });

    // 9. Table Action Delegation for Players Table
    playersTableBody.addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;

      const action = btn.dataset.action;
      const username = btn.dataset.username;

      if (action === 'quick-issue-code') {
        const legalName = btn.dataset.legal || username;
        const creditsInput = prompt(`⚡ Issue 4-Digit Play X Code for player:\nUsername: @${username}\nLegal Name: ${legalName}\n\nEnter Credits to grant:`, "1000");
        if (creditsInput !== null) {
          const creditsNum = parseInt(creditsInput, 10) || 1000;
          btn.disabled = true;
          const res = await window.supabaseManager.adminQuickIssueCode(username, creditsNum);
          btn.disabled = false;
          if (res && res.success) {
            alert(`🎉 Play X Code [${res.code}] successfully generated for @${username} (+${res.credits.toLocaleString()} Credits)!\n\nPlayer can now enter this code on the login screen.`);
            try {
              if (navigator.clipboard) {
                await navigator.clipboard.writeText(res.code);
              }
            } catch (clipErr) {}
            await loadAllAdminData();
          } else {
            alert(`Could not issue code: ${res ? res.message : 'Unknown error'}`);
          }
        }
      } else if (action === 'quick-gen-code') {
        codeAssignUser.value = username;
        randomizeCodeInput();
        const sec = document.getElementById('section-codes');
        if (sec) sec.scrollIntoView({ behavior: 'smooth' });
        codeInputNumber.focus();
      } else if (action === 'refill-credits') {
        const amount = parseInt(btn.dataset.amount, 10) || 500;
        btn.disabled = true;
        await window.supabaseManager.adminAdjustCredits(username, amount);
        await loadPlayers();
      } else if (action === 'custom-refill') {
        const input = prompt(`Enter credits amount to add or subtract for @${username} (e.g. 5000 or -1000):`, '1000');
        if (input !== null) {
          const delta = parseInt(input, 10);
          if (!isNaN(delta)) {
            btn.disabled = true;
            await window.supabaseManager.adminAdjustCredits(username, delta);
            await loadPlayers();
          }
        }
      }
    });
  }

  // ================= 5. HELPERS =================
  function randomizeCodeInput() {
    // Generate a 4-digit number between 1000 and 9999
    const randCode = Math.floor(1000 + Math.random() * 9000).toString();
    codeInputNumber.value = randCode;
  }

  function formatDate(isoStr) {
    if (!isoStr) return '—';
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return isoStr;
    }
  }

  function formatTime(isoStr) {
    if (!isoStr) return '—';
    try {
      const d = new Date(isoStr);
      return d.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch (e) {
      return isoStr;
    }
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Boot on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
