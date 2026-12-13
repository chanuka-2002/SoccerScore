import AsyncStorage from '@react-native-async-storage/async-storage';

import { sanitizeFavouriteEntity, type FavouriteEntity } from '../types';

const VERSION = 1;
const writeQueues = new Map<string, Promise<void>>();
const latestWrite = new Map<string, number>();
const writeSequence = new Map<string, number>();

export function favouritesStorageKey(userId: string): string {
  return `soccerscore:favourites:v${VERSION}:user:${encodeURIComponent(userId)}`;
}

export async function readFavourites(userId: string): Promise<FavouriteEntity[]> {
  const raw = await AsyncStorage.getItem(favouritesStorageKey(userId));
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!parsed || typeof parsed !== 'object') return [];
  const envelope = parsed as { version?: unknown; items?: unknown };
  if (envelope.version !== VERSION || !Array.isArray(envelope.items)) return [];
  const unique = new Map<string, FavouriteEntity>();
  for (const item of envelope.items) {
    const safeItem = sanitizeFavouriteEntity(item);
    if (safeItem && !unique.has(safeItem.id)) unique.set(safeItem.id, safeItem);
  }
  return [...unique.values()];
}

/** Writes are serialized per account; older queued snapshots are skipped. */
export function writeFavourites(userId: string, items: readonly FavouriteEntity[]): Promise<void> {
  const key = favouritesStorageKey(userId);
  const sequence = (writeSequence.get(userId) ?? 0) + 1;
  writeSequence.set(userId, sequence);
  latestWrite.set(userId, sequence);
  const snapshot = JSON.stringify({ version: VERSION, items });
  const previous = writeQueues.get(userId) ?? Promise.resolve();
  const next = previous.then(async () => {
    if (latestWrite.get(userId) !== sequence) return;
    await AsyncStorage.setItem(key, snapshot);
  });
  writeQueues.set(
    userId,
    next.catch(() => undefined),
  );
  return next;
}
