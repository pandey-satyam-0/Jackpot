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

  // Detect section from URL hash if provided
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

  // Isolate body styling for pure Sneat admin layout
  useEffect(() => {
    document.body.classList.add('admin-mode');
    document.body.classList.remove('game-mode');
    return () => {
      document.body.classList.remove('admin-mode');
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
    // Auto-poll every 3 seconds for realtime sync
    const interval = setInterval(loadAllData, 3000);
    return () => clearInterval(interval);
  }, [isAuthenticated, loadAllData]);

  const handleSelectSection = (sec: string) => {
    setActiveSection(sec);
    window.location.hash = `section-${sec}`;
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
    <div className="sneat-layout">
      {/* Sidebar */}
      <SneatSidebar
        activeSection={activeSection}
        readyCodesCount={readyCodesCount}
        playersCount={players.length}
        onSelectSection={handleSelectSection}
      />

      {/* Main Column */}
      <div className="sneat-main">
        {/* Top Navbar */}
        <SneatNavbar
          isConnected={isConnected}
          onRefresh={loadAllData}
          onLogout={handleLogout}
        />

        {/* Content Container */}
        <main className="sneat-container">
          {/* Page Header */}
          <div className="sneat-page-header">
            <div>
              <h1 className="sneat-page-title">
                <span>🛡️</span>
                <span>Sneat Casino Administration Suite</span>
              </h1>
              <p className="sneat-page-subtitle">
                Official Sneat Design Integration • Live Supabase PostgreSQL Backend • 4-Digit Play X Codes &amp; KYC Verification
              </p>
            </div>
            <div>
              <a
                href="/"
                target="_blank"
                rel="noreferrer"
                className="sneat-btn sneat-btn-primary"
              >
                🎮 Open Vegas Slot Game ↗
              </a>
            </div>
          </div>

          {/* Quick View Navigation Pill Bar */}
          <div className="sneat-nav-pills">
            <button
              type="button"
              className={`sneat-nav-pill ${activeSection === 'overview' ? 'active' : ''}`}
              onClick={() => handleSelectSection('overview')}
            >
              📊 All Overview
            </button>
            <button
              type="button"
              className={`sneat-nav-pill ${activeSection === 'codes' ? 'active' : ''}`}
              onClick={() => handleSelectSection('codes')}
            >
              🔑 4-Digit Play Codes ({readyCodesCount})
            </button>
            <button
              type="button"
              className={`sneat-nav-pill ${activeSection === 'players' ? 'active' : ''}`}
              onClick={() => handleSelectSection('players')}
            >
              👥 Registered Players ({players.length})
            </button>
            <button
              type="button"
              className={`sneat-nav-pill ${activeSection === 'spins' ? 'active' : ''}`}
              onClick={() => handleSelectSection('spins')}
            >
              📜 Live Spin Audit ({spins.length})
            </button>
          </div>

          {/* Realtime KPI Metrics */}
          <SneatKpis
            playersCount={players.length}
            readyCodesCount={readyCodesCount}
            totalCredits={totalCirculatingCredits}
            totalSpins={totalSpinsCount}
          />

          {/* VIEW MODE 1: OVERVIEW (All Sections) */}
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
        </main>
      </div>
    </div>
  );
};

export default SneatAdmin;
