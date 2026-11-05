import React, { useState, useEffect, useCallback } from 'react';
import { PlayCode, PlayerRecord, SpinHistoryRecord } from '../../types';
import { supabaseService } from '../../services/supabase';
import { SneatSidebar } from './SneatSidebar';
import { SneatNavbar } from './SneatNavbar';
import { SneatKpis } from './SneatKpis';
import { CodeGeneratorCard } from './CodeGeneratorCard';
import { PlayCodesTable } from './PlayCodesTable';
import { PlayersTable } from './PlayersTable';
import { SpinAuditTable } from './SpinAuditTable';
import { SneatLogin } from './SneatLogin';
import '../../styles/sneat.css';

const AUTH_STORAGE_KEY = 'jackpot_sneat_admin_auth';

export const SneatAdmin: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem(AUTH_STORAGE_KEY) === 'true';
  });

  // Detect active section from URL hash or default to overview
  const [activeSection, setActiveSection] = useState<string>(() => {
    const hash = window.location.hash.toLowerCase().replace('#section-', '').replace('#', '');
    if (['codes', 'players', 'spins', 'overview'].includes(hash)) {
      return hash;
    }
    return 'overview';
  });

  const [codes, setCodes] = useState<PlayCode[]>([]);
  const [players, setPlayers] = useState<PlayerRecord[]>([]);
  const [spins, setSpins] = useState<SpinHistoryRecord[]>([]);
  const [isConnected, setIsConnected] = useState<boolean>(supabaseService.isConnected);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  // Dynamically inject official Sneat stylesheets into head while Admin is mounted
  useEffect(() => {
    document.body.classList.add('admin-mode');
    document.body.classList.remove('game-mode');
    document.documentElement.classList.add('layout-menu-fixed', 'layout-compact');
    document.documentElement.setAttribute('data-template', 'vertical-menu-template-free');
    document.documentElement.setAttribute('data-assets-path', '/sneat-assets/');

    // Helper to inject link tag if not already present
    const injectStylesheet = (id: string, href: string) => {
      let link = document.getElementById(id) as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.id = id;
        link.rel = 'stylesheet';
        link.href = href;
        document.head.appendChild(link);
      }
    };

    injectStylesheet('sneat-google-fonts', 'https://fonts.googleapis.com/css2?family=Public+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500;1,600;1,700&display=swap');
    injectStylesheet('sneat-boxicons-css', '/sneat-assets/vendor/fonts/iconify-icons.css');
    injectStylesheet('sneat-core-css', '/sneat-assets/vendor/css/core.css');
    injectStylesheet('sneat-demo-css', '/sneat-assets/css/demo.css');
    injectStylesheet('sneat-page-auth', '/sneat-assets/vendor/css/pages/page-auth.css');

    return () => {
      document.body.classList.remove('admin-mode');
      document.documentElement.classList.remove('layout-menu-fixed', 'layout-compact');
      document.documentElement.removeAttribute('data-template');
      document.documentElement.removeAttribute('data-assets-path');

      // Clean up injected stylesheets when leaving admin
      ['sneat-google-fonts', 'sneat-boxicons-css', 'sneat-core-css', 'sneat-demo-css', 'sneat-page-auth'].forEach(id => {
        const el = document.getElementById(id);
        if (el && el.parentNode) {
          el.parentNode.removeChild(el);
        }
      });
    };
  }, []);

  const loadAllData = useCallback(async () => {
    setIsConnected(supabaseService.isConnected);
    try {
      const [fetchedCodes, fetchedPlayers, fetchedSpins] = await Promise.all([
        supabaseService.adminFetchCodes(),
        supabaseService.adminFetchPlayers(),
        supabaseService.adminFetchSpins(30)
      ]);
      setCodes(fetchedCodes);
      setPlayers(fetchedPlayers);
      setSpins(fetchedSpins);
    } catch (err) {
      console.error('[Sneat Admin] Load data error:', err);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;

    loadAllData();
    // Realtime polling sync every 3.5s
    const interval = setInterval(loadAllData, 3500);
    return () => clearInterval(interval);
  }, [isAuthenticated, loadAllData]);

  const handleSelectSection = (sec: string) => {
    setActiveSection(sec);
    window.location.hash = `section-${sec}`;
    setIsMobileMenuOpen(false);
  };

  if (!isAuthenticated) {
    return (
      <SneatLogin
        onLogin={() => {
          sessionStorage.setItem(AUTH_STORAGE_KEY, 'true');
          setIsAuthenticated(true);
        }}
      />
    );
  }

  // Compute KPIs
  const readyCodesCount = codes.filter(c => c.status === 'ready').length;
  const totalCirculatingCredits = players.reduce((sum, p) => sum + (Number(p.credits) || 0), 0);
  const totalSpinsCount = players.reduce((sum, p) => sum + (Number(p.total_spins) || 0), 0);

  const handleLogout = () => {
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    setIsAuthenticated(false);
  };

  return (
    <div className={`layout-wrapper layout-content-navbar ${isMobileMenuOpen ? 'layout-menu-expanded' : ''}`}>
      <div className="layout-container">
        {/* Official Sneat Sidebar Menu */}
        <SneatSidebar
          activeSection={activeSection}
          readyCodesCount={readyCodesCount}
          playersCount={players.length}
          onSelectSection={handleSelectSection}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        {/* Layout Page Column */}
        <div className="layout-page">
          {/* Official Sneat Detached Navbar */}
          <SneatNavbar
            isConnected={isConnected}
            onToggleMobileMenu={() => setIsMobileMenuOpen(prev => !prev)}
            onRefresh={loadAllData}
            onLogout={handleLogout}
          />

          {/* Content Wrapper */}
          <div className="content-wrapper">
            <div className="container-xxl flex-grow-1 container-p-y">
              {/* Quick Section Switcher Pills */}
              <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-2">
                <div className="nav-align-top">
                  <ul className="nav nav-pills flex-wrap gap-2">
                    <li className="nav-item">
                      <button
                        type="button"
                        className={`nav-link ${activeSection === 'overview' ? 'active' : ''}`}
                        onClick={() => handleSelectSection('overview')}
                      >
                        <i className="bx bx-home-smile me-1"></i> All Overview
                      </button>
                    </li>
                    <li className="nav-item">
                      <button
                        type="button"
                        className={`nav-link ${activeSection === 'codes' ? 'active' : ''}`}
                        onClick={() => handleSelectSection('codes')}
                      >
                        <i className="bx bx-key me-1"></i> 4-Digit Play Codes ({readyCodesCount})
                      </button>
                    </li>
                    <li className="nav-item">
                      <button
                        type="button"
                        className={`nav-link ${activeSection === 'players' ? 'active' : ''}`}
                        onClick={() => handleSelectSection('players')}
                      >
                        <i className="bx bx-user me-1"></i> Player Profiles ({players.length})
                      </button>
                    </li>
                    <li className="nav-item">
                      <button
                        type="button"
                        className={`nav-link ${activeSection === 'spins' ? 'active' : ''}`}
                        onClick={() => handleSelectSection('spins')}
                      >
                        <i className="bx bx-history me-1"></i> Live Spin Audit ({spins.length})
                      </button>
                    </li>
                  </ul>
                </div>

                <div>
                  <a
                    href="/"
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary d-inline-flex align-items-center gap-1 shadow-sm"
                  >
                    <i className="bx bx-joystick"></i> Open Vegas Slot Game ↗
                  </a>
                </div>
              </div>

              {/* Realtime KPI Metrics & Welcome Banner */}
              <SneatKpis
                playersCount={players.length}
                readyCodesCount={readyCodesCount}
                totalCredits={totalCirculatingCredits}
                totalSpins={totalSpinsCount}
                onOpenCodes={() => handleSelectSection('codes')}
              />

              {/* VIEW MODE 1: OVERVIEW (All Sections Combined) */}
              {activeSection === 'overview' && (
                <>
                  {/* 4-Digit Code Generator Card */}
                  <CodeGeneratorCard
                    players={players}
                    onCodeCreated={loadAllData}
                  />

                  {/* Active & Historical Codes Table */}
                  <PlayCodesTable
                    codes={codes}
                    onRefresh={loadAllData}
                  />

                  {/* Registered Players Management (KYC & Balances) */}
                  <PlayersTable
                    players={players}
                    onRefresh={loadAllData}
                  />

                  {/* Live Realtime Spin Audit Feed */}
                  <SpinAuditTable
                    spins={spins}
                    onRefresh={loadAllData}
                  />
                </>
              )}

              {/* VIEW MODE 2: 4-DIGIT PLAY CODES */}
              {activeSection === 'codes' && (
                <>
                  <CodeGeneratorCard
                    players={players}
                    onCodeCreated={loadAllData}
                  />
                  <PlayCodesTable
                    codes={codes}
                    onRefresh={loadAllData}
                  />
                </>
              )}

              {/* VIEW MODE 3: REGISTERED PLAYERS & KYC */}
              {activeSection === 'players' && (
                <PlayersTable
                  players={players}
                  onRefresh={loadAllData}
                />
              )}

              {/* VIEW MODE 4: LIVE SPIN AUDIT */}
              {activeSection === 'spins' && (
                <SpinAuditTable
                  spins={spins}
                  onRefresh={loadAllData}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Overlay for mobile sidebar */}
      {isMobileMenuOpen && (
        <div
          className="layout-overlay layout-menu-toggle"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};

export default SneatAdmin;
