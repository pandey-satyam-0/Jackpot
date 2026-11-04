import React from 'react';

interface SneatNavbarProps {
  isConnected: boolean;
  onRefresh: () => void;
  onLogout: () => void;
}

export const SneatNavbar: React.FC<SneatNavbarProps> = ({
  isConnected,
  onRefresh,
  onLogout
}) => {
  return (
    <header className="sneat-navbar">
      <div className="sneat-navbar-left">
        <div className={`sneat-db-badge ${isConnected ? 'connected' : 'offline'}`}>
          <span className="db-indicator-dot"></span>
          <span>{isConnected ? 'Supabase Live DB (Connected)' : 'Database Offline'}</span>
        </div>
      </div>

      <div className="sneat-navbar-right">
        <button
          type="button"
          className="sneat-btn sneat-btn-outline sneat-btn-sm"
          onClick={onRefresh}
          title="Refresh All Database Tables"
        >
          🔄 Refresh Data
        </button>

        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="sneat-btn sneat-btn-success sneat-btn-sm"
          title="Open Slot Machine in New Tab"
        >
          🎮 Open Game
        </a>

        <div className="sneat-avatar" title="Master Admin Controller">
          A
        </div>

        <button
          type="button"
          className="sneat-btn sneat-btn-outline sneat-btn-sm"
          onClick={onLogout}
          title="Sign out of Admin Suite"
        >
          Logout
        </button>
      </div>
    </header>
  );
};
