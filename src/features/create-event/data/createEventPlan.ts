/**
 * Create-event plan catalog. No Recap API exposes this list yet — values match
 * the commercial backend reference. Paid `productId`s map to RevenueCat /
 * store SKUs already registered (`recap_event_50` … `recap_event_400`), not
 * the unused `recap_plan_*` names from that reference.
 */
export const CREATE_EVENT_FREE_GUEST_LIMIT = 20;
export const CREATE_EVENT_GUEST_MAX = 400;
/** First guest count that selects Plus (Recap + face search included). */
export const CREATE_EVENT_RECAP_INCLUDED_GUESTS = 101;
/** Slider stops: free (5–20) + RevenueCat `recap_event_50` … `recap_event_400`. */
export const CREATE_EVENT_GUEST_STEPS = [5, 20, 50, 100, 200, 400] as const;

export type CreateEventPlanKey = 'free' | 'basic' | 'standard' | 'plus' | 'premium';

export type CreateEventPlanInclude = 'recap' | 'facial_recognition';

export type CreateEventAddonKey =
  | 'storage_renewal'
  | 'unlimited_storage'
  | 'recap'
  | 'facial_recognition';

export type CreateEventPlan = {
  key: CreateEventPlanKey;
  maxGuests: number;
  maxPhotos: number | null;
  storageMonths: number | null;
  includes: readonly CreateEventPlanInclude[];
  /** Store / RevenueCat product id. Null on the free plan. */
  productId: string | null;
};

export const CREATE_EVENT_ADDON_PRODUCT_IDS: Record<CreateEventAddonKey, string> = {
  storage_renewal: 'recap_addon_storage_renewal',
  unlimited_storage: 'recap_addon_unlimited_storage',
  recap: 'recap_addon_recap',
  facial_recognition: 'recap_addon_facial_recognition',
};

export const CREATE_EVENT_ADDON_KEYS: readonly CreateEventAddonKey[] = [
  'storage_renewal',
  'unlimited_storage',
  'recap',
  'facial_recognition',
];

const PLANS: readonly CreateEventPlan[] = [
  {
    key: 'free',
    maxGuests: CREATE_EVENT_FREE_GUEST_LIMIT,
    maxPhotos: null,
    storageMonths: null,
    includes: [],
    productId: null,
  },
  {
    key: 'basic',
    maxGuests: 50,
    maxPhotos: 2500,
    storageMonths: 3,
    includes: [],
    productId: 'recap_event_50',
  },
  {
    key: 'standard',
    maxGuests: 100,
    maxPhotos: 5000,
    storageMonths: 3,
    includes: [],
    productId: 'recap_event_100',
  },
  {
    key: 'plus',
    maxGuests: 200,
    maxPhotos: 10000,
    storageMonths: 3,
    includes: ['recap', 'facial_recognition'],
    productId: 'recap_event_200',
  },
  {
    key: 'premium',
    maxGuests: 400,
    maxPhotos: 20000,
    storageMonths: 3,
    includes: ['recap', 'facial_recognition'],
    productId: 'recap_event_400',
  },
];

export type CreateEventPlanFeature = {
  key: 'max_guests' | 'max_photos' | 'storage_months' | CreateEventPlanInclude;
  count?: number;
};

export function clampCreateEventGuests(maxGuests: number): number {
  if (!Number.isFinite(maxGuests)) {
    return CREATE_EVENT_GUEST_STEPS[0];
  }
  return Math.min(
    CREATE_EVENT_GUEST_MAX,
    Math.max(CREATE_EVENT_GUEST_STEPS[0], Math.round(maxGuests)),
  );
}

/** Snap to the nearest plan / RevenueCat guest total. */
export function snapCreateEventGuests(maxGuests: number): number {
  const guests = clampCreateEventGuests(maxGuests);
  let nearest: (typeof CREATE_EVENT_GUEST_STEPS)[number] = CREATE_EVENT_GUEST_STEPS[0];
  let best = Math.abs(guests - nearest);
  for (const step of CREATE_EVENT_GUEST_STEPS) {
    const distance = Math.abs(guests - step);
    if (distance < best) {
      nearest = step;
      best = distance;
    }
  }
  return nearest;
}

export function planFromMaxGuests(maxGuests: number): CreateEventPlan {
  const guests = clampCreateEventGuests(maxGuests);
  if (guests <= CREATE_EVENT_FREE_GUEST_LIMIT) {
    return PLANS[0];
  }
  if (guests <= 50) {
    return PLANS[1];
  }
  if (guests <= 100) {
    return PLANS[2];
  }
  if (guests <= 200) {
    return PLANS[3];
  }
  return PLANS[4];
}

export function isCreateEventPaid(maxGuests: number): boolean {
  return planFromMaxGuests(maxGuests).key !== 'free';
}

export function isCreateEventRecapIncluded(maxGuests: number): boolean {
  return planFromMaxGuests(maxGuests).includes.includes('recap');
}

export function planFeatures(plan: CreateEventPlan): CreateEventPlanFeature[] {
  const features: CreateEventPlanFeature[] = [{ key: 'max_guests', count: plan.maxGuests }];
  if (plan.maxPhotos != null) {
    features.push({ key: 'max_photos', count: plan.maxPhotos });
  }
  if (plan.storageMonths != null) {
    features.push({ key: 'storage_months', count: plan.storageMonths });
  }
  for (const include of plan.includes) {
    features.push({ key: include });
  }
  return features;
}

export function availableAddonKeys(plan: CreateEventPlan): CreateEventAddonKey[] {
  const included = new Set<string>(plan.includes);
  return CREATE_EVENT_ADDON_KEYS.filter((key) => !included.has(key));
}

export function reconcileAddonKeys(
  plan: CreateEventPlan,
  selected: readonly CreateEventAddonKey[],
): CreateEventAddonKey[] {
  const allowed = new Set(availableAddonKeys(plan));
  const seen = new Set<CreateEventAddonKey>();
  const next: CreateEventAddonKey[] = [];
  for (const key of selected) {
    if (!allowed.has(key) || seen.has(key)) {
      continue;
    }
    seen.add(key);
    next.push(key);
  }
  return next;
}

export function isRecapEnabledForSelection(
  plan: CreateEventPlan,
  addonKeys: readonly CreateEventAddonKey[],
): boolean {
  return plan.includes.includes('recap') || addonKeys.includes('recap');
}

export function toggleAddonKey(
  selected: readonly CreateEventAddonKey[],
  key: CreateEventAddonKey,
): CreateEventAddonKey[] {
  if (selected.includes(key)) {
    return selected.filter((item) => item !== key);
  }
  return [...selected, key];
}
