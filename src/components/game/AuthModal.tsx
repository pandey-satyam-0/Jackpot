import React, { useState, useEffect } from 'react';
import { slotAudio } from '../../services/audio';
import { supabaseService } from '../../services/supabase';

interface AuthModalProps {
  isOpen: boolean;
  initialTab?: 'login' | 'register';
  initialUsername?: string;
  onSuccess: (data: {
    username: string;
    legalName: string;
    sessionCode: string;
    credits: number;
    totalEarned?: number;
    highestWin?: number;
    spinsCount?: number;
    isReturning?: boolean;
  }) => void;
  onToast: (msg: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialTab = 'login',
  initialUsername = '',
  onSuccess,
  onToast
}) => {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>(initialTab);
  const [loginUsername, setLoginUsername] = useState<string>(initialUsername);
  const [loginCode, setLoginCode] = useState<string>('');
  const [isValidating, setIsValidating] = useState<boolean>(false);

  const [registerLegalName, setRegisterLegalName] = useState<string>('');
  const [registerUsername, setRegisterUsername] = useState<string>('');
  const [registerTermsAgree, setRegisterTermsAgree] = useState<boolean>(true);
  const [isRegistering, setIsRegistering] = useState<boolean>(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialUsername) {
      setLoginUsername(initialUsername);
    }
  }, [initialUsername]);

  if (!isOpen) return null;

  const handleTabSwitch = (tab: 'login' | 'register') => {
    slotAudio.playButtonClick();
    setActiveTab(tab);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = loginUsername.trim().replace(/^@+/, '');
    const cleanCode = loginCode.trim();

    if (!cleanUser) {
      alert('Please enter your registered Username!');
      return;
    }
    if (!cleanCode || cleanCode.length !== 4) {
      alert('Please enter a 4-digit numeric Play X Code!');
      return;
    }

    setIsValidating(true);
    slotAudio.playButtonClick();

    try {
      const res = await supabaseService.loginWithAuthCode(cleanUser, cleanCode);
      setIsValidating(false);

      if (res && res.success) {
        onSuccess({
          username: res.username || cleanUser,
          legalName: res.legalName || res.username || cleanUser,
          sessionCode: cleanCode,
          credits: Number(res.credits) || 1000,
          totalEarned: res.totalEarned,
          highestWin: res.highestWin,
          spinsCount: res.spinsCount,
          isReturning: res.isReturning
        });
      } else {
        alert(res.message || 'Invalid or unauthorized 4-digit Play Code! Ask Admin or use demo code 7777.');
      }
    } catch (err: any) {
      setIsValidating(false);
      alert('Network error validating code. Please try again.');
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanLegal = registerLegalName.trim();
    const cleanUser = registerUsername.trim().replace(/^@+/, '');

    if (!cleanLegal || cleanLegal.length < 2) {
      alert('Please enter your full legal name as per government ID.');
      return;
    }

    if (!cleanUser || cleanUser.length < 3) {
      alert('Please choose a player username (at least 3 characters).');
      return;
    }

    if (!/^[a-zA-Z0-9_]{3,24}$/.test(cleanUser)) {
      alert('Username can only contain letters, numbers, and underscores (3-24 characters, no spaces).');
      return;
    }

    if (!registerTermsAgree) {
      alert('You must confirm you are 18+ and accept the Indian Gaming Terms & Conditions to proceed.');
      return;
    }

    setIsRegistering(true);
    slotAudio.playButtonClick();

    try {
      const res = await supabaseService.registerPlayer(cleanUser, cleanLegal);
      setIsRegistering(false);

      if (res.success) {
        setLoginUsername(cleanUser);
        setActiveTab('login');
        setLoginCode('');
        onToast(`Account created for @${cleanUser}! Enter your 4-digit Play X Code to start playing.`);
      } else {
        alert(res.message || 'Could not register player profile.');
      }
    } catch (err) {
      setIsRegistering(false);
      alert('Network error creating account. Please try again.');
    }
  };

  return (
    <div className="modal-backdrop active" id="player-modal">
      <div className="modal-card gold-bezel compliance-card">
        {/* Top Tab Switcher */}
        <div className="auth-tabs-nav">
          <button
            type="button"
            className={`auth-tab-btn ${activeTab === 'login' ? 'active' : ''}`}
            onClick={() => handleTabSwitch('login')}
          >
            <span>🔑 PLAYER LOGIN</span>
          </button>
          <button
            type="button"
            className={`auth-tab-btn ${activeTab === 'register' ? 'active' : ''}`}
            onClick={() => handleTabSwitch('register')}
          >
            <span>📝 NEW REGISTRATION</span>
          </button>
        </div>

        {/* VIEW 1: SEPARATED LOGIN */}
        {activeTab === 'login' && (
          <div className="auth-view active">
            <div className="modal-crown">👑</div>
            <h2 className="modal-title">PLAYER LOGIN</h2>
            <p className="modal-subtitle">Enter your Username &amp; 4-Digit Play X Code provided by Admin</p>

            <form className="modal-form" onSubmit={handleLoginSubmit}>
              <div className="input-wrap">
                <label htmlFor="login-username-input">USERNAME / PLAYER HANDLE</label>
                <input
                  type="text"
                  id="login-username-input"
                  className="modal-input"
                  placeholder="e.g. rahul77"
                  maxLength={32}
                  autoComplete="username"
                  value={loginUsername}
                  onChange={e => setLoginUsername(e.target.value)}
                  required
                />
              </div>

              <div className="code-entry-wrap">
                <label htmlFor="login-code-input">4-DIGIT PLAY X CODE</label>
                <input
                  type="text"
                  id="login-code-input"
                  className="play-code-input"
                  maxLength={4}
                  placeholder="••••"
                  pattern="[0-9]{4}"
                  autoComplete="off"
                  value={loginCode}
                  onChange={e => setLoginCode(e.target.value.replace(/[^0-9]/g, ''))}
                  required
                />
              </div>

              <div className="code-hint-box">
                <span>
                  🔑 Need a code? Ask your Admin or open the{' '}
                  <a
                    href="/admin"
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: '#991b1b', fontWeight: 800, textDecoration: 'underline' }}
                  >
                    👑 Admin Panel
                  </a>.
                </span>
                <small>Demo Testing Codes: <strong>7777</strong> (+5,000) or <strong>1234</strong> (+1,000)</small>
              </div>

              <button type="submit" className="modal-submit-btn" disabled={isValidating}>
                <span>{isValidating ? 'VALIDATING CODE...' : 'VALIDATE & START SESSION 🎰'}</span>
              </button>

              <div className="auth-switch-prompt">
                <span>New player?</span>
                <button
                  type="button"
                  className="modal-link-inline"
                  onClick={() => handleTabSwitch('register')}
                >
                  Create Account &amp; Regulatory Consent →
                </button>
              </div>
            </form>
          </div>
        )}

        {/* VIEW 2: SEPARATED REGISTRATION */}
        {activeTab === 'register' && (
          <div className="auth-view active">
            <div className="modal-crown">📜</div>
            <h2 className="modal-title">NEW REGISTRATION</h2>
            <p className="modal-subtitle">Indian 18+ Regulatory Compliance &amp; KYC Verification</p>

            <form className="modal-form" onSubmit={handleRegisterSubmit}>
              <div className="reg-inputs-row">
                <div className="input-wrap">
                  <label htmlFor="register-legal-name-input">FULL LEGAL NAME (GOVT ID)</label>
                  <input
                    type="text"
                    id="register-legal-name-input"
                    className="modal-input"
                    placeholder="e.g. Rahul Sharma"
                    maxLength={40}
                    autoComplete="name"
                    value={registerLegalName}
                    onChange={e => setRegisterLegalName(e.target.value)}
                    required
                  />
                  <span className="input-note">Real name for KYC compliance &amp; admin audit</span>
                </div>

                <div className="input-wrap">
                  <label htmlFor="register-username-input">CHOOSE USERNAME (HANDLE)</label>
                  <input
                    type="text"
                    id="register-username-input"
                    className="modal-input"
                    placeholder="e.g. rahul77"
                    maxLength={24}
                    autoComplete="username"
                    value={registerUsername}
                    onChange={e => setRegisterUsername(e.target.value)}
                    required
                  />
                  <span className="input-note">Public handle for HUD, Wins &amp; Leaderboards</span>
                </div>
              </div>

              {/* Indian Market Regulatory Terms */}
              <div className="terms-disclosure-box">
                <h4>📜 TERMS &amp; CONDITIONS &amp; REGULATORY COMPLIANCE DISCLOSURE (INDIA):</h4>
                <div className="terms-scroll-area">
                  <p><strong>1. Age Restriction (Strictly 18+ Only):</strong> Access to this gaming platform is strictly restricted to persons who are 18 years of age or older under the Indian Majority Act, 1875.</p>
                  <p><strong>2. Territorial Jurisdiction &amp; State Disclaimers:</strong> In accordance with the Public Gambling Act, 1867 and state gaming enactments, real-stake access is strictly VOID for residents of restricted Indian states (Assam, Odisha, Telangana, Andhra Pradesh, Nagaland, and Sikkim).</p>
                  <p><strong>3. Financial Risk &amp; Responsible Gaming:</strong> Participation involves financial risk and may be habit-forming. Play responsibly within self-determined limits.</p>
                  <p><strong>4. Certified RNG &amp; Anti-Fraud:</strong> All reel shuffles and jackpot hits are determined by certified server-side Random Number Generation (RNG).</p>
                  <p><strong>5. Session Authorization via 4-Digit Play X Code:</strong> Gameplay requires valid authorization through a single-use 4-digit code generated exclusively by casino administrators.</p>
                  <p><strong>6. Taxation Compliance (TDS Section 194BA):</strong> Net winnings comply with the Indian Income Tax Act, 1961 (Section 194BA).</p>
                </div>
              </div>

              <label className="compliance-checkbox-label">
                <input
                  type="checkbox"
                  id="register-terms-agree"
                  checked={registerTermsAgree}
                  onChange={e => setRegisterTermsAgree(e.target.checked)}
                  required
                />
                <span>I confirm I am 18+ years of age, residing in an eligible Indian state, and fully accept all Indian Gaming Regulations, Disclaimers, and Terms.</span>
              </label>

              <button type="submit" className="modal-submit-btn" disabled={isRegistering}>
                <span>{isRegistering ? 'REGISTERING ACCOUNT...' : 'REGISTER ACCOUNT & REQUEST CODE →'}</span>
              </button>

              <div className="auth-switch-prompt">
                <span>Already registered?</span>
                <button
                  type="button"
                  className="modal-link-inline"
                  onClick={() => handleTabSwitch('login')}
                >
                  ← Back to Login with Auth Code
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
