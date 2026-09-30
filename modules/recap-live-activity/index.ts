import { requireOptionalNativeModule } from 'expo-modules-core';
import { Platform } from 'react-native';

export type RecapLiveActivityPayload = {
  eventId: string;
  eventTitle: string;
  guestCount: number;
  photoCount: number;
  appName: string;
  body: string;
  uploadTitle: string;
  guestsLabel: string;
  photosLabel: string;
  cameraURL: string;
  eventURL: string;
  staleDateMs: number;
};

type RecapLiveActivityNativeModule = {
  areActivitiesEnabled(): boolean;
  start(payload: RecapLiveActivityPayload): Promise<boolean>;
  update(payload: RecapLiveActivityPayload): Promise<boolean>;
  end(eventId?: string | null): Promise<void>;
  endExpired(): Promise<number>;
};

const nativeModule =
  Platform.OS === 'ios'
    ? requireOptionalNativeModule<RecapLiveActivityNativeModule>('RecapLiveActivity')
    : null;

export function areRecapLiveActivitiesEnabled(): boolean {
  return nativeModule?.areActivitiesEnabled() === true;
}

export async function startRecapLiveActivity(payload: RecapLiveActivityPayload): Promise<boolean> {
  if (!nativeModule) {
    return false;
  }
  try {
    return await nativeModule.start(payload);
  } catch {
    return false;
  }
}

export async function updateRecapLiveActivity(payload: RecapLiveActivityPayload): Promise<boolean> {
  if (!nativeModule) {
    return false;
  }
  try {
    return await nativeModule.update(payload);
  } catch {
    return false;
  }
}

export async function endRecapLiveActivity(eventId?: string): Promise<void> {
  if (!nativeModule) {
    return;
  }
  await nativeModule.end(eventId ?? null);
}

/** Dismisses Recap Live Activities whose live window (`staleDate`) already ended. */
export async function endExpiredRecapLiveActivities(): Promise<void> {
  if (!nativeModule) {
    return;
  }
  await nativeModule.endExpired();
}
