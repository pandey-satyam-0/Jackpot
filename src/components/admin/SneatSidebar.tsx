import React from 'react';

interface SneatSidebarProps {
  activeSection: string;
  readyCodesCount?: number;
  playersCount?: number;
  onSelectSection: (section: string) => void;
}

export const SneatSidebar: React.FC<SneatSidebarProps> = ({
  activeSection,
  readyCodesCount = 0,
  playersCount = 0,
  onSelectSection
}) => {
  return (
    <aside className="sneat-sidebar">
      {/* Brand */}
      <div className="sneat-brand">
        <div className="sneat-brand-icon">🎰</div>
        <div>
          <div className="sneat-brand-text">Sneat Jackpot</div>
          <div style={{ fontSize: '0.7rem', color: '#a1acb8', fontWeight: 600, textTransform: 'uppercase' }}>
            Vegas Master Admin
          </div>
        </div>
      </div>

      {/* Menu */}
      <ul className="sneat-menu">
        <li className="sneat-menu-header">DASHBOARDS</li>

        <li>
          <button
            type="button"
            className={`sneat-menu-item ${activeSection === 'overview' ? 'active' : ''}`}
            onClick={() => onSelectSection('overview')}
          >
            <span>📊</span>
            <span>Dashboard Overview</span>
          </button>
        </li>

        <li className="sneat-menu-header">CASINO OPERATIONS</li>

        <li>
          <button
            type="button"
            className={`sneat-menu-item ${activeSection === 'codes' ? 'active' : ''}`}
            onClick={() => onSelectSection('codes')}
          >
            <span>🔑</span>
            <span style={{ flex: 1 }}>4-Digit Play Codes</span>
            {readyCodesCount > 0 && (
              <span className="sneat-badge sneat-badge-success" style={{ fontSize: '0.7rem', padding: '2px 6px' }}>
                {readyCodesCount}
              </span>
            )}
          </button>
        </li>

        <li>
          <button
            type="button"
            className={`sneat-menu-item ${activeSection === 'players' ? 'active' : ''}`}
            onClick={() => onSelectSection('players')}
          >
            <span>👥</span>
            <span style={{ flex: 1 }}>Player Profiles (KYC)</span>
            {playersCount > 0 && (
              <span className="sneat-badge sneat-badge-primary" style={{ fontSize: '0.7rem', padding: '2px 6px' }}>
                {playersCount}
              </span>
            )}
          </button>
        </li>

        <li>
          <button
            type="button"
            className={`sneat-menu-item ${activeSection === 'spins' ? 'active' : ''}`}
            onClick={() => onSelectSection('spins')}
          >
            <span>📜</span>
            <span style={{ flex: 1 }}>Live Spin Audit Feed</span>
            <span className="sneat-badge sneat-badge-warning" style={{ fontSize: '0.65rem', padding: '2px 5px' }}>
              LIVE
            </span>
          </button>
        </li>

        <li className="sneat-menu-header">PLATFORM SHORTCUTS</li>

        <li>
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="sneat-menu-item"
          >
            <span>🎮</span>
            <span>Open Vegas Slot Game ↗</span>
          </a>
        </li>

        <li>
          <a
            href="https://uawwjrvnfbrpoqlypart.supabase.co"
            target="_blank"
            rel="noreferrer"
            className="sneat-menu-item"
          >
            <span>☁️</span>
            <span>Supabase Console ↗</span>
          </a>
        </li>
      </ul>
    </aside>
  );
};
