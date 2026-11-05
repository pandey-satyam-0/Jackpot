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
    if (!confirm('Permanently delete this code record from Supabase?')) return;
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

  const formatDate = (isoString?: string) => {
    if (!isoString) return '—';
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="card mb-6 shadow-sm" id="section-codes-table">
      {/* Card Header with Search and Stats */}
      <div className="card-header d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h5 className="mb-0 d-flex align-items-center gap-2">
            <i className="bx bx-list-ul text-primary fs-4"></i>
            <span>Active &amp; Historical Play Codes</span>
          </h5>
          <small className="text-body-secondary">
            {codes.length} total codes recorded • {readyCount} ready for instant play
          </small>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          {/* Search Input */}
          <div className="input-group input-group-merge" style={{ maxWidth: '240px' }}>
            <span className="input-group-text"><i className="bx bx-search"></i></span>
            <input
              type="text"
              className="form-control"
              placeholder="Search code/user..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1"
            onClick={onRefresh}
            title="Reload from Supabase"
          >
            <i className="bx bx-refresh"></i> Refresh
          </button>
        </div>
      </div>

      {/* Filter Tabs Toolbar */}
      <div className="card-body pt-0 pb-3">
        <div className="d-flex gap-2 flex-wrap">
          <button
            type="button"
            className={`btn btn-sm ${statusFilter === 'all' ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => setStatusFilter('all')}
          >
            All Codes ({codes.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${statusFilter === 'ready' ? 'btn-success' : 'btn-outline-success'}`}
            onClick={() => setStatusFilter('ready')}
          >
            <i className="bx bx-check-circle me-1"></i> Ready / Unused ({readyCount})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${statusFilter === 'used' ? 'btn-secondary' : 'btn-outline-secondary'}`}
            onClick={() => setStatusFilter('used')}
          >
            <i className="bx bx-check-double me-1"></i> Claimed / Used ({usedCount})
          </button>
          {revokedCount > 0 && (
            <button
              type="button"
              className={`btn btn-sm ${statusFilter === 'revoked' ? 'btn-danger' : 'btn-outline-danger'}`}
              onClick={() => setStatusFilter('revoked')}
            >
              <i className="bx bx-x-circle me-1"></i> Revoked ({revokedCount})
            </button>
          )}
        </div>
      </div>

      {/* Table Container */}
      <div className="table-responsive text-nowrap">
        <table className="table table-hover">
          <thead className="table-light">
            <tr>
              <th>4-Digit Code</th>
              <th>Credits Granted</th>
              <th>Assigned User</th>
              <th>Status</th>
              <th>Created At</th>
              <th>Claimed / Used At</th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="table-border-bottom-0">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-5 text-body-secondary">
                  <i className="bx bx-folder-open fs-1 d-block mb-2 text-muted"></i>
                  No codes matching the current filter.
                </td>
              </tr>
            ) : (
              filtered.map(c => (
                <tr key={c.id}>
                  {/* Code */}
                  <td>
                    <span className="badge bg-label-primary font-monospace fs-6 px-3 py-1">
                      {c.code}
                    </span>
                  </td>

                  {/* Credits */}
                  <td>
                    <span className="fw-bold text-success">
                      +{c.credits_granted.toLocaleString()}
                    </span>
                    <small className="text-muted ms-1">Credits</small>
                  </td>

                  {/* Assigned User */}
                  <td>
                    {c.assigned_username ? (
                      <span className="badge bg-label-info">
                        @{c.assigned_username}
                      </span>
                    ) : (
                      <span className="text-muted fst-italic">Open (Any Player)</span>
                    )}
                  </td>

                  {/* Status Badge */}
                  <td>
                    {c.status === 'ready' && (
                      <span className="badge bg-label-success d-inline-flex align-items-center gap-1">
                        <span className="badge-dot bg-success"></span> Ready
                      </span>
                    )}
                    {c.status === 'used' && (
                      <span className="badge bg-label-secondary d-inline-flex align-items-center gap-1">
                        <span className="badge-dot bg-secondary"></span> Used
                      </span>
                    )}
                    {c.status === 'revoked' && (
                      <span className="badge bg-label-danger d-inline-flex align-items-center gap-1">
                        <span className="badge-dot bg-danger"></span> Revoked
                      </span>
                    )}
                  </td>

                  {/* Created At */}
                  <td className="text-body-secondary fs-tiny">
                    {formatDate(c.created_at)}
                  </td>

                  {/* Claimed At */}
                  <td className="text-body-secondary fs-tiny">
                    {formatDate(c.used_at)}
                  </td>

                  {/* Actions */}
                  <td className="text-center">
                    <div className="d-inline-flex gap-1">
                      <button
                        type="button"
                        className={`btn btn-sm ${copiedCode === c.code ? 'btn-success' : 'btn-outline-primary'}`}
                        onClick={() => handleCopy(c.code)}
                        title="Copy code to clipboard"
                      >
                        <i className={`bx ${copiedCode === c.code ? 'bx-check' : 'bx-copy'}`}></i>
                        <span className="ms-1 d-none d-md-inline">
                          {copiedCode === c.code ? 'Copied' : 'Copy'}
                        </span>
                      </button>

                      {c.status === 'ready' && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-warning"
                          onClick={() => handleRevoke(c.id)}
                          title="Revoke / Deactivate code"
                        >
                          <i className="bx bx-block"></i>
                        </button>
                      )}

                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(c.id)}
                        title="Delete code record"
                      >
                        <i className="bx bx-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};