import React from 'react';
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
  return (
    <div className="sneat-card" id="section-spins">
      <div className="sneat-card-header">
        <h3 className="sneat-card-title">
          <span>📜</span>
          <span>Live Realtime Spin Audit Feed</span>
        </h3>
        <button
          type="button"
          className="sneat-btn sneat-btn-outline sneat-btn-sm"
          onClick={onRefresh}
        >
          🔄 Refresh Feed
        </button>
      </div>

      <p style={{ fontSize: '0.875rem', color: '#a1acb8', marginBottom: '1.25rem' }}>
        Real-time audit log of incoming spins, bets placed, win amounts, and jackpot hits across the platform.
      </p>

      <div className="sneat-table-responsive">
        <table className="sneat-table">
          <thead>
            <tr>
              <th>TIMESTAMP</th>
              <th>PLAYER</th>
              <th>BET</th>
              <th>WIN AMOUNT</th>
              <th>REELS OUTCOME</th>
              <th>JACKPOT?</th>
            </tr>
          </thead>
          <tbody>
            {spins.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: '#a1acb8' }}>
                  No live spin history recorded yet. Spins from the slot machine will appear here in real time.
                </td>
              </tr>
            ) : (
              spins.map((s, idx) => {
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
                    <td style={{ fontSize: '0.8125rem', color: '#8592a3' }}>
                      {s.created_at ? new Date(s.created_at).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                      }) : 'Just now'}
                    </td>
                    <td>
                      <strong style={{ color: '#566a7f' }}>@{s.username}</strong>
                    </td>
                    <td style={{ color: '#8592a3' }}>
                      {s.bet_amount.toLocaleString()}
                    </td>
                    <td>
                      {s.win_amount > 0 ? (
                        <strong style={{ color: s.is_jackpot ? 'var(--sneat-warning)' : 'var(--sneat-success)' }}>
                          +{s.win_amount.toLocaleString()}
                        </strong>
                      ) : (
                        <span style={{ color: '#a1acb8' }}>0</span>
                      )}
                    </td>
                    <td style={{ fontWeight: 600, letterSpacing: '0.5px' }}>
                      {reelsFormatted}
                    </td>
                    <td>
                      {s.is_jackpot ? (
                        <span className="sneat-badge sneat-badge-warning">🌟 JACKPOT!</span>
                      ) : (
                        <span style={{ color: '#a1acb8' }}>—</span>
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
