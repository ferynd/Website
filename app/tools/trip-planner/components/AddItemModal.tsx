'use client';

import { useEffect, useMemo, useState } from 'react';
import { Clock3, Plane, MapPin, Plus, NotebookPen, Upload } from 'lucide-react';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Select from '@/components/Select';
import type { AddItemMode, Idea, PlannerDay, PlannerEvent, PlannerEventDraft } from '../lib/types';
import { usePlan } from '../PlanContext';
import { compressFile, formatFileSize } from '../lib/image';
import {
  ambiguousChoiceForInstant,
  buildEventInstants,
  inspectLocalTime,
  isCompleteClockTime,
  overnightEndDate,
  utcIsoToZonedParts,
  ZonedTimeError,
} from '../lib/zonedTime';

/* ------------------------------------------------------------ */
/* CONFIGURATION: default form values and recurrence options     */
/* ------------------------------------------------------------ */
const DEFAULT_START_TIME = '09:00';
const DEFAULT_END_TIME = '10:00';
const SIZE_WARNING_BYTES = 1.5 * 1024 * 1024;
const RECURRENCE_OPTIONS = [
  { value: 'none', label: 'No recurrence' },
  { value: 'daily-count', label: 'Repeat daily for N days' },
  { value: 'daily-until-end', label: 'Repeat daily until trip ends' },
] as const;

interface AddItemModalProps {
  open: boolean;
  mode: AddItemMode;
  day?: PlannerDay;
  idea?: Idea;
  initialData?: PlannerEvent;
  incrementMinutes: number;
  timezone: string;
  onClose: () => void;
  onSubmit: (payload: PlannerEventDraft, options?: { applyToSeries?: boolean }) => void | Promise<void>;
  onDelete?: (applyToSeries: boolean) => void | Promise<void>;
}

const travelModes = [
  'flight',
  'taxi',
  'rideshare',
  'bus',
  'train',
  'car',
  'boat',
  'subway',
  'tram',
  'bike',
  'walk',
  'other',
] as const;

type RecurrenceMode = (typeof RECURRENCE_OPTIONS)[number]['value'];

type UploadSummaryStatus = 'pending' | 'uploaded' | 'error';

interface UploadSummary {
  id: string;
  name: string;
  contentType: string;
  size: number;
  warning: boolean;
  status: UploadSummaryStatus;
  url?: string;
}

export default function AddItemModal({
  open,
  mode,
  day,
  idea,
  initialData,
  incrementMinutes,
  timezone,
  onClose,
  onSubmit,
  onDelete,
}: AddItemModalProps) {
  const [activeTab, setActiveTab] = useState<AddItemMode>('block');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState(DEFAULT_START_TIME);
  const [endTime, setEndTime] = useState(DEFAULT_END_TIME);
  const [recurrence, setRecurrence] = useState<RecurrenceMode>('none');
  const [recurrenceCount, setRecurrenceCount] = useState('3');
  const [applySeries, setApplySeries] = useState(false);

  // Travel specific
  const [travelMode, setTravelMode] = useState<(typeof travelModes)[number]>('flight');
  const [companyName, setCompanyName] = useState('');
  const [confirmationCode, setConfirmationCode] = useState('');
  const [companyPhone, setCompanyPhone] = useState('');

  // Activity specific
  const [address, setAddress] = useState('');
  const [tags, setTags] = useState('');
  const [activityCompanyName, setActivityCompanyName] = useState('');
  const [contact, setContact] = useState('');
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);
  const [uploadSummaries, setUploadSummaries] = useState<UploadSummary[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [formError, setFormError] = useState('');
  const [ambiguousChoice, setAmbiguousChoice] = useState<'earlier' | 'later'>('earlier');

  const { uploadImage } = usePlan();

  useEffect(() => {
    if (!open) return;
    const getTimePortion = (value: string | undefined, fallback: string) => {
      if (!value) return fallback;
      try {
        return utcIsoToZonedParts(value, timezone).time;
      } catch {
        return value.split('T')[1]?.slice(0, 5) ?? fallback;
      }
    };
    const ideaPrefill = idea ?? null;
    const sourceEvent = initialData ?? undefined;
    const selectedTab = sourceEvent ? sourceEvent.type : mode === 'idea' ? 'activity' : mode;
    setActiveTab(selectedTab);
    setTitle(sourceEvent?.title ?? (ideaPrefill ? ideaPrefill.title : ''));
    setDescription(sourceEvent?.notes ?? (ideaPrefill ? ideaPrefill.description ?? '' : ''));
    setTravelMode(sourceEvent?.type === 'travel' ? sourceEvent.travelMode ?? 'flight' : 'flight');
    setCompanyName(sourceEvent?.type === 'travel' ? sourceEvent.companyName ?? '' : '');
    setConfirmationCode(sourceEvent?.type === 'travel' ? sourceEvent.confirmationCode ?? '' : '');
    setCompanyPhone(sourceEvent?.type === 'travel' ? sourceEvent.companyPhone ?? '' : '');
    if (sourceEvent?.type === 'activity') {
      setAddress(sourceEvent.address ?? '');
      setTags(sourceEvent.tags?.join(', ') ?? '');
      setActivityCompanyName(sourceEvent.companyName ?? '');
      setContact(sourceEvent.contact ?? '');
    } else if (ideaPrefill) {
      setAddress(ideaPrefill.address ?? '');
      setTags(ideaPrefill.tags?.join(', ') ?? '');
      setActivityCompanyName('');
      setContact('');
    } else {
      setAddress('');
      setTags('');
      setActivityCompanyName('');
      setContact('');
    }
    setStartTime(getTimePortion(sourceEvent?.start, DEFAULT_START_TIME));
    setEndTime(getTimePortion(sourceEvent?.end, DEFAULT_END_TIME));
    setRecurrence('none');
    setRecurrenceCount('3');
    setApplySeries(false);
    setUploadedUrls(sourceEvent?.images ?? []);
    setUploadSummaries([]);
    setUploadError('');
    setFormError('');
    if (sourceEvent?.start && sourceEvent.end) {
      const startParts = utcIsoToZonedParts(sourceEvent.start, timezone);
      const endParts = utcIsoToZonedParts(sourceEvent.end, timezone);
      const startChoice = ambiguousChoiceForInstant(
        startParts.date,
        startParts.time,
        timezone,
        sourceEvent.start,
      );
      const endChoice = ambiguousChoiceForInstant(
        endParts.date,
        endParts.time,
        timezone,
        sourceEvent.end,
      );
      setAmbiguousChoice(startChoice === 'later' || endChoice === 'later' ? 'later' : 'earlier');
    } else {
      setAmbiguousChoice('earlier');
    }
    setUploading(false);
  }, [idea, initialData, mode, open, timezone]);

  const tabs: { id: AddItemMode; label: string; icon: React.ElementType }[] = useMemo(
    () => [
      { id: 'block', label: 'Block Time', icon: Clock3 },
      { id: 'travel', label: 'Travel', icon: Plane },
      { id: 'idea', label: 'Activity from List', icon: MapPin },
      { id: 'activity', label: 'New Activity', icon: NotebookPen },
    ],
    []
  );

  useEffect(() => {
    if (mode !== 'idea' && !initialData) {
      setActiveTab(mode);
    }
  }, [initialData, mode]);

  if (!open) return null;

  const completeTimes = isCompleteClockTime(startTime) && isCompleteClockTime(endTime);
  let overnightHint = false;
  let ambiguousHint = false;
  if (day && completeTimes) {
    try {
      const endDate = overnightEndDate(day.date, startTime, endTime);
      overnightHint = endDate !== day.date;
      ambiguousHint = inspectLocalTime(day.date, startTime, timezone).status === 'ambiguous'
        || inspectLocalTime(endDate, endTime, timezone).status === 'ambiguous';
    } catch {
      overnightHint = false;
      ambiguousHint = false;
    }
  }

  const isEditMode = Boolean(initialData);
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!day) return;
    setFormError('');
    let startISO: string;
    let endISO: string;
    try {
      const startStatus = inspectLocalTime(day.date, startTime, timezone);
      const endDate = overnightEndDate(day.date, startTime, endTime);
      const endStatus = inspectLocalTime(endDate, endTime, timezone);
      if (startStatus.status === 'nonexistent' || endStatus.status === 'nonexistent') {
        throw new ZonedTimeError(
          'nonexistent',
          `That clock time does not exist in ${timezone.replace('_', ' ')} because of a daylight-saving jump.`,
        );
      }
      const originalStartTime = initialData ? utcIsoToZonedParts(initialData.start, timezone).time : null;
      const originalEndTime = initialData ? utcIsoToZonedParts(initialData.end, timezone).time : null;
      const restoredChoice = initialData
        ? (
          ambiguousChoiceForInstant(
            utcIsoToZonedParts(initialData.start, timezone).date,
            originalStartTime ?? startTime,
            timezone,
            initialData.start,
          ) === 'later'
          || ambiguousChoiceForInstant(
            utcIsoToZonedParts(initialData.end, timezone).date,
            originalEndTime ?? endTime,
            timezone,
            initialData.end,
          ) === 'later'
            ? 'later'
            : 'earlier'
        )
        : 'earlier';
      if (
        initialData
        && startTime === originalStartTime
        && endTime === originalEndTime
        && ambiguousChoice === restoredChoice
      ) {
        startISO = initialData.start;
        endISO = initialData.end;
      } else {
        const instants = buildEventInstants(day.date, startTime, endTime, timezone, {
          ambiguous: ambiguousChoice,
        });
        startISO = instants.start;
        endISO = instants.end;
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Those times could not be saved.');
      return;
    }
    const payload: PlannerEventDraft = {
      id: initialData?.id,
      type: activeTab === 'idea' ? 'activity' : activeTab,
      dayId: day.id,
      title,
      notes: description,
      start: startISO,
      end: endISO,
      timezone,
      recurrence:
        recurrence === 'none'
          ? { mode: 'none' }
          : recurrence === 'daily-count'
          ? { mode: 'daily-count', count: Number(recurrenceCount) || 1 }
          : { mode: 'daily-until-end' },
      metadata:
        activeTab === 'travel'
          ? {
              travelMode,
              companyName,
              confirmationCode,
              companyPhone,
            }
          : activeTab === 'activity'
          ? {
              address,
              tags: tags
                .split(',')
                .map((tag) => tag.trim())
                .filter(Boolean),
              companyName: activityCompanyName,
              contact,
            }
          : {},
      images: uploadedUrls,
      ideaId: idea?.id,
    };
    try {
      await onSubmit(payload, { applyToSeries: applySeries && Boolean(initialData?.groupId) });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Those times could not be saved.');
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files?.length) return;
    setUploadError('');
    setUploading(true);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        const prepared = await compressFile(file);
        const summaryId = `${prepared.normalizedName}-${prepared.hash}`;
        setUploadSummaries((current) => {
          const existing = current.filter((entry) => entry.id !== summaryId);
          return [
            ...existing,
            {
              id: summaryId,
              name: `${prepared.normalizedName}.${prepared.extension}`,
              contentType: prepared.contentType,
              size: prepared.size,
              warning: prepared.size > SIZE_WARNING_BYTES,
              status: 'pending',
            },
          ];
        });
        try {
          const url = await uploadImage(prepared);
          urls.push(url);
          setUploadSummaries((current) =>
            current.map((entry) =>
              entry.id === summaryId
                ? {
                    ...entry,
                    status: 'uploaded',
                    url,
                  }
                : entry,
            ),
          );
        } catch (uploadFailure) {
          setUploadSummaries((current) =>
            current.map((entry) =>
              entry.id === summaryId
                ? {
                    ...entry,
                    status: 'error',
                  }
                : entry,
            ),
          );
          throw uploadFailure;
        }
      }
      setUploadedUrls((prev) => {
        const merged = [...prev, ...urls];
        return Array.from(new Set(merged));
      });
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Upload failed.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-8">
      <div className="max-h-[calc(100dvh-2rem)] w-full max-w-3xl overflow-y-auto rounded-xl3 border border-border bg-surface-1 shadow-2xl">
        <header className="flex items-center justify-between border-b border-border/60 px-6 py-4">
          <div>
            <h2 className="text-xl font-semibold">{initialData ? 'Edit itinerary item' : 'Add itinerary item'}</h2>
            <p className="text-sm text-text-3">{day ? `Target day: ${day.date}` : 'Select a day to continue.'}</p>
          </div>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        </header>
        <div className="border-b border-border/60 px-6 py-3">
          <div className="flex flex-wrap gap-2">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className={`rounded-lg px-3 py-2 text-sm transition-colors focus-ring ${
                  activeTab === id
                    ? 'bg-accent text-bg shadow-glow'
                    : 'bg-surface-2 text-text-2 hover:bg-surface-3'
                }`}
                onClick={() => setActiveTab(id)}
              >
                <span className="mr-2 inline-flex h-5 w-5 items-center justify-center">
                  <Icon size={16} />
                </span>
                {label}
              </button>
            ))}
          </div>
        </div>
        <form onSubmit={handleSubmit} className="grid gap-6 px-6 py-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Title"
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Sunrise hike"
            />
            <Select
              label="Recurrence"
              value={recurrence}
              onChange={(event) => setRecurrence(event.target.value as RecurrenceMode)}
              disabled={isEditMode}
            >
              {RECURRENCE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            {isEditMode && (
              <p className="text-xs text-text-3 sm:col-span-2">
                Recurrence can’t be changed when editing an existing event.
              </p>
            )}
            {recurrence === 'daily-count' && (
              <Input
                label="Number of days"
                type="number"
                min={1}
                value={recurrenceCount}
                onChange={(event) => setRecurrenceCount(event.target.value)}
              />
            )}
            {initialData?.groupId && (
              <label className="flex items-center gap-2 rounded-lg border border-border/60 bg-surface-2/70 px-3 py-2 text-sm text-text">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-border bg-surface-1 text-accent focus-ring"
                  checked={applySeries}
                  onChange={(event) => setApplySeries(event.target.checked)}
                />
                <span>Apply to all events in this series?</span>
              </label>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Start time"
              type="time"
              step={incrementMinutes * 60}
              value={startTime}
              onChange={(event) => setStartTime(event.target.value)}
              required
            />
            <Input
              label="End time"
              type="time"
              step={incrementMinutes * 60}
              value={endTime}
              onChange={(event) => setEndTime(event.target.value)}
              required
            />
            {applySeries && (
              <p className="text-xs text-text-3 sm:col-span-2">
                Series time edits keep each occurrence on its own day and apply this planner-local clock time.
              </p>
            )}
            {overnightHint && (
              <p className="text-xs text-text-3 sm:col-span-2">
                This item ends after midnight on the next planner day.
              </p>
            )}
            {ambiguousHint && (
              <fieldset className="sm:col-span-2 rounded-lg border border-border/60 bg-surface-2/70 px-3 py-2 text-sm text-text">
                <legend className="px-1 text-text-2">This clock time happens twice because of daylight saving.</legend>
                <label className="mr-4 inline-flex items-center gap-2">
                  <input
                    type="radio"
                    name="ambiguous-time"
                    checked={ambiguousChoice === 'earlier'}
                    onChange={() => setAmbiguousChoice('earlier')}
                  />
                  Use the earlier occurrence
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="radio"
                    name="ambiguous-time"
                    checked={ambiguousChoice === 'later'}
                    onChange={() => setAmbiguousChoice('later')}
                  />
                  Use the later occurrence
                </label>
              </fieldset>
            )}
            {formError && (
              <p className="sm:col-span-2 rounded-lg border border-error/40 bg-error/10 px-4 py-2 text-sm text-error">
                {formError}
              </p>
            )}
          </div>

          <div className="grid gap-4">
            <label className="flex flex-col text-sm font-medium text-text-2">
              Description
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className="mt-2 min-h-[120px] rounded-lg border border-border bg-surface-2 px-4 py-3 text-text shadow-sm focus-ring"
                placeholder="Notes, packing reminders, or vendor details"
              />
            </label>
          </div>

          {activeTab === 'travel' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Travel mode"
                value={travelMode}
                onChange={(event) => setTravelMode(event.target.value as (typeof travelModes)[number])}
              >
                {travelModes.map((modeValue) => (
                  <option key={modeValue} value={modeValue}>
                    {modeValue.charAt(0).toUpperCase() + modeValue.slice(1)}
                  </option>
                ))}
              </Select>
              <Input
                label="Company name"
                value={companyName}
                onChange={(event) => setCompanyName(event.target.value)}
                placeholder="Airline, rideshare, etc."
              />
              <Input
                label="Confirmation code"
                value={confirmationCode}
                onChange={(event) => setConfirmationCode(event.target.value)}
                placeholder="ABC123"
              />
              <Input
                label="Company phone"
                value={companyPhone}
                onChange={(event) => setCompanyPhone(event.target.value)}
                placeholder="+1 (555) 555-5555"
              />
              <label className="flex flex-col text-sm font-medium text-text-2 sm:col-span-2">
                Upload confirmations
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="mt-2 rounded-lg border border-border bg-surface-2 px-4 py-3 text-text focus-ring"
                />
              </label>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Address"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="123 Main St"
              />
              <Input
                label="Tags"
                value={tags}
                onChange={(event) => setTags(event.target.value)}
                placeholder="food, outdoors"
              />
              <Input
                label="Company name"
                value={activityCompanyName}
                onChange={(event) => setActivityCompanyName(event.target.value)}
                placeholder="Venue or host"
              />
              <Input
                label="Point of contact"
                value={contact}
                onChange={(event) => setContact(event.target.value)}
                placeholder="Host name or phone"
              />
              <label className="flex flex-col text-sm font-medium text-text-2">
                Reference images
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="mt-2 rounded-lg border border-border bg-surface-2 px-4 py-3 text-text focus-ring"
                />
              </label>
            </div>
          )}

          {uploadSummaries.length > 0 && (
            <div className="rounded-xl border border-border/60 bg-surface-2/70 p-4 text-sm text-text-2">
              <p className="flex items-center gap-2 text-text">
                <Upload size={16} /> Prepared uploads
              </p>
              <ul className="mt-2 space-y-2 text-xs text-text-3">
                {uploadSummaries.map((summary) => (
                  <li
                    key={summary.id}
                    className="flex flex-col gap-1 rounded-lg border border-border/50 bg-surface-1/70 px-3 py-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-medium text-text">
                        {summary.name}{' '}
                        <span className="font-normal text-text-3">({summary.contentType})</span>
                      </span>
                      <span className="flex items-center gap-3">
                        <span className={summary.warning ? 'font-semibold text-warning' : ''}>
                          {formatFileSize(summary.size)}
                        </span>
                        <span
                          className={
                            summary.status === 'uploaded'
                              ? 'text-success'
                              : summary.status === 'error'
                              ? 'text-error'
                              : 'text-text-3'
                          }
                        >
                          {summary.status === 'uploaded'
                            ? 'Uploaded'
                            : summary.status === 'error'
                            ? 'Failed'
                            : 'Uploading…'}
                        </span>
                      </span>
                    </div>
                    {summary.warning && (
                      <span className="text-warning">
                        Large upload (&gt; {formatFileSize(SIZE_WARNING_BYTES)})
                      </span>
                    )}
                    {summary.url && (
                      <a
                        href={summary.url}
                        target="_blank"
                        rel="noreferrer"
                        className="break-all text-accent hover:underline"
                      >
                        {summary.url}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {uploadError && (
            <p className="rounded-lg border border-error/40 bg-error/10 px-4 py-2 text-sm text-error">
              {uploadError}
            </p>
          )}

          {uploading && (
            <p className="text-sm text-text-3">Uploading… please keep this tab open.</p>
          )}

          {mode === 'idea' && idea && (
            <div className="rounded-xl border border-accent/40 bg-accent/10 p-4 text-sm text-accent">
              Using idea: <strong>{idea.title}</strong>
              {idea.tags?.length ? ` · Tags: ${idea.tags.join(', ')}` : null}
            </div>
          )}

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
              {initialData && (
                <Button
                  type="button"
                  variant="danger"
                  className="w-full sm:w-auto"
                  onClick={() => onDelete?.(applySeries && Boolean(initialData?.groupId))}
                  disabled={!onDelete}
                >
                  Delete
                </Button>
              )}
              <p className="text-sm text-text-3">All times are saved in {timezone.replace('_', ' ')}.</p>
            </div>
            <div className="flex gap-3">
              <Button type="button" variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" className="inline-flex items-center gap-2" disabled={uploading}>
                <Plus size={16} /> {initialData ? 'Save Changes' : 'Save item'}
              </Button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  );
}
