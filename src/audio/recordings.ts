/** Eigene Laute der Eltern, ein Eintrag pro Buchstabe. Liegen nur in der Datenbank dieses Browsers. */
export interface Recording {
  readonly letter: string;
  readonly mimeType: string;
  readonly data: ArrayBuffer;
}

const DB_NAME = 'zauberlaut';
const STORE = 'laute';

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Datenbankfehler'));
  });
}

export class RecordingStore {
  private db: Promise<IDBDatabase> | null = null;

  private open(): Promise<IDBDatabase> {
    this.db ??= new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'letter' });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error('Datenbank nicht verfügbar'));
    }).catch((error: unknown) => {
      this.db = null;
      throw error;
    });
    return this.db;
  }

  async all(): Promise<Recording[]> {
    const db = await this.open();
    return request(db.transaction(STORE).objectStore(STORE).getAll() as IDBRequest<Recording[]>);
  }

  async put(recording: Recording): Promise<void> {
    const db = await this.open();
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(recording);
    await finished(tx);
  }

  async delete(letter: string): Promise<void> {
    const db = await this.open();
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(letter);
    await finished(tx);
  }
}

/** Erst wenn die Transaktion abgeschlossen ist, liegt die Aufnahme wirklich auf dem Gerät. */
function finished(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Speichern fehlgeschlagen'));
    tx.onabort = () => reject(tx.error ?? new Error('Speichern abgebrochen'));
  });
}
