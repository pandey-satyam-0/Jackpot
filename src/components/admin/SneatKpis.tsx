import React from 'react';

interface SneatKpisProps {
  playersCount: number;
  readyCodesCount: number;
  totalCredits: number;
  totalSpins: number;
}

export const SneatKpis: React.FC<SneatKpisProps> = ({
  playersCount,
  readyCodesCount,
  totalCredits,
  totalSpins
}) => {
  return (
    <div className="sneat-kpi-grid">
      {/* 1. Players */}
      <div className="sneat-card sneat-kpi-card">
        <div>
          <div className="sneat-kpi-title">REGISTERED PLAYERS</div>
          <div className="sneat-kpi-value">{playersCount.toLocaleString()}</div>
          <div className="sneat-kpi-subtitle">Verified Indian 18+ Profiles</div>
        </div>
        <div className="sneat-kpi-icon-wrap primary">👥</div>
      </div>

      {/* 2. Ready Codes */}
      <div className="sneat-card sneat-kpi-card">
        <div>
          <div className="sneat-kpi-title">PLAY X CODES (READY)</div>
          <div className="sneat-kpi-value">{readyCodesCount.toLocaleString()}</div>
          <div className="sneat-kpi-subtitle">Unused 4-Digit Access Codes</div>
        </div>
        <div className="sneat-kpi-icon-wrap success">🔑</div>
      </div>

      {/* 3. Circulating Credits */}
      <div className="sneat-card sneat-kpi-card">
        <div>
          <div className="sneat-kpi-title">CIRCULATING CREDITS</div>
          <div className="sneat-kpi-value">{totalCredits.toLocaleString()}</div>
          <div className="sneat-kpi-subtitle">Total Balance Across Players</div>
        </div>
        <div className="sneat-kpi-icon-wrap warning">💰</div>
      </div>

      {/* 4. Total Spins */}
      <div className="sneat-card sneat-kpi-card">
        <div>
          <div className="sneat-kpi-title">TOTAL SPINS AUDIT</div>
          <div className="sneat-kpi-value">{totalSpins.toLocaleString()}</div>
          <div className="sneat-kpi-subtitle">Lifetime Spins Recorded</div>
        </div>
        <div className="sneat-kpi-icon-wrap info">🎰</div>
      </div>
    </div>
  );
};
