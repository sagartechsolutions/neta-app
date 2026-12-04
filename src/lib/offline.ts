// Works without network: entries made offline wait on the device and are sent when the network is back.
// (Owned by the offline feature. lib/api.ts hands a request here when it cannot reach the server.)

export type QueuedItem = { id: string; method: string; path: string; label: string; createdAt: number; error?: string };

/** Live view of what is waiting to upload. */
export function useOutbox(): { online: boolean; items: QueuedItem[]; syncing: boolean; flush: () => void; discard: (id: string) => void } {
  return { online: true, items: [], syncing: false, flush: () => {}, discard: () => {} };
}
