interface WinDialogProps {
  time: number;
  difficulty: string;
  onClose: () => void;
  onNewGame: () => void;
}

export default function WinDialog({ time, difficulty, onClose, onNewGame }: WinDialogProps) {
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return m > 0 ? `${m} minute${m > 1 ? 's' : ''} ${s} second${s !== 1 ? 's' : ''}` : `${s} second${s !== 1 ? 's' : ''}`;
  };

  return (
    <div className="xp-modal-overlay" onClick={onClose}>
      <div className="xp-dialog" onClick={e => e.stopPropagation()} style={{ maxWidth: '300px' }}>
        <div className="xp-dialog-title">
          <span>🎉 Congratulations!</span>
          <button className="xp-dialog-close" onClick={onClose}>✕</button>
        </div>
        <div className="xp-dialog-body" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>🏆</div>
          <div style={{ fontSize: 13, fontWeight: 'bold', marginBottom: 8 }}>
            You won!
          </div>
          <div style={{ fontSize: 12, marginBottom: 4 }}>
            Difficulty: <strong style={{ textTransform: 'capitalize' }}>{difficulty}</strong>
          </div>
          <div style={{ fontSize: 12, marginBottom: 8 }}>
            Time: <strong>{formatTime(time)}</strong>
          </div>
          {difficulty !== 'custom' && (
            <div style={{ fontSize: 10, color: '#888' }}>
              Your time has been saved to Best Times!
            </div>
          )}
        </div>
        <div className="xp-dialog-footer">
          <button className="xp-btn" onClick={onNewGame}>New Game</button>
          <button className="xp-btn" onClick={onClose}>OK</button>
        </div>
      </div>
    </div>
  );
}
