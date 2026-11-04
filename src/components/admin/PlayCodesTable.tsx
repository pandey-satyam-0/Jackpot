import React from 'react';
import { PlayCode } from '../../types';
import { supabaseService } from '../../services/supabase';

interface PlayCodesTableProps {
  codes: PlayCode[];
  onRefresh: () => void;
}

export const PlayCodesTable: React.FC<PlayCodesTableProps> = ({
  codes,
  onRefresh
}) => {
  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    alert(`Copied Play Code [${code}] to clipboard!`);
  };

  const handleRevoke = async (id: string) => {
    if (!confirm('Revoke this code immediately?')) return;
    const ok = await supabaseService.adminRevokeCode(id);
    if (ok) onRefresh();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Permanently delete this code record?')) return;
    const ok = await supabaseService.adminDeleteCode(id);
    if (ok) onRefresh();
  };

  return (
    <div className="sneat-card">
      <div className="sneat-card-header">
        <h3 className="sneat-card-title">
          <span>📋</span>
          <span>Active &amp; Historical Play Codes</span>
        </h3>
        <button
          type="button"
          className="sneat-btn sneat-btn-outline sneat-btn-sm"
          onClick={onRefresh}
        >
          🔄 Refresh Codes
        </button>
      </div>

      <div className="sneat-table-responsive">
        <table className="sneat-table">
          <thead>
            <tr>
              <th>4-DIGIT CODE</th>
              <th>CREDITS</th>
              <th>ASSIGNED USER</th>
              <th>STATUS</th>
              <th>CREATED</th>
              <th>USED AT</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {codes.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: '#a1acb8' }}>
                  No play codes found. Generate one above!
                </td>
              </tr>
            ) : (
              codes.map(c => {
                let badgeClass = 'sneat-badge-success';
                let label = 'READY';
                if (c.status === 'used') {
                  badgeClass = 'sneat-badge-secondary';
                  label = 'USED';
                } else if (c.status === 'revoked') {
                  badgeClass = 'sneat-badge-danger';
                  label = 'REVOKED';
                }

                return (
                  <tr key={c.id}>
                    <td>
                      <span style={{
                        fontFamily: 'monospace',
                        fontWeight: 900,
                        fontSize: '1rem',
                        letterSpacing: '2px',
                        background: '#f5f5f9',
                        padding: '3px 8px',
                        borderRadius: '4px',
                        border: '1px solid var(--sneat-border-color)'
                      }}>
                        {c.code}
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--sneat-success)' }}>
                        {c.credits_granted.toLocaleString()}
                      </strong> Credits
                    </td>
                    <td>
                      {c.assigned_username ? (
                        <strong style={{ color: 'var(--sneat-primary)' }}>@{c.assigned_username}</strong>
                      ) : (
                        <span style={{ color: '#a1acb8', fontStyle: 'italic' }}>Open (Any Player)</span>
                      )}
                    </td>
                    <td>
                      <span className={`sneat-badge ${badgeClass}`}>{label}</span>
                    </td>
                    <td style={{ fontSize: '0.8125rem', color: '#8592a3' }}>
                      {new Date(c.created_at).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td style={{ fontSize: '0.8125rem', color: '#8592a3' }}>
                      {c.used_at ? new Date(c.used_at).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      }) : '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {c.status === 'ready' && (
                          <>
                            <button
                              type="button"
                              className="sneat-btn sneat-btn-outline sneat-btn-sm"
                              onClick={() => handleCopy(c.code)}
                              title="Copy code"
                            >
                              📋 Copy
                            </button>
                            <button
                              type="button"
                              className="sneat-btn sneat-btn-warning sneat-btn-sm"
                              onClick={() => handleRevoke(c.id)}
                              title="Revoke code"
                            >
                              🚫 Revoke
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          className="sneat-btn sneat-btn-danger sneat-btn-sm"
                          onClick={() => handleDelete(c.id)}
                          title="Delete code"
                        >
                          🗑️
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
