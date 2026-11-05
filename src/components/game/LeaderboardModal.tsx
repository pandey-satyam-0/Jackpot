import React, { useEffect, useState } from 'react';
import { supabaseService } from '../../services/supabase';
import { PlayerRecord } from '../../types';
import { slotAudio } from '../../services/audio';

interface LeaderboardModalProps {
  isOpen: boolean;
  currentUsername: string;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  isOpen,
  currentUsername,
  onClose
}) => {
  const [leaders, setLeaders] = useState<PlayerRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const loadData = async () => {
    setIsLoading(true);
    const data = await supabaseService.fetchLeaderboard(10);
    setLeaders(data);
    setIsLoading(false);
  };

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const medals = ['🥇 1', '🥈 2', '🥉 3'];

  return (
    <div className="modal-backdrop active" id="leaderboard-modal">
      <div className="modal-card gold-bezel leaderboard-card">
        <div className="modal-crown">
          <img src="/icons/flaticon/trophy.png" alt="Trophy" className="modal-trophy-img" draggable={false} />
        </div>
        <h2 className="modal-title">GLOBAL LEADERBOARD</h2>
        <p className="modal-subtitle">Top high rollers &amp; biggest jackpot winners worldwide (Live Realtime)</p>

        <div className="leaderboard-table-wrap">
          <table className="leaderboard-table">
            <thead>
              <tr>
                <th>RANK</th>
                <th>PLAYER</th>
                <th>HIGHEST WIN</th>
                <th>TOTAL EARNED</th>
              </tr>
            </thead>
            <tbody id="leaderboard-body">
              {isLoading ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: '20px', color: '#6b4004' }}>
                    Loading high scores...
                  </td>
                </tr>
              ) : leaders.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: '20px', color: '#6b4004' }}>
                    No jackpot winners yet. Spin and become #1!
                  </td>
                </tr>
              ) : (
                leaders.map((p, idx) => {
                  const isMe = p.username.toLowerCase() === currentUsername.toLowerCase();
                  const rank = idx < 3 ? medals[idx] : `#${idx + 1}`;
                  return (
                    <tr key={p.id} className={isMe ? 'current-user-row' : ''}>
                      <td><strong>{rank}</strong></td>
                      <td>{p.username} {isMe ? '(You)' : ''}</td>
                      <td>
                        <span style={{ color: '#d97706', fontWeight: 900 }}>
                          {Number(p.highest_win).toLocaleString()}
                        </span>
                      </td>
                      <td>{Number(p.total_earned).toLocaleString()}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="modal-actions-row">
          <button
            type="button"
            className="btn-sm"
            onClick={() => {
              slotAudio.playButtonClick();
              loadData();
            }}
          >
            🔄 Refresh
          </button>
          <button
            type="button"
            className="btn-sm"
            onClick={() => {
              slotAudio.playButtonClick();
              onClose();
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
