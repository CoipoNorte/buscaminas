const DB_NAME = 'MinesweeperXP';
const DB_VERSION = 1;
const STORE_RECORDS = 'records';
const STORE_SETTINGS = 'settings';

export interface GameRecord {
  id?: number;
  difficulty: 'beginner' | 'intermediate' | 'expert';
  time: number;
  date: string;
  won: boolean;
}

export interface GameSettings {
  id: string;
  inputMode: 'touch' | 'dragdrop' | 'select';
  soundEnabled: boolean;
  customRows?: number;
  customCols?: number;
  customMines?: number;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_RECORDS)) {
        const store = db.createObjectStore(STORE_RECORDS, { keyPath: 'id', autoIncrement: true });
        store.createIndex('difficulty', 'difficulty', { unique: false });
        store.createIndex('time', 'time', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
        db.createObjectStore(STORE_SETTINGS, { keyPath: 'id' });
      }
    };
  });
}

export async function saveRecord(record: GameRecord): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_RECORDS, 'readwrite');
    tx.objectStore(STORE_RECORDS).add(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getRecords(difficulty?: string): Promise<GameRecord[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_RECORDS, 'readonly');
    const store = tx.objectStore(STORE_RECORDS);
    const request = difficulty
      ? store.index('difficulty').getAll(difficulty)
      : store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function getBestTimes(): Promise<Record<string, GameRecord | null>> {
  const difficulties = ['beginner', 'intermediate', 'expert'] as const;
  const result: Record<string, GameRecord | null> = {};
  for (const diff of difficulties) {
    const records = await getRecords(diff);
    const wins = records.filter(r => r.won);
    if (wins.length > 0) {
      wins.sort((a, b) => a.time - b.time);
      result[diff] = wins[0];
    } else {
      result[diff] = null;
    }
  }
  return result;
}

export async function clearRecords(): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_RECORDS, 'readwrite');
    tx.objectStore(STORE_RECORDS).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function saveSettings(settings: GameSettings): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_SETTINGS, 'readwrite');
    tx.objectStore(STORE_SETTINGS).put(settings);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getSettings(): Promise<GameSettings> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_SETTINGS, 'readonly');
    const request = tx.objectStore(STORE_SETTINGS).get('main');
    request.onsuccess = () => {
      resolve(request.result || {
        id: 'main',
        inputMode: 'touch',
        soundEnabled: true,
      });
    };
    request.onerror = () => reject(request.error);
  });
}
