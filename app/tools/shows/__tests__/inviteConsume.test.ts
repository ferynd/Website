import { describe, expect, it, vi } from 'vitest';
import { consumePendingInvite } from '../lib/inviteConsume';
import { chunkIds, PartialListDeleteError } from '../lib/listDelete';

describe('consumePendingInvite', () => {
  it('deletes the invite only after membership succeeds', async () => {
    const deleteInvite = vi.fn(async () => undefined);
    const result = await consumePendingInvite({
      updateMembership: async () => undefined,
      readListMembership: async () => 'absent',
      deleteInvite,
    });
    expect(result).toEqual({ status: 'joined' });
    expect(deleteInvite).toHaveBeenCalledTimes(1);
  });

  it('keeps the invite when membership fails and the user is still not a member', async () => {
    const deleteInvite = vi.fn(async () => undefined);
    const result = await consumePendingInvite({
      updateMembership: async () => {
        throw new Error('unavailable');
      },
      readListMembership: async () => 'unreadable',
      deleteInvite,
    });
    expect(result.status).toBe('retained');
    expect(deleteInvite).not.toHaveBeenCalled();
  });

  it('deletes the invite when a failed write still left the user as a member', async () => {
    const deleteInvite = vi.fn(async () => undefined);
    const result = await consumePendingInvite({
      updateMembership: async () => {
        throw new Error('already a member');
      },
      readListMembership: async () => 'member',
      deleteInvite,
    });
    expect(result).toEqual({ status: 'already-member' });
    expect(deleteInvite).toHaveBeenCalledTimes(1);
  });
});

describe('list delete batching', () => {
  it('chunks show ids so retries can resume after a partial failure', () => {
    expect(chunkIds(['a', 'b', 'c'], 2)).toEqual([['a', 'b'], ['c']]);
    const error = new PartialListDeleteError(2, 1, new Error('network'));
    expect(error.message).toMatch(/Retry is safe/);
    expect(error.deletedShows).toBe(2);
  });
});
