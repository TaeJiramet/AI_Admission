'use client';

const DATABASE_NAME = 'tcas-ai-recordings';
const STORE_NAME = 'interview-recordings';

interface StoredRecording {
  id: string;
  blob: Blob;
  createdAt: number;
}

const openDatabase = (): Promise<IDBDatabase> => new Promise((resolve, reject) => {
  const request = indexedDB.open(DATABASE_NAME, 1);

  request.onupgradeneeded = () => {
    if (!request.result.objectStoreNames.contains(STORE_NAME)) {
      request.result.createObjectStore(STORE_NAME, { keyPath: 'id' });
    }
  };
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

export const saveInterviewRecording = async (id: string, blob: Blob) => {
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).put({ id, blob, createdAt: Date.now() } satisfies StoredRecording);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
  database.close();
};

export const getInterviewRecording = async (id: string): Promise<Blob | null> => {
  const database = await openDatabase();
  const recording = await new Promise<StoredRecording | undefined>((resolve, reject) => {
    const request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(id);
    request.onsuccess = () => resolve(request.result as StoredRecording | undefined);
    request.onerror = () => reject(request.error);
  });
  database.close();
  return recording?.blob ?? null;
};
