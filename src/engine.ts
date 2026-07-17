export type CellState = {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  questioned: boolean;
  adjacentMines: number;
  exploded?: boolean;
};

export type GameState = 'idle' | 'playing' | 'won' | 'lost';

export type Difficulty = 'beginner' | 'intermediate' | 'expert' | 'custom';

export interface DifficultyConfig {
  rows: number;
  cols: number;
  mines: number;
}

export const DIFFICULTY_CONFIGS: Record<string, DifficultyConfig> = {
  beginner: { rows: 9, cols: 9, mines: 10 },
  intermediate: { rows: 16, cols: 16, mines: 40 },
  expert: { rows: 16, cols: 30, mines: 99 },
};

export function createEmptyBoard(rows: number, cols: number): CellState[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      mine: false,
      revealed: false,
      flagged: false,
      questioned: false,
      adjacentMines: 0,
    }))
  );
}

export function placeMines(
  board: CellState[][],
  mines: number,
  safeRow: number,
  safeCol: number
): CellState[][] {
  const rows = board.length;
  const cols = board[0].length;
  const newBoard = board.map(row => row.map(cell => ({ ...cell })));
  let placed = 0;

  while (placed < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    // Safe zone: don't place mine on clicked cell or its neighbors
    if (
      Math.abs(r - safeRow) <= 1 &&
      Math.abs(c - safeCol) <= 1
    ) {
      continue;
    }
    if (!newBoard[r][c].mine) {
      newBoard[r][c].mine = true;
      placed++;
    }
  }

  // Calculate adjacent mines
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (newBoard[r][c].mine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && newBoard[nr][nc].mine) {
            count++;
          }
        }
      }
      newBoard[r][c].adjacentMines = count;
    }
  }

  return newBoard;
}

export function revealCell(
  board: CellState[][],
  row: number,
  col: number
): { board: CellState[][]; hitMine: boolean } {
  const rows = board.length;
  const cols = board[0].length;
  const newBoard = board.map(r => r.map(c => ({ ...c })));

  if (newBoard[row][col].flagged || newBoard[row][col].questioned || newBoard[row][col].revealed) {
    return { board: newBoard, hitMine: false };
  }

  if (newBoard[row][col].mine) {
    newBoard[row][col].revealed = true;
    newBoard[row][col].exploded = true;
    return { board: newBoard, hitMine: true };
  }

  // Flood fill for empty cells
  const stack: [number, number][] = [[row, col]];
  while (stack.length > 0) {
    const [r, c] = stack.pop()!;
    if (r < 0 || r >= rows || c < 0 || c >= cols) continue;
    if (newBoard[r][c].revealed || newBoard[r][c].flagged || newBoard[r][c].mine) continue;

    newBoard[r][c].revealed = true;

    if (newBoard[r][c].adjacentMines === 0) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          stack.push([r + dr, c + dc]);
        }
      }
    }
  }

  return { board: newBoard, hitMine: false };
}

export function chordReveal(
  board: CellState[][],
  row: number,
  col: number
): { board: CellState[][]; hitMine: boolean } {
  const rows = board.length;
  const cols = board[0].length;
  const cell = board[row][col];

  if (!cell.revealed || cell.adjacentMines === 0) {
    return { board, hitMine: false };
  }

  // Count adjacent flags
  let flagCount = 0;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = row + dr;
      const nc = col + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc].flagged) {
        flagCount++;
      }
    }
  }

  if (flagCount !== cell.adjacentMines) {
    return { board, hitMine: false };
  }

  let currentBoard = board.map(r => r.map(c => ({ ...c })));
  let hitMine = false;

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = row + dr;
      const nc = col + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        if (!currentBoard[nr][nc].revealed && !currentBoard[nr][nc].flagged) {
          const result = revealCell(currentBoard, nr, nc);
          currentBoard = result.board;
          if (result.hitMine) hitMine = true;
        }
      }
    }
  }

  return { board: currentBoard, hitMine };
}

export function toggleFlag(board: CellState[][], row: number, col: number): CellState[][] {
  const newBoard = board.map(r => r.map(c => ({ ...c })));
  const cell = newBoard[row][col];
  if (cell.revealed) return newBoard;

  if (!cell.flagged && !cell.questioned) {
    cell.flagged = true;
  } else if (cell.flagged) {
    cell.flagged = false;
    cell.questioned = true;
  } else {
    cell.questioned = false;
    cell.flagged = false;
  }

  return newBoard;
}

export function revealAllMines(board: CellState[][]): CellState[][] {
  return board.map(row =>
    row.map(cell => {
      if (cell.mine && !cell.flagged) {
        return { ...cell, revealed: true };
      }
      if (cell.flagged && !cell.mine) {
        return { ...cell, revealed: true, wrongFlag: true } as any;
      }
      return { ...cell };
    })
  );
}

export function checkWin(board: CellState[][]): boolean {
  for (const row of board) {
    for (const cell of row) {
      if (!cell.mine && !cell.revealed) return false;
    }
  }
  return true;
}

export function countFlags(board: CellState[][]): number {
  let count = 0;
  for (const row of board) {
    for (const cell of row) {
      if (cell.flagged) count++;
    }
  }
  return count;
}
