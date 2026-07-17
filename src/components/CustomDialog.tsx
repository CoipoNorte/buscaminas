import { useState } from 'react';

interface CustomDialogProps {
  onStart: (rows: number, cols: number, mines: number) => void;
  onClose: () => void;
  initial?: { rows: number; cols: number; mines: number };
}

export default function CustomDialog({ onStart, onClose, initial }: CustomDialogProps) {
  const [rows, setRows] = useState(initial?.rows || 16);
  const [cols, setCols] = useState(initial?.cols || 30);
  const [mines, setMines] = useState(initial?.mines || 99);

  const handleOk = () => {
    const r = Math.max(9, Math.min(24, rows));
    const c = Math.max(9, Math.min(30, cols));
    const maxMines = (r - 1) * (c - 1);
    const m = Math.max(10, Math.min(maxMines, mines));
    onStart(r, c, m);
    onClose();
  };

  return (
    <div className="xp-modal-overlay" onClick={onClose}>
      <div className="xp-dialog" onClick={e => e.stopPropagation()}>
        <div className="xp-dialog-title">
          <span>Custom Field</span>
          <button className="xp-dialog-close" onClick={onClose}>✕</button>
        </div>
        <div className="xp-dialog-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '8px 12px', alignItems: 'center' }}>
            <label style={{ fontSize: 12 }}>Height (9-24):</label>
            <input
              className="xp-input"
              type="number"
              min={9}
              max={24}
              value={rows}
              onChange={e => setRows(parseInt(e.target.value) || 9)}
            />
            <label style={{ fontSize: 12 }}>Width (9-30):</label>
            <input
              className="xp-input"
              type="number"
              min={9}
              max={30}
              value={cols}
              onChange={e => setCols(parseInt(e.target.value) || 9)}
            />
            <label style={{ fontSize: 12 }}>Mines (10-{(Math.max(9, rows) - 1) * (Math.max(9, cols) - 1)}):</label>
            <input
              className="xp-input"
              type="number"
              min={10}
              max={(Math.max(9, rows) - 1) * (Math.max(9, cols) - 1)}
              value={mines}
              onChange={e => setMines(parseInt(e.target.value) || 10)}
            />
          </div>
        </div>
        <div className="xp-dialog-footer">
          <button className="xp-btn" onClick={handleOk}>OK</button>
          <button className="xp-btn" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
