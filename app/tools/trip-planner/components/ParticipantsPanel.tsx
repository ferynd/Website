'use client';

import { useState } from 'react';
import { Users } from 'lucide-react';
import Button from '@/components/Button';
import Input from '@/components/Input';
import type { Planner, PlannerParticipant } from '../lib/types';

interface ParticipantsPanelProps {
  planner: Planner;
  canManage: boolean;
  onAdd: (name: string, uid?: string) => Promise<void>;
  onRename: (uid: string, name: string) => Promise<void>;
  onRemove: (uid: string) => Promise<void>;
}

export default function ParticipantsPanel({
  planner,
  canManage,
  onAdd,
  onRename,
  onRemove,
}: ParticipantsPanelProps) {
  const [name, setName] = useState('');
  const [uid, setUid] = useState('');
  const [error, setError] = useState('');
  const participants: PlannerParticipant[] = planner.participants?.length
    ? planner.participants
    : (planner.participantUids ?? []).map((participantUid) => ({
        uid: participantUid,
        displayName: participantUid === planner.ownerUid ? 'Owner' : participantUid,
        role: participantUid === planner.ownerUid ? 'owner' : 'editor',
      }));

  const handleAdd = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      await onAdd(name, uid.trim() || undefined);
      setName('');
      setUid('');
    } catch (addError) {
      setError(addError instanceof Error ? addError.message : 'Could not add that participant.');
    }
  };

  return (
    <section className="rounded-xl3 border border-border bg-surface-1/80 shadow-md">
      <header className="flex items-center gap-3 border-b border-border/60 px-5 py-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/20 text-accent">
          <Users size={20} />
        </span>
        <div>
          <h2 className="text-lg font-semibold">Participants</h2>
          <p className="text-sm text-text-3">Owner and admin changes re-read the latest membership list.</p>
        </div>
      </header>
      <ul className="space-y-3 px-5 py-4">
        {participants.map((participant) => (
          <li
            key={participant.uid}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/60 bg-surface-2/70 px-3 py-2"
          >
            <div>
              <p className="font-medium text-text">{participant.displayName}</p>
              <p className="text-xs text-text-3">{participant.uid}</p>
            </div>
            {canManage && participant.uid !== planner.ownerUid && (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    const next = window.prompt('Rename participant', participant.displayName);
                    if (next?.trim()) void onRename(participant.uid, next.trim());
                  }}
                >
                  Rename
                </Button>
                <Button size="sm" variant="danger" onClick={() => void onRemove(participant.uid)}>
                  Remove {participant.displayName}
                </Button>
              </div>
            )}
          </li>
        ))}
      </ul>
      {canManage && (
        <form onSubmit={handleAdd} className="space-y-3 border-t border-border/60 px-5 py-4">
          <Input
            label="Participant name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
          <Input
            label="Participant UID (optional)"
            value={uid}
            onChange={(event) => setUid(event.target.value)}
          />
          {error && <p className="text-sm text-error">{error}</p>}
          <Button type="submit" variant="primary">
            Add participant
          </Button>
        </form>
      )}
    </section>
  );
}
