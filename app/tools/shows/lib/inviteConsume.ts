export type InviteConsumeResult =
  | { status: 'joined' }
  | { status: 'already-member' }
  | { status: 'retained'; reason: string };

export type InviteConsumeDeps = {
  updateMembership: () => Promise<void>;
  readListMembership: () => Promise<'member' | 'absent' | 'unreadable'>;
  deleteInvite: () => Promise<void>;
};

/**
 * Consume a Show Tracker invite only after membership is confirmed.
 * Transient membership failures keep the invite so the invitee can retry.
 */
export async function consumePendingInvite(deps: InviteConsumeDeps): Promise<InviteConsumeResult> {
  try {
    await deps.updateMembership();
    await deps.deleteInvite();
    return { status: 'joined' };
  } catch (error) {
    const membership = await deps.readListMembership();
    if (membership === 'member') {
      await deps.deleteInvite();
      return { status: 'already-member' };
    }
    const reason = error instanceof Error ? error.message : 'Could not join the invited list.';
    return { status: 'retained', reason };
  }
}

export function stableInviteMember(input: {
  uid: string;
  email: string;
  displayName: string;
  joinedAt: unknown;
}) {
  return {
    uid: input.uid,
    email: input.email,
    displayName: input.displayName,
    role: 'member' as const,
    joinedAt: input.joinedAt,
  };
}
