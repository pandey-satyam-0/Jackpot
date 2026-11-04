import React, { useState } from 'react';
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
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'ready' | 'used' | 'revoked'>('all');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2500);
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

  // Filter codes
  const filtered = codes.filter(c => {
    const matchesSearch = !search ||
      c.code.includes(search) ||
      (c.assigned_username && c.assigned_username.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const readyCount = codes.filter(c => c.status === 'ready').length;
  const usedCount = codes.filter(c => c.status === 'used').length;
  const revokedCount = codes.filter(c => c.status === 'revoked').length;

  return (
    <div className="sneat-card" id="section-codes-table">
      <div className="sneat-card-header">
        <div>
          <h3 className="sneat-card-title">
            <span>📋</span>
            <span>Active &amp; Historical Play Codes</span>
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#a1acb8', margin: '4px 0 0' }}>
            Total {codes.length} codes recorded in Supabase database.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            className="sneat-search-input"
            placeholder="🔍 Search code or @username..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <button
            type="button"
            className="sneat-btn sneat-btn-outline sneat-btn-sm"
            onClick={onRefresh}
            title="Reload from Supabase"
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`sneat-btn sneat-btn-sm ${statusFilter === 'all' ? 'sneat-btn-primary' : 'sneat-btn-outline'}`}
          onClick={() => setStatusFilter('all')}
        >
          All ({codes.length})
        </button>
        <button
          type="button"
          className={`sneat-btn sneat-btn-sm ${statusFilter === 'ready' ? 'sneat-btn-success' : 'sneat-btn-outline'}`}
          onClick={() => setStatusFilter('ready')}
        >
          Ready / Unused ({readyCount})
        </button>
        <button
          type="button"
          className={`sneat-btn sneat-btn-sm ${statusFilter === 'used' ? 'sneat-btn-primary' : 'sneat-btn-outline'}`}
          onClick={() => setStatusFilter('used')}
        >
          Used ({usedCount})
        </button>
        {revokedCount > 0 && (
          <button
            type="button"
            className={`sneat-btn sneat-btn-sm ${statusFilter === 'revoked' ? 'sneat-btn-danger' : 'sneat-btn-outline'}`}
            onClick={() => setStatusFilter('revoked')}
          >
            Revoked ({revokedCount})
          </button>
        )}
      </div>

      {copiedCode && (
        <div style={{
          background: 'var(--sneat-success-subtle)',
          border: '1px solid var(--sneat-success)',
          color: '#398e10',
          padding: '8px 14px',
          borderRadius: '6px',
          marginBottom: '1rem',
          fontSize: '0.875rem',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          ✅ Copied code <strong>[{copiedCode}]</strong> to clipboard! Ready to send to player.
        </div>
      )}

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
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#a1acb8' }}>
                  {search ? 'No play codes matched your search filter.' : 'No play codes found in this category.'}
                </td>
              </tr>
            ) : (
              filtered.map(c => {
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
                        fontSize: '1.05rem',
                        letterSpacing: '2px',
                        background: '#f5f5f9',
                        padding: '4px 10px',
                        borderRadius: '6px',
                        border: '1px solid var(--sneat-border-color)',
                        color: '#566a7f'
                      }}>
                        {c.code}
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--sneat-success)', fontSize: '0.95rem' }}>
                        +{c.credits_granted.toLocaleString()}
                      </strong> Credits
                    </td>
                    <td>
                      {c.assigned_username ? (
                        <span className="sneat-badge sneat-badge-primary">
                          @{c.assigned_username}
                        </span>
                      ) : (
                        <span style={{ color: '#a1acb8', fontStyle: 'italic', fontSize: '0.85rem' }}>
                          Open (Any Verified Player)
                        </span>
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
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <button
                          type="button"
                          className="sneat-btn sneat-btn-outline sneat-btn-sm"
                          onClick={() => handleCopy(c.code)}
                          title="Copy code to clipboard"
                        >
                          📋 Copy
                        </button>
                        {c.status === 'ready' && (
                          <button
                            type="button"
                            className="sneat-btn sneat-btn-warning sneat-btn-sm"
                            onClick={() => handleRevoke(c.id)}
                            title="Revoke code"
                          >
                            🚫 Revoke
                          </button>
                        )}
                        <button
                          type="button"
                          className="sneat-btn sneat-btn-danger sneat-btn-sm"
                          onClick={() => handleDelete(c.id)}
                          title="Delete code from Supabase"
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
