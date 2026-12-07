// On-device storage of imported sheet music (IndexedDB, raw API, no libraries).
// Metadata lives in the `meta` store (keyed by id); bytes live in the `blobs` store (out-of-line key = id).

export interface SheetFile {
  id: string;
  profileId: string;
  name: string;
  type: string;
  size: number;
  addedAt: number;
}

export const MAX_SHEET_BYTES = 50 * 1024 * 1024;

const META = 'meta';
const BLOBS = 'blobs';

/** Returns an error message if the file may not be imported, otherwise null. */
export function validateSheet(type: string, size: number): string | null {
  if (!(type === 'application/pdf' || type.startsWith('image/'))) {
    return 'Only PDF or image files can be imported';
  }
  if (size <= 0) return 'File is empty';
  if (size > MAX_SHEET_BYTES) return 'File is larger than 50 MB';
  return null;
}

/** Some pickers (notably on Android) leave the type empty; guess it from the name. */
export function sheetType(file: { type: string; name: string }): string {
  if (file.type) return file.type;
  const ext = file.name.toLowerCase().split('.').pop() ?? '';
  if (ext === 'pdf') return 'application/pdf';
  if (['jpg', 'jpeg'].includes(ext)) return 'image/jpeg';
  if (['png', 'gif', 'webp', 'heic'].includes(ext)) return `image/${ext}`;
  return '';
}

function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export class FileStore {
  private dbPromise?: Promise<IDBDatabase>;

  /** `factory` defaults to the global indexedDB, resolved lazily so importing this module is safe anywhere. */
  constructor(private dbName = 'learn-piano-files', private factory?: IDBFactory) {}

  private db(): Promise<IDBDatabase> {
    if (!this.dbPromise) {
      const f = this.factory ?? (globalThis as { indexedDB?: IDBFactory }).indexedDB;
      if (!f) return Promise.reject(new Error('IndexedDB is not available'));
      this.dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
        const req = f.open(this.dbName, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(META)) db.createObjectStore(META, { keyPath: 'id' });
          if (!db.objectStoreNames.contains(BLOBS)) db.createObjectStore(BLOBS);
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      }).catch((err: unknown) => {
        this.dbPromise = undefined; // allow a retry after a failed open
        throw err;
      });
    }
    return this.dbPromise;
  }

  async add(profileId: string, file: Blob & { name: string }): Promise<SheetFile> {
    const type = sheetType(file);
    const error = validateSheet(type, file.size);
    if (error) throw new Error(error);

    const meta: SheetFile = {
      id: newId(),
      profileId,
      name: file.name,
      type,
      size: file.size,
      addedAt: Date.now(),
    };
    const db = await this.db();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([META, BLOBS], 'readwrite');
      tx.objectStore(META).put(meta);
      tx.objectStore(BLOBS).put(file, meta.id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error ?? new Error('Transaction aborted'));
    });
    return meta;
  }

  /** The profile's files, newest first. */
  async list(profileId: string): Promise<SheetFile[]> {
    const db = await this.db();
    const all = await new Promise<SheetFile[]>((resolve, reject) => {
      const req = db.transaction(META, 'readonly').objectStore(META).getAll();
      req.onsuccess = () => resolve(req.result as SheetFile[]);
      req.onerror = () => reject(req.error);
    });
    return all.filter((f) => f.profileId === profileId).sort((a, b) => b.addedAt - a.addedAt);
  }

  async getBlob(id: string): Promise<Blob | undefined> {
    const db = await this.db();
    return new Promise<Blob | undefined>((resolve, reject) => {
      const req = db.transaction(BLOBS, 'readonly').objectStore(BLOBS).get(id);
      req.onsuccess = () => resolve((req.result as Blob | undefined) ?? undefined);
      req.onerror = () => reject(req.error);
    });
  }

  async remove(id: string): Promise<void> {
    const db = await this.db();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([META, BLOBS], 'readwrite');
      tx.objectStore(META).delete(id);
      tx.objectStore(BLOBS).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error ?? new Error('Transaction aborted'));
    });
  }
}
