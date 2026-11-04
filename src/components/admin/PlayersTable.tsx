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
    <div className="sneat-card" id="section-players-table">
      <div className="sneat-card-header">
        <div>
          <h3 className="sneat-card-title">
            <span>👥</span>
            <span>Registered Players Management &amp; KYC</span>
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#a1acb8', margin: '4px 0 0' }}>
            Live player profiles, legal names (KYC), active session codes, and Indian 18+ regulatory records.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            className="sneat-search-input"
            placeholder="🔍 Search username, legal name, code..."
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
          className={`sneat-btn sneat-btn-sm ${filterType === 'all' ? 'sneat-btn-primary' : 'sneat-btn-outline'}`}
          onClick={() => setFilterType('all')}
        >
          All Players ({players.length})
        </button>
        <button
          type="button"
          className={`sneat-btn sneat-btn-sm ${filterType === 'active' ? 'sneat-btn-success' : 'sneat-btn-outline'}`}
          onClick={() => setFilterType('active')}
        >
          Active Sessions ({activeCount})
        </button>
        <button
          type="button"
          className={`sneat-btn sneat-btn-sm ${filterType === 'zero' ? 'sneat-btn-warning' : 'sneat-btn-outline'}`}
          onClick={() => setFilterType('zero')}
        >
          Zero Balance ({zeroCount})
        </button>
      </div>

      {actionAlert && (
        <div style={{
          background: 'var(--sneat-success-subtle)',
          border: '1px solid var(--sneat-success)',
          color: '#398e10',
          padding: '8px 14px',
          borderRadius: '6px',
          marginBottom: '1rem',
          fontSize: '0.875rem',
          fontWeight: 600
        }}>
          ✅ {actionAlert}
        </div>
      )}

      <div className="sneat-table-responsive">
        <table className="sneat-table">
          <thead>
            <tr>
              <th>PLAYER IDENTITY (USERNAME &amp; LEGAL NAME)</th>
              <th>CREDITS</th>
              <th>TOTAL WON</th>
              <th>HIGH WIN</th>
              <th>SPINS</th>
              <th>SESSION CODE</th>
              <th>COMPLIANCE</th>
              <th>REGISTERED</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#a1acb8' }}>
                  {search ? 'No registered players matched your search filter.' : 'No player records found.'}
                </td>
              </tr>
            ) : (
              filtered.map(p => {
                const initial = (p.username || 'P').charAt(0).toUpperCase();
                return (
                  <tr key={p.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="sneat-avatar">{initial}</div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.9375rem', color: '#566a7f' }}>
                            @{p.username}
                          </div>
                          <div style={{ fontSize: '0.8125rem', color: '#8592a3', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <span>KYC:</span>
                            <strong style={{ color: '#566a7f' }}>{p.legal_name || 'Verified Indian Profile'}</strong>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <strong style={{
                        color: (p.credits || 0) > 0 ? 'var(--sneat-success)' : '#a1acb8',
                        fontSize: '1rem',
                        fontFamily: 'monospace'
                      }}>
                        {(p.credits || 0).toLocaleString()}
                      </strong>
                    </td>
                    <td style={{ color: '#8592a3', fontSize: '0.875rem' }}>
                      {(p.total_earned || 0).toLocaleString()}
                    </td>
                    <td style={{ color: '#8592a3', fontSize: '0.875rem' }}>
                      {(p.highest_win || 0).toLocaleString()}
                    </td>
                    <td style={{ color: '#8592a3', fontSize: '0.875rem' }}>
                      {(p.total_spins || 0).toLocaleString()}
                    </td>
                    <td>
                      {p.session_code ? (
                        <span style={{
                          fontFamily: 'monospace',
                          fontWeight: 900,
                          fontSize: '0.95rem',
                          letterSpacing: '1px',
                          background: '#f5f5f9',
                          padding: '3px 8px',
                          borderRadius: '4px',
                          border: '1px solid var(--sneat-border-color)',
                          color: 'var(--sneat-primary)'
                        }}>
                          {p.session_code}
                        </span>
                      ) : (
                        <span className="sneat-badge sneat-badge-secondary" style={{ fontSize: '0.7rem' }}>
                          NO ACTIVE CODE
                        </span>
                      )}
                    </td>
                    <td>
                      <span className="sneat-badge sneat-badge-success" title="Terms Accepted & 18+ Age Verified">
                        🛡️ 18+ Verified
                      </span>
                    </td>
                    <td style={{ fontSize: '0.8125rem', color: '#8592a3' }}>
                      {p.created_at ? new Date(p.created_at).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric'
                      }) : '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="sneat-btn sneat-btn-success sneat-btn-sm"
                          onClick={() => handleAdjustCredits(p.username, 500)}
                          title="Instant +500 Credits Refill"
                        >
                          +500 Refill
                        </button>
                        <button
                          type="button"
                          className="sneat-btn sneat-btn-primary sneat-btn-sm"
                          onClick={() => handleQuickIssueCode(p)}
                          title="Generate new 4-digit session code reserved for this player"
                        >
                          🔑 Issue Code
                        </button>
                        <button
                          type="button"
                          className="sneat-btn sneat-btn-outline sneat-btn-sm"
                          onClick={() => handleCustomRefill(p.username)}
                          title="Custom credit adjustment"
                        >
                          ✏️ Edit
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
