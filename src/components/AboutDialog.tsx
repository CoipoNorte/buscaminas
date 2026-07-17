interface AboutDialogProps {
  onClose: () => void;
}

export default function AboutDialog({ onClose }: AboutDialogProps) {
  return (
    <div className="xp-modal-overlay" onClick={onClose}>
      <div className="xp-dialog" onClick={e => e.stopPropagation()} style={{ maxWidth: '340px' }}>
        <div className="xp-dialog-title">
          <span>About Minesweeper</span>
          <button className="xp-dialog-close" onClick={onClose}>✕</button>
        </div>
        <div className="xp-dialog-body" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>💣</div>
          <div style={{ fontWeight: 'bold', fontSize: 16, marginBottom: 4 }}>
            Minesweeper
          </div>
          <div style={{ fontSize: 11, color: '#666', marginBottom: 12 }}>
            Windows XP Edition Clone
          </div>
          
          <div style={{ 
            fontSize: 11, 
            color: '#444', 
            lineHeight: 1.7,
            padding: '10px 0',
            borderTop: '1px solid #ccc',
            borderBottom: '1px solid #ccc',
            margin: '8px 0'
          }}>
            Una recreación pixel-perfect del clásico<br />
            Buscaminas de Windows XP.<br /><br />
            🎮 Desktop + Mobile responsive<br />
            💾 Records guardados en IndexedDB<br />
            🗺️ Minimap con drag para tableros grandes
          </div>

          <div style={{ marginTop: 12, fontSize: 12 }}>
            <div style={{ color: '#333', fontWeight: 'bold' }}>
              Desarrollado por
            </div>
            <div style={{ 
              fontSize: 14, 
              fontWeight: 'bold', 
              color: '#0054e3',
              marginTop: 4
            }}>
              CoipoNorte
            </div>
            <a 
              href="https://github.com/CoipoNorte" 
              target="_blank" 
              rel="noopener noreferrer"
              style={{ 
                fontSize: 10, 
                color: '#666',
                textDecoration: 'none'
              }}
            >
              github.com/CoipoNorte
            </a>
          </div>

          <div style={{ fontSize: 10, marginTop: 14, color: '#999' }}>
            React + Vite + TypeScript<br />
            © 2026 — Proyecto de nostalgia personal
          </div>
        </div>
        <div className="xp-dialog-footer">
          <button className="xp-btn" onClick={onClose}>OK</button>
        </div>
      </div>
    </div>
  );
}
