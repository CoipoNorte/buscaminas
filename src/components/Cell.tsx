import { memo, useRef } from 'react';
import type { CellState } from '../engine';

interface CellProps {
  cell: CellState;
  row: number;
  col: number;
  gameOver: boolean;
  onReveal: (row: number, col: number) => void;
  onFlag: (row: number, col: number) => void;
  onChord: (row: number, col: number) => void;
  onPressStart: () => void;
  onPressEnd: () => void;
  inputMode: 'touch' | 'dragdrop' | 'select';
  isMobile: boolean;
  pressed: boolean;
  neighborPressed: boolean;
}

const MINE_SYMBOL = '💣';
const FLAG_SYMBOL = '🚩';
const WRONG_FLAG = '❌';

function CellComponent({
  cell,
  row,
  col,
  gameOver,
  onReveal,
  onFlag,
  onChord,
  onPressStart,
  onPressEnd,
  inputMode,
  isMobile,
  pressed,
  neighborPressed,
}: CellProps) {

  /* ====== DESKTOP: mouse handlers ====== */
  const handleMouseDown = (e: React.MouseEvent) => {
    if (gameOver) return;
    e.preventDefault();
    if (e.button === 0 && !cell.revealed && !cell.flagged) onPressStart();
    if (e.button === 1 && cell.revealed) onPressStart();
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (gameOver) return;
    onPressEnd();
    if (e.button === 2) { onFlag(row, col); return; }
    if (e.button === 1) { if (cell.revealed) onChord(row, col); return; }
    if (e.button === 0) {
      if (cell.revealed && cell.adjacentMines > 0) onChord(row, col);
      else if (!cell.flagged && !cell.questioned) onReveal(row, col);
    }
  };

  /* context menu: ONLY flag on desktop, on mobile just prevent the native menu */
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    // on mobile we handle everything via touch — do NOT call onFlag here
    // otherwise it double-fires with the long-press timer
    if (isMobile) return;
    if (gameOver) return;
    onFlag(row, col);
  };

  /* ====== MOBILE: touch handlers ====== */
  const touchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressedRef = useRef(false);

  const handleTouchStart = () => {
    if (gameOver) return;
    longPressedRef.current = false;

    if (inputMode === 'touch') {
      onPressStart();
      if (!cell.revealed) {
        touchTimerRef.current = setTimeout(() => {
          longPressedRef.current = true;
          onFlag(row, col);
          onPressEnd();
          touchTimerRef.current = null;
        }, 400);
      }
    } else if (inputMode === 'select' || inputMode === 'dragdrop') {
      onPressStart();
    }
  };

  const handleTouchEnd = (ev: React.TouchEvent) => {
    if (gameOver) return;
    ev.preventDefault();

    if (touchTimerRef.current) {
      clearTimeout(touchTimerRef.current);
      touchTimerRef.current = null;
    }
    onPressEnd();

    if (inputMode === 'touch') {
      if (!longPressedRef.current) {
        if (cell.revealed && cell.adjacentMines > 0) {
          onChord(row, col);
        } else if (!cell.revealed && !cell.flagged && !cell.questioned) {
          onReveal(row, col);
        }
      }
    } else if (inputMode === 'select') {
      onReveal(row, col);
    } else if (inputMode === 'dragdrop') {
      if (!cell.flagged && !cell.questioned) onReveal(row, col);
    }
  };

  const handleTouchCancel = () => {
    if (touchTimerRef.current) {
      clearTimeout(touchTimerRef.current);
      touchTimerRef.current = null;
    }
    onPressEnd();
  };

  /* ====== Appearance ====== */
  let content: React.ReactNode = null;
  let className = 'xp-cell';

  if (cell.revealed) {
    className += ' revealed';
    if ((cell as any).exploded) {
      className += ' exploded';
      content = <span className="cell-icon">{MINE_SYMBOL}</span>;
    } else if (cell.mine) {
      content = <span className="cell-icon">{MINE_SYMBOL}</span>;
    } else if ((cell as any).wrongFlag) {
      className += ' wrong-flag';
      content = <span className="cell-icon">{WRONG_FLAG}</span>;
    } else if (cell.adjacentMines > 0) {
      content = <span className={`n${cell.adjacentMines}`}>{cell.adjacentMines}</span>;
    }
  } else {
    if (cell.flagged) {
      className += ' flagged';
      content = <span className="cell-icon">{FLAG_SYMBOL}</span>;
    } else if (cell.questioned) {
      className += ' questioned';
      content = <span className="cell-question">?</span>;
    }
    if ((pressed || neighborPressed) && !cell.flagged && !cell.questioned) {
      className += ' pressed';
    }
  }

  return (
    <div
      className={className}
      onMouseDown={!isMobile ? handleMouseDown : undefined}
      onMouseUp={!isMobile ? handleMouseUp : undefined}
      onContextMenu={handleContextMenu}
      onTouchStart={isMobile ? handleTouchStart : undefined}
      onTouchEnd={isMobile ? handleTouchEnd : undefined}
      onTouchCancel={isMobile ? handleTouchCancel : undefined}
      data-row={row}
      data-col={col}
    >
      {content}
    </div>
  );
}

export default memo(CellComponent);
