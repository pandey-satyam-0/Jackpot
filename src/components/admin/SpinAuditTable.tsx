import React, { useState } from 'react';
import { SpinHistoryRecord } from '../../types';

interface SpinAuditTableProps {
  spins: SpinHistoryRecord[];
  onRefresh: () => void;
}

const SYMBOL_LABELS: Record<string, string> = {
  seven: '🔥 7',
  diamond: '💎 Diamond',
  bell: '🔔 Bell',
  clover: '🍀 Clover',
  grapes: '🍇 Grapes',
  orange: '🍊 Orange',
  lemon: '🍋 Lemon',
  cherry: '🍒 Cherry'
};

export const SpinAuditTable: React.FC<SpinAuditTableProps> = ({
  spins,
  onRefresh
}) => {
  const [search, setSearch] = useState<string>('');
  const [filterType, setFilterType] = useState<'all' | 'jackpot' | 'wins'>('all');

  const filtered = spins.filter(s => {
    const matchesSearch = !search ||
      (s.username && s.username.toLowerCase().includes(search.toLowerCase()));

    const matchesFilter =
      filterType === 'all' ||
      (filterType === 'jackpot' && !!s.is_jackpot) ||
      (filterType === 'wins' && s.win_amount > 0);

    return matchesSearch && matchesFilter;
  });

  const jackpotCount = spins.filter(s => !!s.is_jackpot).length;
  const winsCount = spins.filter(s => s.win_amount > 0).length;

  const formatDate = (isoString?: string) => {
    if (!isoString) return '—';
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="card mb-6 shadow-sm" id="section-spins-table">
      {/* Card Header with Live Pulse and Search */}
      <div className="card-header d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h5 className="mb-0 d-flex align-items-center gap-2">
            <i className="bx bx-history text-primary fs-4"></i>
            <span>Live Realtime Spin Audit Feed</span>
          </h5>
          <small className="text-body-secondary">
            Continuous verifiable stream of game spins, bets placed, win evaluations, and jackpot events
          </small>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <span className="badge bg-label-danger d-inline-flex align-items-center gap-1.5 py-1.5 px-3">
            <span className="badge-dot bg-danger"></span>
            <span className="fw-semibold">Live Realtime Stream (3s)</span>
          </span>

          <div className="input-group input-group-merge" style={{ maxWidth: '240px' }}>
            <span className="input-group-text"><i className="bx bx-search"></i></span>
            <input
              type="text"
              className="form-control"
              placeholder="Filter by @username..."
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

      {/* Filter Tabs */}
      <div className="card-body pt-0 pb-3">
        <div className="d-flex gap-2 flex-wrap">
          <button
            type="button"
            className={`btn btn-sm ${filterType === 'all' ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => setFilterType('all')}
          >
            All Streamed Spins ({spins.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${filterType === 'wins' ? 'btn-success' : 'btn-outline-success'}`}
            onClick={() => setFilterType('wins')}
          >
            <i className="bx bx-trophy me-1"></i> Winning Spins ({winsCount})
          </button>
          {jackpotCount > 0 && (
            <button
              type="button"
              className={`btn btn-sm ${filterType === 'jackpot' ? 'btn-danger' : 'btn-outline-danger'}`}
              onClick={() => setFilterType('jackpot')}
            >
              <i className="bx bx-crown me-1"></i> Grand Jackpots ({jackpotCount})
            </button>
          )}
        </div>
      </div>

      {/* Table Container */}
      <div className="table-responsive text-nowrap">
        <table className="table table-hover">
          <thead className="table-light">
            <tr>
              <th>Timestamp</th>
              <th>Player Profile</th>
              <th>Bet Amount</th>
              <th>Reel Result (3 Columns)</th>
              <th>Payout Won</th>
              <th>Outcome Type</th>
            </tr>
          </thead>
          <tbody className="table-border-bottom-0">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-5 text-body-secondary">
                  <i className="bx bx-history fs-1 d-block mb-2 text-muted"></i>
                  No spins logged in the current audit window.
                </td>
              </tr>
            ) : (
              filtered.map(s => {
                const reels = Array.isArray(s.reel_symbols) ? s.reel_symbols : [];
                const initials = (s.username || 'P').substring(0, 2).toUpperCase();

                return (
                  <tr key={s.id} className={s.is_jackpot ? 'table-warning' : ''}>
                    {/* Timestamp */}
                    <td className="text-body-secondary fs-tiny">
                      <i className="bx bx-time-five me-1"></i>
                      {formatDate(s.created_at)}
                    </td>

                    {/* Player */}
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="avatar avatar-xs me-2">
                          <span className="avatar-initial rounded-circle bg-label-info fw-bold fs-tiny">
                            {initials}
                          </span>
                        </div>
                        <span className="fw-semibold">@{s.username}</span>
                      </div>
                    </td>

                    {/* Bet Amount */}
                    <td>
                      <span className="badge bg-label-secondary font-monospace">
                        {s.bet_amount} Credits
                      </span>
                    </td>

                    {/* Reel Result */}
                    <td>
                      <div className="d-inline-flex gap-1.5 align-items-center">
                        {reels.map((sym, idx) => (
                          <span
                            key={idx}
                            className={`badge ${sym === 'seven' ? 'bg-label-danger fw-bold' : 'bg-label-primary'}`}
                          >
                            {SYMBOL_LABELS[sym] || sym}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Payout */}
                    <td>
                      {s.win_amount > 0 ? (
                        <span className="fw-bold text-success">
                          +{s.win_amount.toLocaleString()} Credits
                        </span>
                      ) : (
                        <span className="text-body-secondary">0 Credits</span>
                      )}
                    </td>

                    {/* Outcome Type */}
                    <td>
                      {s.is_jackpot ? (
                        <span className="badge bg-danger d-inline-flex align-items-center gap-1 shadow-sm">
                          <i className="bx bx-crown"></i> GRAND JACKPOT!
                        </span>
                      ) : s.win_amount > 0 ? (
                        <span className="badge bg-label-success d-inline-flex align-items-center gap-1">
                          <i className="bx bx-check"></i> Standard Win
                        </span>
                      ) : (
                        <span className="badge bg-label-secondary">
                          No Win
                        </span>
                      )}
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