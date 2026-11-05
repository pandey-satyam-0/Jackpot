import React from 'react';

interface SneatKpisProps {
  playersCount: number;
  readyCodesCount: number;
  totalCredits: number;
  totalSpins: number;
  onOpenCodes?: () => void;
}

export const SneatKpis: React.FC<SneatKpisProps> = ({
  playersCount,
  readyCodesCount,
  totalCredits,
  totalSpins,
  onOpenCodes
}) => {
  return (
    <div className="row g-6 mb-6">
      {/* 1. Official Sneat Welcome Illustration Banner Card */}
      <div className="col-12 col-xl-8">
        <div className="card h-100 shadow-sm">
          <div className="d-flex align-items-center row g-0">
            <div className="col-sm-7">
              <div className="card-body">
                <h5 className="card-title text-primary mb-2">Welcome to Sneat Casino Suite! 🎰</h5>
                <p className="mb-4 text-body-secondary">
                  Complete realtime oversight of Vegas 777 gameplay, instant 4-digit access codes, player KYC verification, and live spin audit streams.
                </p>
                <div className="d-flex gap-2 flex-wrap">
                  {onOpenCodes && (
                    <button
                      type="button"
                      className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1"
                      onClick={onOpenCodes}
                    >
                      <i className="bx bx-plus-circle"></i> Generate Play Code
                    </button>
                  )}
                  <a
                    href="/"
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                  >
                    <i className="bx bx-joystick"></i> Open Vegas Slot
                  </a>
                </div>
              </div>
            </div>
            <div className="col-sm-5 text-center text-sm-end">
              <div className="card-body pb-0 px-0 px-md-4">
                <img
                  src="/sneat-assets/img/illustrations/man-with-laptop.png"
                  height="145"
                  className="img-fluid"
                  alt="Admin Overview Illustration"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Realtime KPI Metric 1: Registered Players */}
      <div className="col-6 col-xl-2 col-md-3">
        <div className="card h-100 shadow-sm">
          <div className="card-body">
            <div className="card-title d-flex align-items-start justify-content-between mb-3">
              <div className="avatar flex-shrink-0">
                <img
                  src="/sneat-assets/img/icons/unicons/chart-success.png"
                  alt="chart success"
                  className="rounded"
                />
              </div>
              <span className="badge bg-label-success rounded-pill">KYC</span>
            </div>
            <p className="mb-1 text-muted text-truncate">Registered Players</p>
            <h4 className="card-title mb-1 text-nowrap">{playersCount.toLocaleString()}</h4>
            <small className="text-success fw-medium">
              <i className="bx bx-shield-quarter"></i> 100% Indian KYC
            </small>
          </div>
        </div>
      </div>

      {/* 3. Realtime KPI Metric 2: Ready Access Codes */}
      <div className="col-6 col-xl-2 col-md-3">
        <div className="card h-100 shadow-sm">
          <div className="card-body">
            <div className="card-title d-flex align-items-start justify-content-between mb-3">
              <div className="avatar flex-shrink-0">
                <img
                  src="/sneat-assets/img/icons/unicons/wallet-info.png"
                  alt="wallet info"
                  className="rounded"
                />
              </div>
              <span className="badge bg-label-primary rounded-pill">Ready</span>
            </div>
            <p className="mb-1 text-muted text-truncate">Play X Codes</p>
            <h4 className="card-title mb-1 text-nowrap">{readyCodesCount.toLocaleString()}</h4>
            <small className="text-info fw-medium">
              <i className="bx bx-check-double"></i> Unused Access
            </small>
          </div>
        </div>
      </div>

      {/* 4. Realtime KPI Metric 3: Circulating Balance */}
      <div className="col-6 col-md-6 col-xl-6">
        <div className="card h-100 shadow-sm">
          <div className="card-body d-flex align-items-center justify-content-between">
            <div>
              <div className="card-title mb-1 text-muted">Circulating Platform Credits</div>
              <h3 className="card-title mb-1 text-primary">{totalCredits.toLocaleString()}</h3>
              <small className="text-success fw-medium">
                <i className="bx bx-trending-up"></i> Live Player Credit Pool
              </small>
            </div>
            <div className="avatar avatar-md flex-shrink-0">
              <img
                src="/sneat-assets/img/icons/unicons/paypal.png"
                alt="credits pool"
                className="rounded"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 5. Realtime KPI Metric 4: Total Spins Recorded */}
      <div className="col-6 col-md-6 col-xl-6">
        <div className="card h-100 shadow-sm">
          <div className="card-body d-flex align-items-center justify-content-between">
            <div>
              <div className="card-title mb-1 text-muted">Total Slot Machine Spins</div>
              <h3 className="card-title mb-1 text-warning">{totalSpins.toLocaleString()}</h3>
              <small className="text-info fw-medium">
                <i className="bx bx-history"></i> Realtime Provable Audit Log
              </small>
            </div>
            <div className="avatar avatar-md flex-shrink-0">
              <img
                src="/sneat-assets/img/icons/unicons/cc-primary.png"
                alt="spins logged"
                className="rounded"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};