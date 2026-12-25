// Drafts stay on this device, in the browser's own database.
import type { Clip } from "../media/clip";

export type Draft = { id: string; savedAt: number; clip: Clip; caption: string; cover: Blob | null };

const NAME = "clip-studio";
const STORE = "drafts";
export const DRAFT_LIMIT = 10;

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function use<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction(STORE, mode);
      const request = work(transaction.objectStore(STORE));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = transaction.onabort = () => reject(transaction.error ?? request.error);
    });
  } finally {
    db.close();
  }
}

export async function listDrafts(): Promise<Draft[]> {
  const all = await use<Draft[]>("readonly", (store) => store.getAll());
  return all.sort((a, b) => b.savedAt - a.savedAt);
}

export async function saveDraft(draft: Draft): Promise<void> {
  const others = (await listDrafts()).filter((d) => d.id !== draft.id);
  if (others.length >= DRAFT_LIMIT) throw new Error(`You can keep ${DRAFT_LIMIT} drafts. Delete one first.`);
  try {
    await use("readwrite", (store) => store.put(draft));
  } catch (error) {
    if ((error as DOMException | null)?.name === "QuotaExceededError") throw new Error("Your phone has no space left for this draft.");
    throw error;
  }
  // Asks the browser not to clear drafts when space runs low.
  void navigator.storage?.persist?.().catch(() => {});
}

export const deleteDraft = (id: string) => use("readwrite", (store) => store.delete(id));
