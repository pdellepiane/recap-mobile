import {
  CREATE_EVENT_GUEST_STEPS,
  isRecapEnabledForSelection,
  planFromMaxGuests,
  reconcileAddonKeys,
  type CreateEventAddonKey,
} from './createEventPlan';

export type { CreateEventAddonKey } from './createEventPlan';
export {
  CREATE_EVENT_FREE_GUEST_LIMIT,
  CREATE_EVENT_GUEST_MAX,
  CREATE_EVENT_GUEST_STEPS,
  CREATE_EVENT_RECAP_INCLUDED_GUESTS,
  isCreateEventPaid,
  isCreateEventRecapIncluded,
  snapCreateEventGuests,
} from './createEventPlan';

export type CreateEventPlace = {
  label: string;
  placeId: string | null;
  latitude: number | null;
  longitude: number | null;
  city: string | null;
  /** ISO 3166-1 alpha-2. */
  countryCode: string | null;
  /** Primary Google Place type, mapped for POST /api/events `type`. */
  type: string | null;
};

export type CreateEventSchedule = {
  startDateIso: string;
  /** Minutes from midnight. */
  startMinutes: number;
  endDateIso: string;
  endMinutes: number;
  /** False until the owner picks a clock time (create has no time step). */
  hasTime?: boolean;
};

export type CreateEventDraft = {
  name: string;
  /** Event type for POST /api/events (e.g. wedding, birthday, babyshower). */
  type: string;
  /** Local calendar day, `YYYY-MM-DD`. */
  dateIso: string | null;
  schedule: CreateEventSchedule | null;
  place: CreateEventPlace | null;
  coverUri: string | null;
  maxGuests: number;
  recapEnabled: boolean;
  /** Optional addons not already included in the selected plan. */
  addonKeys: CreateEventAddonKey[];
  createdEventId: string | null;
  invitationCode: string | null;
  shareUrl: string | null;
};

function emptyDraft(): CreateEventDraft {
  return {
    name: '',
    type: '',
    dateIso: null,
    schedule: null,
    place: null,
    coverUri: null,
    maxGuests: CREATE_EVENT_GUEST_STEPS[0],
    recapEnabled: false,
    addonKeys: [],
    createdEventId: null,
    invitationCode: null,
    shareUrl: null,
  };
}

let draft = emptyDraft();
let detailsSaved = false;

/** Schedule confirm from the create-event edit modal. */
export function markCreateEventDetailsSaved(): void {
  detailsSaved = true;
}

export function consumeCreateEventDetailsSaved(): boolean {
  const saved = detailsSaved;
  detailsSaved = false;
  return saved;
}

export function getCreateEventDraft(): CreateEventDraft {
  return draft;
}

export function updateCreateEventDraft(patch: Partial<CreateEventDraft>): void {
  const merged = { ...draft, ...patch };
  const plan = planFromMaxGuests(merged.maxGuests);
  const addonKeys = reconcileAddonKeys(plan, merged.addonKeys);
  draft = {
    ...merged,
    addonKeys,
    recapEnabled: isRecapEnabledForSelection(plan, addonKeys),
  };
}

export function resetCreateEventDraft(): void {
  draft = emptyDraft();
}
