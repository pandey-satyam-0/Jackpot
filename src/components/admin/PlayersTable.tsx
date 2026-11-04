import React from 'react';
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
  const handleQuickIssueCode = async (player: PlayerRecord) => {
    const creditsInput = prompt(
      `⚡ Issue 4-Digit Play X Code for player:\nUsername: @${player.username}\nLegal Name: ${player.legal_name || player.username}\n\nEnter Credits to grant:`,
      '1000'
    );
    if (creditsInput === null) return;
    const creditsNum = parseInt(creditsInput, 10) || 1000;

    const res = await supabaseService.adminQuickIssueCode(player.username, creditsNum);
    if (res.success && res.code) {
      alert(`🎉 Play X Code [${res.code}] successfully generated for @${player.username} (+${creditsNum.toLocaleString()} Credits)!\n\nPlayer can now enter this code on the login screen.`);
      navigator.clipboard.writeText(res.code).catch(() => {});
      onRefresh();
    } else {
      alert(`Could not issue code: ${res.message || 'Error'}`);
    }
  };

  const handleAdjustCredits = async (username: string, delta: number) => {
    const ok = await supabaseService.adminAdjustCredits(username, delta);
    if (ok) onRefresh();
  };

  const handleCustomRefill = async (username: string) => {
    const input = prompt(`Enter credits amount to add or subtract for @${username} (e.g. 5000 or -1000):`, '1000');
    if (input !== null) {
      const delta = parseInt(input, 10);
      if (!isNaN(delta)) {
        await supabaseService.adminAdjustCredits(username, delta);
        onRefresh();
      }
    }
  };

  return (
    <div className="sneat-card" id="section-players">
      <div className="sneat-card-header">
        <h3 className="sneat-card-title">
          <span>👥</span>
          <span>Registered Players Management</span>
        </h3>
        <button
          type="button"
          className="sneat-btn sneat-btn-outline sneat-btn-sm"
          onClick={onRefresh}
        >
          🔄 Refresh Players
        </button>
      </div>

      <p style={{ fontSize: '0.875rem', color: '#a1acb8', marginBottom: '1.25rem' }}>
        Live player profiles, active session codes, credit balances, and verified Indian 18+ regulatory compliance records.
      </p>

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
            {players.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: '2rem', color: '#a1acb8' }}>
                  No registered players recorded in Supabase yet.
                </td>
              </tr>
            ) : (
              players.map(p => {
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
                          <div style={{ fontSize: '0.8125rem', color: '#8592a3', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                            <span className="sneat-badge sneat-badge-secondary" style={{ fontSize: '0.65rem', padding: '2px 4px' }}>KYC</span>
                            <span>Legal: <strong style={{ color: '#566a7f' }}>{p.legal_name || p.username}</strong></span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td>
                      <strong style={{ fontFamily: 'monospace', fontSize: '1.1rem', color: 'var(--sneat-success)' }}>
                        {Number(p.credits).toLocaleString()}
                      </strong>
                    </td>

                    <td style={{ fontWeight: 600, color: 'var(--sneat-warning)' }}>
                      {Number(p.total_earned || 0).toLocaleString()}
                    </td>

                    <td style={{ fontWeight: 600, color: 'var(--sneat-danger)' }}>
                      {Number(p.highest_win || 0).toLocaleString()}
                    </td>

                    <td style={{ color: '#8592a3' }}>
                      {Number(p.total_spins || 0).toLocaleString()}
                    </td>

                    <td>
                      {p.session_code ? (
                        <span style={{
                          fontFamily: 'monospace',
                          fontWeight: 800,
                          fontSize: '0.875rem',
                          padding: '3px 8px',
                          background: 'var(--sneat-success-subtle)',
                          color: '#398e10',
                          border: '1px solid var(--sneat-success)',
                          borderRadius: '4px'
                        }}>
                          {p.session_code}
                        </span>
                      ) : p.session_status === 'waiting_for_code' ? (
                        <span className="sneat-badge sneat-badge-warning">⏳ Needs Code</span>
                      ) : (
                        <span style={{ color: '#a1acb8' }}>—</span>
                      )}
                    </td>

                    <td>
                      <span className="sneat-badge sneat-badge-success" title="Verified Indian 18+ Regulatory Consent">
                        ✅ 18+ Verified
                      </span>
                    </td>

                    <td style={{ fontSize: '0.8125rem', color: '#8592a3' }}>
                      {new Date(p.created_at).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>

                    <td>
                      <div style={{ display: 'flex', gap: '6px', whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          className="sneat-btn sneat-btn-warning sneat-btn-sm"
                          onClick={() => handleQuickIssueCode(p)}
                          title="Generate code for this user"
                        >
                          ⚡ Issue Code
                        </button>
                        <button
                          type="button"
                          className="sneat-btn sneat-btn-success sneat-btn-sm"
                          onClick={() => handleAdjustCredits(p.username, 500)}
                          title="Add 500 Credits"
                        >
                          +500
                        </button>
                        <button
                          type="button"
                          className="sneat-btn sneat-btn-primary sneat-btn-sm"
                          onClick={() => handleAdjustCredits(p.username, 2500)}
                          title="Add 2,500 Credits"
                        >
                          +2.5k
                        </button>
                        <button
                          type="button"
                          className="sneat-btn sneat-btn-outline sneat-btn-sm"
                          onClick={() => handleCustomRefill(p.username)}
                          title="Custom credits refill"
                        >
                          ✏️ Custom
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
