import { SchoolDatabase } from '../types';

const DB_NAME = 'st_padre_pio_school_db';
const DB_VERSION = 1;
const STORE_NAME = 'app_state';
const RECORD_KEY = 'school_database_v1';

export function createEmptyDatabase(): SchoolDatabase {
  return {
    users: [],
    studentRegistrations: [],
    studentFees: [],
    staffRegistrations: [],
    staffPayments: [],
    expenses: [],
    investments: [],
    currency: 'UGX',
  };
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadSchoolDatabase(): Promise<SchoolDatabase> {
  // 1. Primary: Independent Desktop File Storage via Electron IPC
  try {
    if (window.stPadrePioDesktop?.loadDatabase) {
      const fileData = (await window.stPadrePioDesktop.loadDatabase()) as SchoolDatabase | null;
      if (fileData && Array.isArray(fileData.users)) {
        return {
          ...createEmptyDatabase(),
          ...fileData,
        };
      }
    }
  } catch {
    // Fallback to IndexedDB below
  }

  // 2. Mirror: Local IndexedDB inside Desktop App
  try {
    const db = await openDatabase();
    const data = await new Promise<SchoolDatabase | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(RECORD_KEY);
      req.onsuccess = () => resolve(req.result as SchoolDatabase | undefined);
      req.onerror = () => reject(req.error);
    });
    if (data && Array.isArray(data.users)) {
      return {
        ...createEmptyDatabase(),
        ...data,
      };
    }
  } catch {
    // Return empty clean database
  }

  const fresh = createEmptyDatabase();
  await saveSchoolDatabase(fresh);
  return fresh;
}

export async function saveSchoolDatabase(dbState: SchoolDatabase): Promise<void> {
  try {
    if (window.stPadrePioDesktop?.saveDatabase) {
      await window.stPadrePioDesktop.saveDatabase(dbState);
    }
  } catch {
    // Ignore IPC error
  }

  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(dbState, RECORD_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Ignore IndexedDB error
  }
}
