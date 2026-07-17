import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  createEmptyBoard,
  placeMines,
  revealCell,
  toggleFlag,
  revealAllMines,
  checkWin,
  countFlags,
  chordReveal,
  DIFFICULTY_CONFIGS,
  type CellState,
  type GameState,
  type Difficulty,
} from './engine';
import { saveRecord, saveSettings, getSettings, type GameSettings } from './db';
import Cell from './components/Cell';
import Counter from './components/Counter';
import SettingsDialog from './components/SettingsDialog';
import BestTimesDialog from './components/BestTimesDialog';
import CustomDialog from './components/CustomDialog';
import AboutDialog from './components/AboutDialog';
import WinDialog from './components/WinDialog';

/* ===== helpers ===== */
function useIsMobile() {
  const [m, setM] = useState(false);
  useEffect(() => {
    const check = () => setM(window.innerWidth <= 768 || 'ontouchstart' in window);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);
  return m;
}

function useWindowSize() {
  const [s, setS] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => {
    const fn = () => setS({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', fn);
    return () => window.removeEventListener('resize', fn);
  }, []);
  return s;
}

/* ===== COMPONENT ===== */
export default function App() {
  const isMobile = useIsMobile();
  const winSize = useWindowSize();

  /* ----- game state ----- */
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner');
  const [rows, setRows] = useState(9);
  const [cols, setCols] = useState(9);
  const [totalMines, setTotalMines] = useState(10);
  const [board, setBoard] = useState<CellState[][]>(() => createEmptyBoard(9, 9));
  const [gameState, setGameState] = useState<GameState>('idle');
  const [time, setTime] = useState(0);
  const [facePressed, setFacePressed] = useState(false);

  /* ----- settings ----- */
  const [settings, setSettings] = useState<GameSettings>({
    id: 'main', inputMode: 'touch', soundEnabled: true,
  });
  const [selectTool, setSelectTool] = useState<'dig' | 'flag'>('dig');

  /* ----- menus & dialogs ----- */
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showBestTimes, setShowBestTimes] = useState(false);
  const [showCustom, setShowCustom] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showWin, setShowWin] = useState(false);

  const [customConfig, setCustomConfig] = useState({ rows: 16, cols: 30, mines: 99 });

  /* ----- zoom ----- */
  const [zoomLevel, setZoomLevel] = useState(100); // percentage

  /* ----- drag & drop ----- */
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<HTMLDivElement | null>(null);

  /* ----- refs for stable callbacks ----- */
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const gameStateRef = useRef(gameState); gameStateRef.current = gameState;
  const timeRef = useRef(time); timeRef.current = time;
  const difficultyRef = useRef(difficulty); difficultyRef.current = difficulty;
  const totalMinesRef = useRef(totalMines); totalMinesRef.current = totalMines;
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  /* ----- load settings ----- */
  useEffect(() => { getSettings().then(s => setSettings(s)); }, []);

  /* ----- timer ----- */
  useEffect(() => {
    if (gameState === 'playing') {
      timerRef.current = setInterval(() => setTime(t => Math.min(999, t + 1)), 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [gameState]);

  /* ----- win dialog ----- */
  useEffect(() => {
    if (gameState === 'won') setTimeout(() => setShowWin(true), 500);
  }, [gameState]);

  /* ----- close menus ----- */
  useEffect(() => {
    if (!activeMenu) return;
    const fn = () => setActiveMenu(null);
    document.addEventListener('click', fn);
    return () => document.removeEventListener('click', fn);
  }, [activeMenu]);

  /* ----- F2 shortcut ----- */
  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === 'F2') { e.preventDefault(); handleNewGame(); } };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  });

  /* ===== CELL SIZE ===== */
  const baseCellSize = useMemo(() => {
    // desktop: comfortable size
    if (!isMobile) return 24;
    // mobile: fit board into screen width
    const availW = winSize.w - 36;
    const availH = winSize.h - 220;
    const fitW = Math.floor(availW / cols);
    const fitH = Math.floor(availH / rows);
    return Math.max(18, Math.min(44, Math.min(fitW, fitH)));
  }, [isMobile, winSize.w, winSize.h, cols, rows]);

  const cellSize = Math.round(baseCellSize * zoomLevel / 100);

  /* board fits in viewport? */
  const boardPixelW = cellSize * cols + 6; // +borders
  const boardPixelH = cellSize * rows + 6;
  const containerMaxW = isMobile ? winSize.w - 24 : winSize.w - 60;
  const containerMaxH = isMobile ? winSize.h - 200 : winSize.h - 140;
  const needsScroll = boardPixelW > containerMaxW || boardPixelH > containerMaxH;
  const scrollW = Math.min(boardPixelW, containerMaxW);
  const scrollH = Math.min(boardPixelH, containerMaxH);

  /* ===== MINIMAP ===== */
  const minimapRef = useRef<HTMLCanvasElement | null>(null);
  const minimapScale = useMemo(() => {
    const maxMmW = isMobile ? 140 : 180;
    const maxMmH = isMobile ? 80 : 100;
    const scaleW = maxMmW / cols;
    const scaleH = maxMmH / rows;
    return Math.max(2, Math.min(scaleW, scaleH, 6));
  }, [cols, rows, isMobile]);
  const mmW = Math.round(cols * minimapScale);
  const mmH = Math.round(rows * minimapScale);

  /* draw minimap */
  useEffect(() => {
    if (!needsScroll || !minimapRef.current) return;
    const ctx = minimapRef.current.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, mmW, mmH);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = board[r]?.[c];
        if (!cell) continue;
        if (cell.revealed) {
          ctx.fillStyle = cell.mine ? (cell.exploded ? '#f00' : '#888') : '#d0d0d0';
        } else if (cell.flagged) {
          ctx.fillStyle = '#e03030';
        } else {
          ctx.fillStyle = '#c0c0c0';
        }
        ctx.fillRect(c * minimapScale, r * minimapScale, minimapScale, minimapScale);
      }
    }
  }, [board, needsScroll, mmW, mmH, rows, cols, minimapScale]);

  /* minimap viewport indicator */
  const [mmViewport, setMmViewport] = useState({ x: 0, y: 0, w: 0, h: 0 });
  const updateMmViewport = useCallback(() => {
    const el = scrollerRef.current;
    if (!el || !needsScroll) return;
    const sx = el.scrollLeft / boardPixelW;
    const sy = el.scrollTop / boardPixelH;
    const sw = el.clientWidth / boardPixelW;
    const sh = el.clientHeight / boardPixelH;
    setMmViewport({
      x: sx * mmW,
      y: sy * mmH,
      w: Math.min(sw, 1) * mmW,
      h: Math.min(sh, 1) * mmH,
    });
  }, [needsScroll, boardPixelW, boardPixelH, mmW, mmH]);

  useEffect(() => { updateMmViewport(); }, [updateMmViewport, zoomLevel, board]);

  /* ---- minimap drag / click to scroll ---- */
  const mmDraggingRef = useRef(false);
  const mmWrapRef = useRef<HTMLDivElement | null>(null);

  const scrollToMinimapXY = useCallback((clientX: number, clientY: number) => {
    const el = scrollerRef.current;
    const wrap = mmWrapRef.current;
    if (!el || !wrap) return;
    const rect = wrap.getBoundingClientRect();
    const mx = clientX - rect.left - 2;   // 2px border offset
    const my = clientY - rect.top - 2;
    const ratioX = mx / mmW;
    const ratioY = my / mmH;
    el.scrollLeft = ratioX * boardPixelW - el.clientWidth / 2;
    el.scrollTop  = ratioY * boardPixelH - el.clientHeight / 2;
    updateMmViewport();
  }, [mmW, mmH, boardPixelW, boardPixelH, updateMmViewport]);

  /* mouse drag */
  const handleMmMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    mmDraggingRef.current = true;
    scrollToMinimapXY(e.clientX, e.clientY);
  }, [scrollToMinimapXY]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!mmDraggingRef.current) return;
      e.preventDefault();
      scrollToMinimapXY(e.clientX, e.clientY);
    };
    const onUp = () => { mmDraggingRef.current = false; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [scrollToMinimapXY]);

  /* touch drag */
  const handleMmTouchStart = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    mmDraggingRef.current = true;
    scrollToMinimapXY(e.touches[0].clientX, e.touches[0].clientY);
  }, [scrollToMinimapXY]);

  const handleMmTouchMove = useCallback((e: React.TouchEvent) => {
    if (!mmDraggingRef.current) return;
    e.preventDefault();
    scrollToMinimapXY(e.touches[0].clientX, e.touches[0].clientY);
  }, [scrollToMinimapXY]);

  const handleMmTouchEnd = useCallback(() => {
    mmDraggingRef.current = false;
  }, []);

  /* ===== GAME LOGIC ===== */
  const startNewGame = useCallback((r: number, c: number, m: number, diff: Difficulty) => {
    setRows(r); setCols(c); setTotalMines(m); setDifficulty(diff);
    setBoard(createEmptyBoard(r, c));
    setGameState('idle'); setTime(0);
    setSelectTool('dig'); setShowWin(false);
  }, []);

  const handleReveal = useCallback((row: number, col: number) => {
    if (gameStateRef.current === 'won' || gameStateRef.current === 'lost') return;
    if (isMobile && settings.inputMode === 'select' && selectTool === 'flag') {
      setBoard(prev => toggleFlag(prev, row, col));
      return;
    }
    setBoard(prev => {
      let cur = prev;
      if (gameStateRef.current === 'idle') {
        cur = placeMines(cur, totalMinesRef.current, row, col);
        setGameState('playing');
      }
      const res = revealCell(cur, row, col);
      if (res.hitMine) { setGameState('lost'); return revealAllMines(res.board); }
      if (checkWin(res.board)) {
        setGameState('won');
        const d = difficultyRef.current;
        if (d !== 'custom') saveRecord({ difficulty: d, time: timeRef.current, date: new Date().toLocaleDateString(), won: true }).catch(console.error);
        return res.board.map(r => r.map(c => (c.mine && !c.revealed ? { ...c, flagged: true } : c)));
      }
      return res.board;
    });
  }, [isMobile, settings.inputMode, selectTool]);

  const handleFlag = useCallback((row: number, col: number) => {
    if (gameStateRef.current === 'won' || gameStateRef.current === 'lost') return;
    setBoard(prev => toggleFlag(prev, row, col));
  }, []);

  const handleChord = useCallback((row: number, col: number) => {
    if (gameStateRef.current !== 'playing') return;
    setBoard(prev => {
      const res = chordReveal(prev, row, col);
      if (res.hitMine) { setGameState('lost'); return revealAllMines(res.board); }
      if (checkWin(res.board)) {
        setGameState('won');
        const d = difficultyRef.current;
        if (d !== 'custom') saveRecord({ difficulty: d as 'beginner'|'intermediate'|'expert', time: timeRef.current, date: new Date().toLocaleDateString(), won: true }).catch(console.error);
        return res.board.map(r => r.map(c => (c.mine && !c.revealed ? { ...c, flagged: true } : c)));
      }
      return res.board;
    });
  }, []);

  const handlePressStart = useCallback(() => setFacePressed(true), []);
  const handlePressEnd = useCallback(() => setFacePressed(false), []);
  const handleNewGame = () => startNewGame(rows, cols, totalMines, difficulty);

  const handleDifficultySelect = (diff: Difficulty) => {
    setActiveMenu(null);
    if (diff === 'custom') { setShowCustom(true); return; }
    const cfg = DIFFICULTY_CONFIGS[diff];
    setZoomLevel(100);
    startNewGame(cfg.rows, cfg.cols, cfg.mines, diff);
  };
  const handleCustomStart = (r: number, c: number, m: number) => {
    setCustomConfig({ rows: r, cols: c, mines: m });
    setZoomLevel(100);
    startNewGame(r, c, m, 'custom');
  };
  const handleSaveSettings = (ns: GameSettings) => {
    setSettings(ns); saveSettings(ns).catch(console.error);
  };

  const minesRemaining = totalMines - countFlags(board);

  const getSmiley = () => {
    if (gameState === 'won') return '😎';
    if (gameState === 'lost') return '😵';
    if (facePressed) return '😮';
    return '🙂';
  };

  /* zoom */
  const zoomIn = () => setZoomLevel(z => Math.min(200, z + 15));
  const zoomOut = () => setZoomLevel(z => Math.max(40, z - 15));
  const zoomFit = () => {
    const fitW = Math.floor(containerMaxW / cols);
    const fitH = Math.floor(containerMaxH / rows);
    const fitCell = Math.min(fitW, fitH);
    const pct = Math.round(fitCell / baseCellSize * 100);
    setZoomLevel(Math.max(40, Math.min(200, pct)));
  };

  /* drag & drop */
  const handleDragStart = (e: React.TouchEvent) => {
    if (settings.inputMode !== 'dragdrop') return;
    setIsDragging(true);
    const t = e.touches[0];
    if (dragRef.current) { dragRef.current.style.display = 'block'; dragRef.current.style.left = `${t.clientX - 15}px`; dragRef.current.style.top = `${t.clientY - 15}px`; }
  };
  const handleDragMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const t = e.touches[0];
    if (dragRef.current) { dragRef.current.style.left = `${t.clientX - 15}px`; dragRef.current.style.top = `${t.clientY - 15}px`; }
  };
  const handleDragEnd = (e: React.TouchEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    if (dragRef.current) dragRef.current.style.display = 'none';
    const t = e.changedTouches[0];
    const el = document.elementFromPoint(t.clientX, t.clientY);
    if (el) { const c = el.closest('[data-row]'); if (c) handleFlag(parseInt(c.getAttribute('data-row')!), parseInt(c.getAttribute('data-col')!)); }
  };

  /* difficulty label helper */
  const diffLabel = (d: string) => {
    const cfg = DIFFICULTY_CONFIGS[d];
    if (!cfg) return '';
    return `${cfg.cols}×${cfg.rows}, ${cfg.mines} mines`;
  };

  /* ===== RENDER ===== */
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div className="xp-window">
        {/* Title bar */}
        <div className="xp-titlebar">
          <div className="xp-titlebar-icon">💣</div>
          <div className="xp-titlebar-text">Minesweeper</div>
          <div className="xp-titlebar-buttons">
            <button className="xp-titlebar-btn">—</button>
            <button className="xp-titlebar-btn">☐</button>
            <button className="xp-titlebar-btn close">✕</button>
          </div>
        </div>

        {/* Menu bar */}
        <div className="xp-menubar">
          {/* Game */}
          <div
            className={`xp-menu-item ${activeMenu === 'game' ? 'active' : ''}`}
            onClick={e => { e.stopPropagation(); setActiveMenu(activeMenu === 'game' ? null : 'game'); }}
            onMouseEnter={() => activeMenu && setActiveMenu('game')}
          >
            Game
            {activeMenu === 'game' && (
              <div className="xp-dropdown">
                <div className="xp-dropdown-item" onClick={handleNewGame}>
                  New <span className="shortcut">F2</span>
                </div>
                <div className="xp-dropdown-separator" />
                <div className="xp-dropdown-item" onClick={() => handleDifficultySelect('beginner')}>
                  {difficulty === 'beginner' && <span className="check">●</span>}
                  Beginner <span className="desc">{diffLabel('beginner')}</span>
                </div>
                <div className="xp-dropdown-item" onClick={() => handleDifficultySelect('intermediate')}>
                  {difficulty === 'intermediate' && <span className="check">●</span>}
                  Intermediate <span className="desc">{diffLabel('intermediate')}</span>
                </div>
                <div className="xp-dropdown-item" onClick={() => handleDifficultySelect('expert')}>
                  {difficulty === 'expert' && <span className="check">●</span>}
                  Expert <span className="desc">{diffLabel('expert')}</span>
                </div>
                <div className="xp-dropdown-item" onClick={() => handleDifficultySelect('custom')}>
                  {difficulty === 'custom' && <span className="check">●</span>}
                  Custom...
                </div>
                <div className="xp-dropdown-separator" />
                <div className="xp-dropdown-item" onClick={() => { setShowBestTimes(true); setActiveMenu(null); }}>
                  🏆 Best Times...
                </div>
                <div className="xp-dropdown-separator" />
                <div className="xp-dropdown-item" onClick={() => setActiveMenu(null)}>
                  Exit
                </div>
              </div>
            )}
          </div>

          {/* Help */}
          <div
            className={`xp-menu-item ${activeMenu === 'help' ? 'active' : ''}`}
            onClick={e => { e.stopPropagation(); setActiveMenu(activeMenu === 'help' ? null : 'help'); }}
            onMouseEnter={() => activeMenu && setActiveMenu('help')}
          >
            Help
            {activeMenu === 'help' && (
              <div className="xp-dropdown">
                <div className="xp-dropdown-item" onClick={() => { setShowSettings(true); setActiveMenu(null); }}>
                  ⚙️ Controls & Settings...
                </div>
                <div className="xp-dropdown-separator" />
                <div className="xp-dropdown-item" onClick={() => { setShowAbout(true); setActiveMenu(null); }}>
                  About Minesweeper...
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Game area */}
        <div className="xp-game-area">
          {/* Status bar */}
          <div className="xp-status-bar">
            <Counter value={minesRemaining} />
            <button
              className="xp-smiley-btn"
              onClick={handleNewGame}
              onMouseDown={() => setFacePressed(true)}
              onMouseUp={() => setFacePressed(false)}
              onMouseLeave={() => setFacePressed(false)}
              onTouchStart={() => setFacePressed(true)}
              onTouchEnd={() => setFacePressed(false)}
            >
              {getSmiley()}
            </button>
            <Counter value={time} />
          </div>

          {/* Board wrapper */}
          <div className="board-scroll-area" style={{ width: scrollW, height: scrollH }}>
            <div
              className="board-scroller"
              ref={scrollerRef}
              style={{ width: '100%', height: '100%' }}
              onScroll={updateMmViewport}
            >
              <div
                className="xp-board"
                style={{ '--xp-cell-size': `${cellSize}px` } as React.CSSProperties}
              >
                {board.map((row, rIdx) => (
                  <div key={rIdx} className="xp-row">
                    {row.map((cell, cIdx) => (
                      <Cell
                        key={`${rIdx}-${cIdx}`}
                        cell={cell} row={rIdx} col={cIdx}
                        gameOver={gameState === 'won' || gameState === 'lost'}
                        onReveal={handleReveal}
                        onFlag={handleFlag}
                        onChord={handleChord}
                        onPressStart={handlePressStart}
                        onPressEnd={handlePressEnd}
                        inputMode={settings.inputMode}
                        isMobile={isMobile}
                        pressed={false}
                        neighborPressed={false}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Zoom bar — always visible when board is large or on mobile */}
        <div className="zoom-bar">
          <button onClick={zoomOut} title="Zoom out">−</button>
          <span>{zoomLevel}%</span>
          <button onClick={zoomIn} title="Zoom in">+</button>
          {needsScroll && <button onClick={zoomFit} title="Fit to screen" style={{ fontSize: 10, width: 'auto', padding: '0 4px' }}>Fit</button>}
        </div>

        {/* Mobile toolbar */}
        {isMobile && (
          <div className="mobile-toolbar">
            {settings.inputMode === 'select' && (
              <>
                <button className={`xp-btn ${selectTool === 'dig' ? 'active-tool' : ''}`} style={{ minWidth: 56 }} onClick={() => setSelectTool('dig')}>
                  ⛏️ Dig
                </button>
                <button className={`xp-btn ${selectTool === 'flag' ? 'active-tool' : ''}`} style={{ minWidth: 56 }} onClick={() => setSelectTool('flag')}>
                  🚩 Flag
                </button>
              </>
            )}
            {settings.inputMode === 'dragdrop' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div
                  style={{
                    width: 34, height: 34,
                    background: '#c0c0c0',
                    border: '2px solid', borderColor: '#fff #808080 #808080 #fff',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 18, cursor: 'grab', touchAction: 'none',
                  }}
                  onTouchStart={handleDragStart}
                  onTouchMove={handleDragMove}
                  onTouchEnd={handleDragEnd}
                >🚩</div>
                <span style={{ fontSize: 10, color: '#666' }}>← Drag flag</span>
              </div>
            )}
            {settings.inputMode === 'touch' && (
              <span style={{ fontSize: 10, color: '#555' }}>Tap = reveal · Long press = 🚩 flag</span>
            )}
            <button className="xp-btn" style={{ minWidth: 28, padding: '0 4px' }} onClick={() => setShowSettings(true)}>⚙️</button>
          </div>
        )}

        {/* Status info */}
        <div className="mobile-status-bar">
          {difficulty !== 'custom'
            ? `${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} — ${DIFFICULTY_CONFIGS[difficulty]?.cols}×${DIFFICULTY_CONFIGS[difficulty]?.rows}`
            : `Custom — ${cols}×${rows}`
          } · {totalMines} mines
        </div>
      </div>

      {/* Minimap — floating below the window, external & semi-transparent */}
      {needsScroll && (
        <div className="minimap-external">

          <div
            className="minimap-canvas-wrap"
            ref={mmWrapRef}
            style={{ width: mmW + 4, height: mmH + 4 }}
            onMouseDown={handleMmMouseDown}
            onTouchStart={handleMmTouchStart}
            onTouchMove={handleMmTouchMove}
            onTouchEnd={handleMmTouchEnd}
          >
            <canvas
              ref={minimapRef}
              width={mmW}
              height={mmH}
            />
            <div
              className="minimap-viewport"
              style={{
                left: mmViewport.x + 2,
                top: mmViewport.y + 2,
                width: Math.max(4, mmViewport.w),
                height: Math.max(4, mmViewport.h),
              }}
            />
          </div>
        </div>
      )}

      {/* floating drag flag */}
      <div ref={dragRef} style={{ display: 'none', position: 'fixed', width: 30, height: 30, fontSize: 24, pointerEvents: 'none', zIndex: 9999 }}>🚩</div>

      {/* Dialogs */}
      {showSettings && <SettingsDialog settings={settings} onSave={handleSaveSettings} onClose={() => setShowSettings(false)} isMobile={isMobile} />}
      {showBestTimes && <BestTimesDialog onClose={() => setShowBestTimes(false)} />}
      {showCustom && <CustomDialog onStart={handleCustomStart} onClose={() => setShowCustom(false)} initial={customConfig} />}
      {showAbout && <AboutDialog onClose={() => setShowAbout(false)} />}
      {showWin && <WinDialog time={time} difficulty={difficulty} onClose={() => setShowWin(false)} onNewGame={() => { setShowWin(false); handleNewGame(); }} />}
    </div>
  );
}
