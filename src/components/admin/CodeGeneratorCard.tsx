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
  const [customCredits, setCustomCredits] = useState<string>('');
  const [isCustomCredits, setIsCustomCredits] = useState<boolean>(false);
  const [assignedUser, setAssignedUser] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedAlert, setGeneratedAlert] = useState<{ code: string; credits: number; assignedTo?: string } | null>(null);

  const randomize = () => {
    setCode(Math.floor(1000 + Math.random() * 9000).toString());
  };

  const handleSelectPreset = (amount: number) => {
    setIsCustomCredits(false);
    setCredits(amount);
  };

  const handleCustomChange = (val: string) => {
    const num = parseInt(val, 10);
    setCustomCredits(val);
    if (!isNaN(num) && num > 0) {
      setCredits(num);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || code.length !== 4 || isNaN(Number(code))) {
      alert('Please enter a valid 4-digit numeric code!');
      return;
    }

    const finalCredits = isCustomCredits ? parseInt(customCredits, 10) || 500 : credits;
    if (finalCredits <= 0) {
      alert('Please specify a positive credit amount!');
      return;
    }

    setIsGenerating(true);
    const res = await supabaseService.adminCreateCode(code, assignedUser || null, finalCredits);
    setIsGenerating(false);

    if (res.success) {
      setGeneratedAlert({ code, credits: finalCredits, assignedTo: assignedUser || undefined });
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
    <div className="card mb-6 shadow-sm" id="section-codes">
      <div className="card-header d-flex justify-content-between align-items-center flex-wrap gap-2">
        <h5 className="mb-0 d-flex align-items-center gap-2">
          <i className="bx bx-key text-primary fs-4"></i>
          <span>4-Digit "Play X Code" Generator</span>
        </h5>
        <span className="badge bg-label-primary d-inline-flex align-items-center gap-1">
          <i className="bx bx-sync"></i> Realtime Supabase Persistence
        </span>
      </div>

      <div className="card-body">
        <p className="text-body-secondary mb-4">
          Generate unique 4-digit codes to grant game session access and credit balances to players. Codes immediately sync to Supabase PostgreSQL.
        </p>

        {/* Generated Code Alert */}
        {generatedAlert && (
          <div className="alert alert-success alert-dismissible d-flex align-items-center justify-content-between mb-4 shadow-sm" role="alert">
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <i className="bx bx-check-circle fs-3 text-success"></i>
              <div>
                <strong>Code Ready:</strong>{' '}
                <span className="badge bg-success font-monospace fs-5 px-3 py-1 ms-1">
                  {generatedAlert.code}
                </span>
                <span className="badge bg-label-success ms-2">
                  +{generatedAlert.credits.toLocaleString()} Credits
                </span>
                {generatedAlert.assignedTo && (
                  <span className="badge bg-label-info ms-2">
                    Assigned to: @{generatedAlert.assignedTo}
                  </span>
                )}
              </div>
            </div>

            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-sm btn-success d-inline-flex align-items-center gap-1"
                onClick={handleCopy}
              >
                <i className="bx bx-copy"></i> Copy Code
              </button>
              <button
                type="button"
                className="btn-close"
                onClick={() => setGeneratedAlert(null)}
                aria-label="Close"
              ></button>
            </div>
          </div>
        )}

        <form onSubmit={handleGenerate}>
          <div className="row g-4">
            {/* 1. 4-Digit Code Field with Dice Randomize Button */}
            <div className="col-12 col-md-4">
              <label className="form-label fw-semibold">4-Digit Access Code</label>
              <div className="input-group">
                <span className="input-group-text"><i className="bx bx-hash"></i></span>
                <input
                  type="text"
                  className="form-control font-monospace fw-bold fs-5 text-primary text-center"
                  maxLength={4}
                  value={code}
                  onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 5471"
                  required
                />
                <button
                  type="button"
                  className="btn btn-outline-primary"
                  onClick={randomize}
                  title="Generate Random 4-Digit Number"
                >
                  <i className="bx bx-dice-5 me-1"></i> Random
                </button>
              </div>
              <div className="form-text">Unique 4-digit code players enter on the slot machine.</div>
            </div>

            {/* 2. Credits Granted + Quick Presets */}
            <div className="col-12 col-md-5">
              <label className="form-label fw-semibold">Credits Amount to Grant</label>
              {!isCustomCredits ? (
                <div className="d-flex gap-1 flex-wrap mb-2">
                  {[500, 1000, 5000, 10000].map(amt => (
                    <button
                      key={amt}
                      type="button"
                      className={`btn btn-sm ${credits === amt ? 'btn-primary' : 'btn-outline-primary'}`}
                      onClick={() => handleSelectPreset(amt)}
                    >
                      {amt.toLocaleString()} Credits
                    </button>
                  ))}
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => setIsCustomCredits(true)}
                  >
                    Custom...
                  </button>
                </div>
              ) : (
                <div className="input-group mb-2">
                  <span className="input-group-text"><i className="bx bx-coin-stack"></i></span>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Enter custom credits..."
                    value={customCredits}
                    onChange={e => handleCustomChange(e.target.value)}
                    autoFocus
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => {
                      setIsCustomCredits(false);
                      setCredits(5000);
                    }}
                  >
                    Presets
                  </button>
                </div>
              )}
              <div className="form-text">Selected value: <strong className="text-primary">{credits.toLocaleString()} Credits</strong></div>
            </div>

            {/* 3. Optional User Reservation Dropdown */}
            <div className="col-12 col-md-3">
              <label className="form-label fw-semibold">Reserve for Player (Optional)</label>
              <select
                className="form-select"
                value={assignedUser}
                onChange={e => setAssignedUser(e.target.value)}
              >
                <option value="">Any Player (Open Code)</option>
                {players.map(p => (
                  <option key={p.id} value={p.username}>
                    @{p.username} {p.legal_name ? `(${p.legal_name})` : ''}
                  </option>
                ))}
              </select>
              <div className="form-text">Restricts redemption to this username only.</div>
            </div>

            {/* Submit Button */}
            <div className="col-12">
              <button
                type="submit"
                className="btn btn-primary d-inline-flex align-items-center gap-2 px-4 py-2"
                disabled={isGenerating}
              >
                <i className={`bx bx-plus-circle ${isGenerating ? 'bx-spin' : ''}`}></i>
                <span>{isGenerating ? 'Persisting to Database...' : 'Generate & Issue Play Code'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};