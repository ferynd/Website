export const LIST_DELETE_BATCH_SIZE = 400;

export function chunkIds<T>(items: T[], size = LIST_DELETE_BATCH_SIZE): T[][] {
  if (size <= 0) throw new Error('Batch size must be positive.');
  const chunks: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}

export class PartialListDeleteError extends Error {
  readonly deletedShows: number;
  readonly remainingShows: number;

  constructor(deletedShows: number, remainingShows: number, cause: unknown) {
    const detail = cause instanceof Error ? cause.message : 'Unknown error';
    super(
      `Deleted ${deletedShows} show(s), then list cleanup failed with ${remainingShows} remaining. Retry is safe. ${detail}`,
    );
    this.name = 'PartialListDeleteError';
    this.deletedShows = deletedShows;
    this.remainingShows = remainingShows;
  }
}
