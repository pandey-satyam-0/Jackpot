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

  const [activeSection, setActiveSection] = useState<string>('codes');
  const [codes, setCodes] = useState<PlayCode[]>([]);
  const [players, setPlayers] = useState<PlayerRecord[]>([]);
  const [spins, setSpins] = useState<SpinHistoryRecord[]>([]);
  const [isConnected, setIsConnected] = useState<boolean>(supabaseService.isConnected);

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
    // Auto-poll every 4 seconds for live sync
    const interval = setInterval(loadAllData, 4000);
    return () => clearInterval(interval);
  }, [isAuthenticated, loadAllData]);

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
        onSelectSection={sec => {
          setActiveSection(sec);
          const el = document.getElementById(`section-${sec}`);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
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
          {/* Page Title */}
          <div className="sneat-page-header">
            <div>
              <h1 className="sneat-page-title">Sneat Casino Administration Suite</h1>
              <p className="sneat-page-subtitle">
                Official Sneat Design Integration • Live Supabase PostgreSQL • 4-Digit Play X Codes &amp; KYC Verification
              </p>
            </div>
            <div>
              <a
                href="/"
                target="_blank"
                rel="noreferrer"
                className="sneat-btn sneat-btn-primary"
              >
                🎮 Open Slot Game Window
              </a>
            </div>
          </div>

          {/* KPI Metrics */}
          <SneatKpis
            playersCount={players.length}
            readyCodesCount={readyCodesCount}
            totalCredits={totalCirculatingCredits}
            totalSpins={totalSpinsCount}
          />

          {/* Section 1: 4-Digit Code Generator */}
          <CodeGeneratorCard
            players={players}
            onCodeCreated={loadAllData}
          />

          {/* Play Codes Table */}
          <PlayCodesTable
            codes={codes}
            onRefresh={loadAllData}
          />

          {/* Section 2: Registered Players Management (KYC & Legal Name Revealed) */}
          <PlayersTable
            players={players}
            onRefresh={loadAllData}
          />

          {/* Section 3: Live Realtime Spin Audit Feed */}
          <SpinAuditTable
            spins={spins}
            onRefresh={loadAllData}
          />
        </main>
      </div>
    </div>
  );
};
