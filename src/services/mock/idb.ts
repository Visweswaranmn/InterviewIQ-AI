/**
 * A tiny promise-based IndexedDB wrapper for the mock backend. Resumes carry
 * binary file blobs that would blow past localStorage's ~5 MB quota, so they
 * live here instead. The API is intentionally minimal: get, getAll, put, delete.
 */
const DB_NAME = 'interviewiq-mock';
const DB_VERSION = 9;

export const STORES = {
  resumes: 'resumes',
  resumeFiles: 'resume-files',
  analyses: 'analyses',
  atsScores: 'ats-scores',
  bookmarks: 'bookmarks',
  interviews: 'interviews',
  feedback: 'feedback',
  learningPlans: 'learning-plans',
  notifications: 'notifications',
  notificationState: 'notification-state',
  settings: 'settings',
} as const;

export type StoreName = (typeof STORES)[keyof typeof STORES];

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORES.resumes)) {
        db.createObjectStore(STORES.resumes, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.resumeFiles)) {
        db.createObjectStore(STORES.resumeFiles, { keyPath: 'id' });
      }
      // Analyses and ATS scores are keyed by resume version id, so each version
      // has at most one of each.
      if (!db.objectStoreNames.contains(STORES.analyses)) {
        db.createObjectStore(STORES.analyses, { keyPath: 'versionId' });
      }
      if (!db.objectStoreNames.contains(STORES.atsScores)) {
        db.createObjectStore(STORES.atsScores, { keyPath: 'versionId' });
      }
      // Bookmarked questions, keyed by question id.
      if (!db.objectStoreNames.contains(STORES.bookmarks)) {
        db.createObjectStore(STORES.bookmarks, { keyPath: 'id' });
      }
      // Completed interview sessions, keyed by session id.
      if (!db.objectStoreNames.contains(STORES.interviews)) {
        db.createObjectStore(STORES.interviews, { keyPath: 'id' });
      }
      // Detailed feedback, keyed by the interview session id it evaluates.
      if (!db.objectStoreNames.contains(STORES.feedback)) {
        db.createObjectStore(STORES.feedback, { keyPath: 'sessionId' });
      }
      // One learning plan per user, keyed by user id.
      if (!db.objectStoreNames.contains(STORES.learningPlans)) {
        db.createObjectStore(STORES.learningPlans, { keyPath: 'userId' });
      }
      // In-app notifications, keyed by notification id.
      if (!db.objectStoreNames.contains(STORES.notifications)) {
        db.createObjectStore(STORES.notifications, { keyPath: 'id' });
      }
      // Per-user dedup state for the notification generator, keyed by user id.
      if (!db.objectStoreNames.contains(STORES.notificationState)) {
        db.createObjectStore(STORES.notificationState, { keyPath: 'userId' });
      }
      // Account settings (language, notification preferences), keyed by user id.
      if (!db.objectStoreNames.contains(STORES.settings)) {
        db.createObjectStore(STORES.settings, { keyPath: 'userId' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  return dbPromise;
}

function tx<T>(
  store: StoreName,
  mode: IDBTransactionMode,
  run: (objectStore: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const transaction = db.transaction(store, mode);
        const request = run(transaction.objectStore(store));
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      }),
  );
}

export function idbGet<T>(store: StoreName, key: string): Promise<T | undefined> {
  return tx<T | undefined>(store, 'readonly', (os) => os.get(key));
}

export function idbGetAll<T>(store: StoreName): Promise<T[]> {
  return tx<T[]>(store, 'readonly', (os) => os.getAll());
}

export function idbPut<T>(store: StoreName, value: T): Promise<IDBValidKey> {
  return tx<IDBValidKey>(store, 'readwrite', (os) => os.put(value));
}

export function idbDelete(store: StoreName, key: string): Promise<undefined> {
  return tx<undefined>(store, 'readwrite', (os) => os.delete(key));
}
