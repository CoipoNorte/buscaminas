import { useState } from 'react';
import type { GameSettings } from '../db';

interface SettingsDialogProps {
  settings: GameSettings;
  onSave: (settings: GameSettings) => void;
  onClose: () => void;
  isMobile: boolean;
}

export default function SettingsDialog({ settings, onSave, onClose, isMobile }: SettingsDialogProps) {
  const [inputMode, setInputMode] = useState(settings.inputMode);

  const handleSave = () => {
    onSave({
      ...settings,
      inputMode,
    });
    onClose();
  };

  return (
    <div className="xp-modal-overlay" onClick={onClose}>
      <div className="xp-dialog" onClick={e => e.stopPropagation()} style={{ minWidth: '320px' }}>
        <div className="xp-dialog-title">
          <span>⚙️ Controls Settings</span>
          <button className="xp-dialog-close" onClick={onClose}>✕</button>
        </div>
        <div className="xp-dialog-body">
          {isMobile ? (
            <>
              <div className="xp-group">
                <div className="xp-group-label">Mobile Input Mode</div>
                <div style={{ marginTop: 4 }}>
                  <label className="xp-radio">
                    <input
                      type="radio"
                      name="inputMode"
                      checked={inputMode === 'touch'}
                      onChange={() => setInputMode('touch')}
                    />
                    <div>
                      <strong>Touch</strong>
                      <div style={{ fontSize: 10, color: '#666', marginTop: 2 }}>
                        Tap = reveal · Long press = flag/question
                      </div>
                    </div>
                  </label>
                  <label className="xp-radio">
                    <input
                      type="radio"
                      name="inputMode"
                      checked={inputMode === 'select'}
                      onChange={() => setInputMode('select')}
                    />
                    <div>
                      <strong>Select Mode</strong>
                      <div style={{ fontSize: 10, color: '#666', marginTop: 2 }}>
                        Toggle between dig/flag tool, then tap
                      </div>
                    </div>
                  </label>
                  <label className="xp-radio">
                    <input
                      type="radio"
                      name="inputMode"
                      checked={inputMode === 'dragdrop'}
                      onChange={() => setInputMode('dragdrop')}
                    />
                    <div>
                      <strong>Drag & Drop Flags</strong>
                      <div style={{ fontSize: 10, color: '#666', marginTop: 2 }}>
                        Tap = reveal · Drag flag icon onto cell to flag
                      </div>
                    </div>
                  </label>
                </div>
              </div>
            </>
          ) : (
            <div className="xp-group">
              <div className="xp-group-label">Desktop Controls</div>
              <div style={{ fontSize: 11, padding: '4px 0', lineHeight: 1.6 }}>
                <div>🖱️ <strong>Left click</strong> — Reveal cell</div>
                <div>🖱️ <strong>Right click</strong> — Flag / Question mark</div>
                <div>🖱️ <strong>Left click on number</strong> — Chord (auto-reveal neighbors)</div>
                <div>🖱️ <strong>Middle click</strong> — Chord</div>
              </div>
            </div>
          )}

          <div className="xp-group" style={{ marginTop: 12 }}>
            <div className="xp-group-label">Controls Reference</div>
            <div style={{ fontSize: 11, padding: '4px 0', lineHeight: 1.8 }}>
              <div>💣 <strong>Mines</strong> — Don't click on them!</div>
              <div>🚩 <strong>Flags</strong> — Mark suspected mines</div>
              <div>❓ <strong>Question</strong> — Mark unsure cells</div>
              <div>🔢 <strong>Numbers</strong> — Adjacent mine count</div>
              <div>🎯 <strong>Chord</strong> — If flags match number, reveal neighbors</div>
            </div>
          </div>
        </div>
        <div className="xp-dialog-footer">
          <button className="xp-btn" onClick={handleSave}>OK</button>
          <button className="xp-btn" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
