import React from 'react';

interface SneatSidebarProps {
  activeSection: string;
  onSelectSection: (section: string) => void;
}

export const SneatSidebar: React.FC<SneatSidebarProps> = ({
  activeSection,
  onSelectSection
}) => {
  return (
    <aside className="sneat-sidebar">
      {/* Brand */}
      <div className="sneat-brand">
        <div className="sneat-brand-icon">🎰</div>
        <span className="sneat-brand-text">Sneat Jackpot</span>
      </div>

      {/* Menu */}
      <ul className="sneat-menu">
        <li className="sneat-menu-header">MANAGEMENT</li>

        <li>
          <button
            type="button"
            className={`sneat-menu-item ${activeSection === 'codes' ? 'active' : ''}`}
            onClick={() => onSelectSection('codes')}
          >
            <span>🔑</span>
            <span>4-Digit Play Codes</span>
          </button>
        </li>

        <li>
          <button
            type="button"
            className={`sneat-menu-item ${activeSection === 'players' ? 'active' : ''}`}
            onClick={() => onSelectSection('players')}
          >
            <span>👥</span>
            <span>Registered Players</span>
          </button>
        </li>

        <li>
          <button
            type="button"
            className={`sneat-menu-item ${activeSection === 'spins' ? 'active' : ''}`}
            onClick={() => onSelectSection('spins')}
          >
            <span>📜</span>
            <span>Live Spin Audit</span>
          </button>
        </li>

        <li className="sneat-menu-header">PLATFORM</li>

        <li>
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="sneat-menu-item"
          >
            <span>🎮</span>
            <span>Launch Slot Game ↗</span>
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
