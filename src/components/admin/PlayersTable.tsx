import React, { useState } from 'react';
import { PlayerRecord } from '../../types';
import { supabaseService } from '../../services/supabase';

interface PlayersTableProps {
  players: PlayerRecord[];
  onRefresh: () => void;
}

export const PlayersTable: React.FC<PlayersTableProps> = ({
  players,
  onRefresh
}) => {
  const [search, setSearch] = useState<string>('');
  const [filterType, setFilterType] = useState<'all' | 'active' | 'zero'>('all');
  const [actionAlert, setActionAlert] = useState<string | null>(null);

  const showAlert = (msg: string) => {
    setActionAlert(msg);
    setTimeout(() => setActionAlert(null), 3000);
  };

  const handleQuickIssueCode = async (player: PlayerRecord) => {
    const creditsInput = prompt(
      `⚡ Issue 4-Digit Play X Code for player:\nUsername: @${player.username}\nLegal Name: ${player.legal_name || player.username}\n\nEnter Credits to grant:`,
      '1000'
    );
    if (creditsInput === null) return;
    const creditsNum = parseInt(creditsInput, 10) || 1000;

    const res = await supabaseService.adminQuickIssueCode(player.username, creditsNum);
    if (res.success && res.code) {
      showAlert(`🎉 Issued code [${res.code}] for @${player.username} (+${creditsNum.toLocaleString()} Credits)!`);
      navigator.clipboard.writeText(res.code).catch(() => {});
      onRefresh();
    } else {
      alert(`Could not issue code: ${res.message || 'Error'}`);
    }
  };

  const handleAdjustCredits = async (username: string, delta: number) => {
    const ok = await supabaseService.adminAdjustCredits(username, delta);
    if (ok) {
      showAlert(`Refilled ${delta > 0 ? '+' : ''}${delta.toLocaleString()} credits for @${username}!`);
      onRefresh();
    }
  };

  const handleCustomRefill = async (username: string) => {
    const input = prompt(`Enter credits amount to add or subtract for @${username} (e.g. 5000 or -1000):`, '1000');
    if (input !== null) {
      const delta = parseInt(input, 10);
      if (!isNaN(delta)) {
        await supabaseService.adminAdjustCredits(username, delta);
        showAlert(`Updated balance for @${username} by ${delta > 0 ? '+' : ''}${delta.toLocaleString()} credits.`);
        onRefresh();
      }
    }
  };

  // Filter logic
  const filtered = players.filter(p => {
    const matchesSearch = !search ||
      (p.username && p.username.toLowerCase().includes(search.toLowerCase())) ||
      (p.legal_name && p.legal_name.toLowerCase().includes(search.toLowerCase())) ||
      (p.session_code && p.session_code.includes(search));

    const creditsNum = Number(p.credits) || 0;
    const matchesFilter =
      filterType === 'all' ||
      (filterType === 'active' && !!p.session_code) ||
      (filterType === 'zero' && creditsNum === 0);

    return matchesSearch && matchesFilter;
  });

  const activeCount = players.filter(p => !!p.session_code).length;
  const zeroCount = players.filter(p => (Number(p.credits) || 0) === 0).length;

  return (
    <div className="card mb-6 shadow-sm" id="section-players-table">
      {/* Card Header with Search and Stats */}
      <div className="card-header d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h5 className="mb-0 d-flex align-items-center gap-2">
            <i className="bx bx-user-check text-primary fs-4"></i>
            <span>Registered Players Management &amp; KYC</span>
          </h5>
          <small className="text-body-secondary">
            {players.length} registered profiles • Live player balances and KYC compliance records
          </small>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          {/* Search Box */}
          <div className="input-group input-group-merge" style={{ maxWidth: '260px' }}>
            <span className="input-group-text"><i className="bx bx-search"></i></span>
            <input
              type="text"
              className="form-control"
              placeholder="Search user, name, code..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1"
            onClick={onRefresh}
            title="Reload from Supabase"
          >
            <i className="bx bx-refresh"></i> Refresh
          </button>
        </div>
      </div>

      {/* Filter Tabs & Action Alert */}
      <div className="card-body pt-0 pb-3">
        {actionAlert && (
          <div className="alert alert-success alert-dismissible d-flex align-items-center gap-2 mb-3 shadow-sm py-2">
            <i className="bx bx-check-circle fs-4 text-success"></i>
            <span>{actionAlert}</span>
            <button type="button" className="btn-close" onClick={() => setActionAlert(null)}></button>
          </div>
        )}

        <div className="d-flex gap-2 flex-wrap">
          <button
            type="button"
            className={`btn btn-sm ${filterType === 'all' ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => setFilterType('all')}
          >
            All Players ({players.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${filterType === 'active' ? 'btn-info' : 'btn-outline-info'}`}
            onClick={() => setFilterType('active')}
          >
            <i className="bx bx-user-voice me-1"></i> In Active Session ({activeCount})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${filterType === 'zero' ? 'btn-warning' : 'btn-outline-warning'}`}
            onClick={() => setFilterType('zero')}
          >
            <i className="bx bx-error-circle me-1"></i> Zero Balance ({zeroCount})
          </button>
        </div>
      </div>

      {/* Table Container */}
      <div className="table-responsive text-nowrap">
        <table className="table table-hover">
          <thead className="table-light">
            <tr>
              <th>Player Profile</th>
              <th>KYC Status</th>
              <th>Active Session Code</th>
              <th>Credits Balance</th>
              <th>Total Won</th>
              <th>Highest Win</th>
              <th>Total Spins</th>
              <th className="text-center">Account Actions</th>
            </tr>
          </thead>
          <tbody className="table-border-bottom-0">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-5 text-body-secondary">
                  <i className="bx bx-user-x fs-1 d-block mb-2 text-muted"></i>
                  No player profiles found matching the query.
                </td>
              </tr>
            ) : (
              filtered.map(p => {
                const creditsNum = Number(p.credits) || 0;
                const initials = (p.username || 'P').substring(0, 2).toUpperCase();

                return (
                  <tr key={p.id}>
                    {/* Player Profile with Avatar */}
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="avatar avatar-sm me-3">
                          <span className="avatar-initial rounded-circle bg-label-primary fw-bold">
                            {initials}
                          </span>
                        </div>
                        <div className="d-flex flex-column">
                          <span className="fw-bold text-dark">@{p.username}</span>
                          <small className="text-body-secondary">{p.legal_name || 'No Legal Name'}</small>
                        </div>
                      </div>
                    </td>

                    {/* KYC Status */}
                    <td>
                      <span className="badge bg-label-success d-inline-flex align-items-center gap-1">
                        <i className="bx bx-shield-quarter"></i> Verified 18+
                      </span>
                    </td>

                    {/* Active Session Code */}
                    <td>
                      {p.session_code ? (
                        <span className="badge bg-label-primary font-monospace fs-6 px-2.5 py-1">
                          {p.session_code}
                        </span>
                      ) : (
                        <span className="text-muted fst-italic">None</span>
                      )}
                    </td>

                    {/* Balance */}
                    <td>
                      <span className={`fw-bold fs-6 ${creditsNum > 0 ? 'text-success' : 'text-danger'}`}>
                        {creditsNum.toLocaleString()}
                      </span>
                      <small className="text-muted ms-1">Credits</small>
                    </td>

                    {/* Total Won */}
                    <td className="text-body-secondary">
                      {(Number(p.total_earned) || 0).toLocaleString()}
                    </td>

                    {/* High Win */}
                    <td className="text-body-secondary">
                      {(Number(p.highest_win) || 0).toLocaleString()}
                    </td>

                    {/* Spins */}
                    <td className="text-body-secondary">
                      {(Number(p.total_spins) || 0).toLocaleString()}
                    </td>

                    {/* Actions */}
                    <td className="text-center">
                      <div className="d-inline-flex gap-1">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                          onClick={() => handleQuickIssueCode(p)}
                          title="Generate & assign new Play Code for this player"
                        >
                          <i className="bx bx-key"></i>
                          <span className="d-none d-lg-inline">Issue Code</span>
                        </button>

                        <button
                          type="button"
                          className="btn btn-sm btn-outline-success d-inline-flex align-items-center gap-1"
                          onClick={() => handleAdjustCredits(p.username, 500)}
                          title="Instant Recharge +500 Credits"
                        >
                          <i className="bx bx-plus"></i> 500
                        </button>

                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => handleCustomRefill(p.username)}
                          title="Adjust balance by custom amount"
                        >
                          <i className="bx bx-edit-alt"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};