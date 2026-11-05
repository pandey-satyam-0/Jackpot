import React, { useState } from 'react';

interface SneatNavbarProps {
  isConnected: boolean;
  onToggleMobileMenu?: () => void;
  onRefresh: () => void;
  onLogout: () => void;
}

export const SneatNavbar: React.FC<SneatNavbarProps> = ({
  isConnected,
  onToggleMobileMenu,
  onRefresh,
  onLogout
}) => {
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const handleRefreshClick = async () => {
    setIsRefreshing(true);
    await onRefresh();
    setTimeout(() => setIsRefreshing(false), 600);
  };

  return (
    <nav
      className="layout-navbar container-xxl navbar-detached navbar navbar-expand-xl align-items-center bg-navbar-theme"
      id="layout-navbar"
    >
      {/* Mobile Menu Toggle Button */}
      {onToggleMobileMenu && (
        <div className="layout-menu-toggle navbar-nav align-items-xl-center me-4 me-xl-0 d-xl-none">
          <button
            type="button"
            className="nav-item nav-link px-0 me-xl-6 btn btn-link text-body"
            onClick={onToggleMobileMenu}
          >
            <i className="icon-base bx bx-menu icon-md"></i>
          </button>
        </div>
      )}

      <div className="navbar-nav-right d-flex align-items-center justify-content-between w-100" id="navbar-collapse">
        {/* Left Side: Live Database Connectivity Pill */}
        <div className="navbar-nav align-items-center">
          <div className="nav-item d-flex align-items-center">
            {isConnected ? (
              <span className="badge bg-label-success d-inline-flex align-items-center gap-1.5 py-2 px-3 fs-tiny">
                <span className="badge-dot bg-success me-1"></span>
                <i className="bx bx-check-shield"></i>
                <span className="fw-semibold">Supabase PostgreSQL Live (Connected)</span>
              </span>
            ) : (
              <span className="badge bg-label-warning d-inline-flex align-items-center gap-1.5 py-2 px-3 fs-tiny">
                <span className="badge-dot bg-warning me-1"></span>
                <i className="bx bx-wifi-off"></i>
                <span className="fw-semibold">Supabase Offline (Local Fallback)</span>
              </span>
            )}
          </div>
        </div>

        {/* Right Side: Quick Action Buttons & Admin Profile */}
        <ul className="navbar-nav flex-row align-items-center gap-2">
          {/* Refresh Data Button */}
          <li className="nav-item">
            <button
              type="button"
              className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
              onClick={handleRefreshClick}
              disabled={isRefreshing}
              title="Force Sync with Supabase Database"
            >
              <i className={`bx bx-refresh ${isRefreshing ? 'bx-spin' : ''}`}></i>
              <span className="d-none d-sm-inline">{isRefreshing ? 'Syncing...' : 'Sync Database'}</span>
            </button>
          </li>

          {/* Quick Play Game Link */}
          <li className="nav-item">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1"
              title="Open Vegas 777 Slot Game in new tab"
            >
              <i className="bx bx-joystick"></i>
              <span className="d-none d-sm-inline">Play Game</span>
            </a>
          </li>

          {/* User Profile Dropdown */}
          <li className="nav-item navbar-dropdown dropdown-user dropdown position-relative">
            <button
              type="button"
              className="nav-link dropdown-toggle hide-arrow p-0 btn btn-link"
              onClick={() => setDropdownOpen(prev => !prev)}
            >
              <div className="avatar avatar-online">
                <img
                  src="/sneat-assets/img/avatars/1.png"
                  alt="Admin Avatar"
                  className="w-px-40 h-auto rounded-circle"
                />
              </div>
            </button>

            {dropdownOpen && (
              <ul
                className="dropdown-menu dropdown-menu-end show position-absolute end-0 mt-2 shadow"
                style={{ minWidth: '220px', zIndex: 1050 }}
              >
                <li>
                  <div className="dropdown-item py-2">
                    <div className="d-flex align-items-center">
                      <div className="flex-shrink-0 me-3">
                        <div className="avatar avatar-online">
                          <img
                            src="/sneat-assets/img/avatars/1.png"
                            alt="Admin"
                            className="w-px-40 h-auto rounded-circle"
                          />
                        </div>
                      </div>
                      <div className="flex-grow-1">
                        <h6 className="mb-0 fw-bold">Casino Admin</h6>
                        <small className="text-body-secondary">Master Operator</small>
                      </div>
                    </div>
                  </div>
                </li>
                <li>
                  <hr className="dropdown-divider my-1" />
                </li>
                <li>
                  <a
                    className="dropdown-item d-flex align-items-center"
                    href="https://supabase.com/dashboard"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <i className="bx bx-cog icon-md me-3"></i>
                    <span>Database Settings</span>
                  </a>
                </li>
                <li>
                  <a
                    className="dropdown-item d-flex align-items-center"
                    href="/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <i className="bx bx-joystick icon-md me-3"></i>
                    <span>Frontend Vegas Slot</span>
                  </a>
                </li>
                <li>
                  <hr className="dropdown-divider my-1" />
                </li>
                <li>
                  <button
                    type="button"
                    className="dropdown-item d-flex align-items-center text-danger"
                    onClick={() => {
                      setDropdownOpen(false);
                      onLogout();
                    }}
                  >
                    <i className="bx bx-power-off icon-md me-3"></i>
                    <span>Log Out</span>
                  </button>
                </li>
              </ul>
            )}
          </li>
        </ul>
      </div>
    </nav>
  );
};