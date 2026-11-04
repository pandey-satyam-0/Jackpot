import React, { useState } from 'react';

interface SneatLoginProps {
  onLogin: () => void;
}

export const SneatLogin: React.FC<SneatLoginProps> = ({ onLogin }) => {
  const [passcode, setPasscode] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim() === 'admin777' || passcode.trim() === 'admin' || passcode.trim() === '7777') {
      onLogin();
    } else {
      setError('Invalid Admin Master Passcode! Default passcode is: admin777');
      setPasscode('');
    }
  };

  return (
    <div className="sneat-login-wrap">
      <div className="sneat-login-card">
        <div style={{
          width: '56px',
          height: '56px',
          background: 'linear-gradient(72.47deg, #7367f0 22.16%, rgba(115, 103, 240, 0.7) 76.47%)',
          borderRadius: '12px',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '28px',
          color: '#fff',
          boxShadow: '0 4px 10px rgba(105, 108, 255, 0.4)',
          marginBottom: '1rem'
        }}>
          🛡️
        </div>

        <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#566a7f', marginBottom: '6px' }}>
          Jackpot Casino Admin
        </h3>
        <p style={{ fontSize: '0.875rem', color: '#a1acb8', marginBottom: '1.75rem' }}>
          Sneat Theme Suite • Master Casino Controller
        </p>

        {error && (
          <div style={{
            background: 'var(--sneat-danger-subtle)',
            color: 'var(--sneat-danger)',
            padding: '8px 12px',
            borderRadius: '6px',
            fontSize: '0.8125rem',
            fontWeight: 600,
            marginBottom: '1rem'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="sneat-form-group" style={{ textAlign: 'left', marginBottom: '1.25rem' }}>
            <label className="sneat-label">MASTER PASSCODE</label>
            <input
              type="password"
              className="sneat-input"
              placeholder="••••••••"
              value={passcode}
              onChange={e => setPasscode(e.target.value)}
              autoFocus
              required
            />
            <small style={{ color: '#a1acb8', fontSize: '0.75rem', marginTop: '4px' }}>
              Default Master Passcode: <strong>admin777</strong>
            </small>
          </div>

          <button
            type="submit"
            className="sneat-btn sneat-btn-primary"
            style={{ width: '100%', padding: '0.75rem' }}
          >
            🔒 Sign In to Dashboard
          </button>
        </form>

        <div style={{ marginTop: '1.5rem' }}>
          <a
            href="/"
            style={{ fontSize: '0.8125rem', color: 'var(--sneat-primary)', textDecoration: 'none', fontWeight: 600 }}
          >
            ← Back to Slot Game
          </a>
        </div>
      </div>
    </div>
  );
};
