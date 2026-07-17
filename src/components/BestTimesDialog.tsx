import { useEffect, useState } from 'react';
import { getBestTimes, clearRecords, type GameRecord } from '../db';

interface BestTimesDialogProps {
  onClose: () => void;
}

export default function BestTimesDialog({ onClose }: BestTimesDialogProps) {
  const [bests, setBests] = useState<Record<string, GameRecord | null>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBestTimes().then(b => {
      setBests(b);
      setLoading(false);
    });
  }, []);

  const handleReset = async () => {
    await clearRecords();
    setBests({ beginner: null, intermediate: null, expert: null });
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };

  return (
    <div className="xp-modal-overlay" onClick={onClose}>
      <div className="xp-dialog" onClick={e => e.stopPropagation()}>
        <div className="xp-dialog-title">
          <span>🏆 Fastest Mine Sweepers</span>
          <button className="xp-dialog-close" onClick={onClose}>✕</button>
        </div>
        <div className="xp-dialog-body">
          {loading ? (
            <div>Loading...</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <tbody>
                {(['beginner', 'intermediate', 'expert'] as const).map(diff => (
                  <tr key={diff} style={{ borderBottom: '1px solid #ccc' }}>
                    <td style={{ padding: '6px 4px', fontWeight: 'bold', textTransform: 'capitalize' }}>
                      {diff}:
                    </td>
                    <td style={{ padding: '6px 4px', textAlign: 'right' }}>
                      {bests[diff] ? (
                        <>
                          <strong>{formatTime(bests[diff]!.time)}</strong>
                          <div style={{ fontSize: 10, color: '#888' }}>
                            {bests[diff]!.date}
                          </div>
                        </>
                      ) : (
                        <span style={{ color: '#999' }}>999 seconds</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="xp-dialog-footer">
          <button className="xp-btn" onClick={handleReset}>Reset Scores</button>
          <button className="xp-btn" onClick={onClose}>OK</button>
        </div>
      </div>
    </div>
  );
}
