import React, { useState } from 'react';
import { PlayerRecord } from '../../types';
import { supabaseService } from '../../services/supabase';

interface CodeGeneratorCardProps {
  players: PlayerRecord[];
  onCodeCreated: () => void;
}

export const CodeGeneratorCard: React.FC<CodeGeneratorCardProps> = ({
  players,
  onCodeCreated
}) => {
  const [code, setCode] = useState<string>(() => Math.floor(1000 + Math.random() * 9000).toString());
  const [credits, setCredits] = useState<number>(5000);
  const [assignedUser, setAssignedUser] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedAlert, setGeneratedAlert] = useState<{ code: string; credits: number } | null>(null);

  const randomize = () => {
    setCode(Math.floor(1000 + Math.random() * 9000).toString());
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || code.length !== 4) {
      alert('Please enter a 4-digit numeric code!');
      return;
    }

    setIsGenerating(true);
    const res = await supabaseService.adminCreateCode(code, assignedUser || null, credits);
    setIsGenerating(false);

    if (res.success) {
      setGeneratedAlert({ code, credits });
      randomize();
      onCodeCreated();
    } else {
      alert(res.message || 'Failed to create code');
    }
  };

  const handleCopy = () => {
    if (!generatedAlert) return;
    navigator.clipboard.writeText(generatedAlert.code);
    alert(`Copied Play Code [${generatedAlert.code}] to clipboard!`);
  };

  return (
    <div className="sneat-card" id="section-codes">
      <div className="sneat-card-header">
        <h3 className="sneat-card-title">
          <span>🔑</span>
          <span>4-Digit "Play X Code" Generator</span>
        </h3>
      </div>

      <p style={{ fontSize: '0.875rem', color: '#a1acb8', marginBottom: '1.25rem' }}>
        Generate unique 4-digit codes to grant game session access and credit balances to players. Codes persist live in Supabase.
      </p>

      {/* Generated Code Alert */}
      {generatedAlert && (
        <div style={{
          background: 'var(--sneat-success-subtle)',
          border: '1px solid var(--sneat-success)',
          borderRadius: '8px',
          padding: '1rem 1.25rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.25rem'
        }}>
          <div>
            <strong style={{ color: '#398e10', fontSize: '1rem', marginRight: '8px' }}>🎉 Generated Code:</strong>
            <span style={{
              fontFamily: 'monospace',
              fontSize: '1.35rem',
              fontWeight: 900,
              color: '#398e10',
              letterSpacing: '2px',
              background: '#fff',
              padding: '2px 8px',
              borderRadius: '4px',
              border: '1px solid #398e10'
            }}>
              {generatedAlert.code}
            </span>
            <span className="sneat-badge sneat-badge-success" style={{ marginLeft: '10px' }}>
              +{generatedAlert.credits.toLocaleString()} Credits
            </span>
          </div>

          <button
            type="button"
            className="sneat-btn sneat-btn-sm sneat-btn-primary"
            onClick={handleCopy}
          >
            📋 Copy Code for Player
          </button>
        </div>
      )}

      {/* Generator Form */}
      <form onSubmit={handleGenerate} className="sneat-form-grid">
        <div className="sneat-form-group">
          <label className="sneat-label">4-DIGIT CODE</label>
          <div style={{ display: 'flex', gap: '6px' }}>
            <input
              type="text"
              className="sneat-input"
              maxLength={4}
              value={code}
              onChange={e => setCode(e.target.value.replace(/[^0-9]/g, ''))}
              style={{ fontWeight: 800, textAlign: 'center', fontSize: '1.1rem', letterSpacing: '2px', color: 'var(--sneat-primary)' }}
              required
            />
            <button
              type="button"
              className="sneat-btn sneat-btn-outline"
              onClick={randomize}
              title="Generate random code"
            >
              🎲
            </button>
          </div>
        </div>

        <div className="sneat-form-group">
          <label className="sneat-label">CREDITS GRANTED</label>
          <select
            className="sneat-select"
            value={credits}
            onChange={e => setCredits(Number(e.target.value))}
          >
            <option value={1000}>1,000 Credits (Standard Welcome)</option>
            <option value={2500}>2,500 Credits (Silver Package)</option>
            <option value={5000}>5,000 Credits (Gold VIP)</option>
            <option value={10000}>10,000 Credits (High Roller)</option>
            <option value={25000}>25,000 Credits (Jackpot Elite)</option>
          </select>
        </div>

        <div className="sneat-form-group">
          <label className="sneat-label">RESERVE FOR USER (OPTIONAL)</label>
          <input
            type="text"
            className="sneat-input"
            list="admin-registered-players-list"
            placeholder="Select or type username..."
            value={assignedUser}
            onChange={e => setAssignedUser(e.target.value)}
          />
          <datalist id="admin-registered-players-list">
            {players.map(p => (
              <option key={p.id} value={p.username}>
                @{p.username} — Legal: {p.legal_name || p.username}
              </option>
            ))}
          </datalist>
        </div>

        <div>
          <button
            type="submit"
            className="sneat-btn sneat-btn-success"
            style={{ width: '100%', height: '42px' }}
            disabled={isGenerating}
          >
            <span>{isGenerating ? 'GENERATING...' : '⚡ GENERATE CODE'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
