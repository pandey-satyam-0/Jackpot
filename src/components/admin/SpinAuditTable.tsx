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

  return (
    <div className="sneat-card" id="section-spins-table">
      <div className="sneat-card-header">
        <div>
          <h3 className="sneat-card-title">
            <span>📜</span>
            <span>Live Realtime Spin Audit Feed</span>
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#a1acb8', margin: '4px 0 0' }}>
            Real-time audit log of incoming spins, bets placed, win amounts, and jackpot hits.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="sneat-badge sneat-badge-success" style={{ gap: '4px' }}>
            <span className="db-indicator-dot" style={{ width: '6px', height: '6px' }}></span>
            Auto-Polling Active (3s)
          </span>

          <input
            type="text"
            className="sneat-search-input"
            placeholder="🔍 Filter by player @username..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <button
            type="button"
            className="sneat-btn sneat-btn-outline sneat-btn-sm"
            onClick={onRefresh}
            title="Reload from Supabase"
          >
            🔄 Refresh Feed
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`sneat-btn sneat-btn-sm ${filterType === 'all' ? 'sneat-btn-primary' : 'sneat-btn-outline'}`}
          onClick={() => setFilterType('all')}
        >
          All Spins ({spins.length})
        </button>
        <button
          type="button"
          className={`sneat-btn sneat-btn-sm ${filterType === 'wins' ? 'sneat-btn-success' : 'sneat-btn-outline'}`}
          onClick={() => setFilterType('wins')}
        >
          Winning Spins ({winsCount})
        </button>
        {jackpotCount > 0 && (
          <button
            type="button"
            className={`sneat-btn sneat-btn-sm ${filterType === 'jackpot' ? 'sneat-btn-warning' : 'sneat-btn-outline'}`}
            onClick={() => setFilterType('jackpot')}
          >
            🏆 Jackpots ({jackpotCount})
          </button>
        )}
      </div>

      <div className="sneat-table-responsive">
        <table className="sneat-table">
          <thead>
            <tr>
              <th>TIMESTAMP</th>
              <th>PLAYER</th>
              <th>BET AMOUNT</th>
              <th>WIN PAYOUT</th>
              <th>REELS OUTCOME</th>
              <th>STATUS / JACKPOT</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#a1acb8' }}>
                  {search ? 'No spins found for this player filter.' : 'No spin transactions recorded yet.'}
                </td>
              </tr>
            ) : (
              filtered.map((s, idx) => {
                let reelsFormatted = '—';
                if (s.reel_symbols) {
                  try {
                    const syms = Array.isArray(s.reel_symbols)
                      ? s.reel_symbols
                      : JSON.parse(s.reel_symbols as unknown as string);
                    reelsFormatted = syms.map((k: string) => SYMBOL_LABELS[k] || k).join(' • ');
                  } catch (e) {
                    reelsFormatted = String(s.reel_symbols);
                  }
                }

                return (
                  <tr key={s.id || idx}>
                    <td style={{ fontSize: '0.8125rem', color: '#8592a3', whiteSpace: 'nowrap' }}>
                      {s.created_at ? new Date(s.created_at).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                      }) : 'Just now'}
                    </td>
                    <td>
                      <strong style={{ color: 'var(--sneat-primary)', fontSize: '0.925rem' }}>
                        @{s.username}
                      </strong>
                    </td>
                    <td style={{ color: '#8592a3', fontFamily: 'monospace', fontSize: '0.925rem' }}>
                      {s.bet_amount.toLocaleString()}
                    </td>
                    <td>
                      {s.win_amount > 0 ? (
                        <strong style={{
                          color: s.is_jackpot ? '#b45309' : 'var(--sneat-success)',
                          fontSize: '1rem',
                          fontFamily: 'monospace'
                        }}>
                          +{s.win_amount.toLocaleString()}
                        </strong>
                      ) : (
                        <span style={{ color: '#a1acb8', fontFamily: 'monospace' }}>0</span>
                      )}
                    </td>
                    <td>
                      <span style={{
                        background: '#f5f5f9',
                        padding: '4px 10px',
                        borderRadius: '6px',
                        border: '1px solid var(--sneat-border-color)',
                        fontSize: '0.875rem'
                      }}>
                        {reelsFormatted}
                      </span>
                    </td>
                    <td>
                      {s.is_jackpot ? (
                        <span className="sneat-badge sneat-badge-warning" style={{ fontWeight: 900, letterSpacing: '1px' }}>
                          🏆 GRAND JACKPOT!
                        </span>
                      ) : s.win_amount > 0 ? (
                        <span className="sneat-badge sneat-badge-success">
                          WINNER
                        </span>
                      ) : (
                        <span className="sneat-badge sneat-badge-secondary">
                          NO WIN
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
