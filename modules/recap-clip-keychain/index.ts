import { requireOptionalNativeModule } from 'expo-modules-core';
import { Platform } from 'react-native';

export type StoredClipGuestSession = {
  eventId: string;
  token: string;
  tokenType: string;
  name: string;
  invitationCode: string;
};

type RecapClipKeychainNativeModule = {
  getStoredGuestSessions(): Promise<StoredClipGuestSession[]>;
  deleteGuestSession(eventId: string): Promise<void>;
};

const nativeModule =
  Platform.OS === 'ios'
    ? requireOptionalNativeModule<RecapClipKeychainNativeModule>('RecapClipKeychain')
    : null;

/** Guest sessions persisted by the native App Clip (`ClipKeychainStore`). */
export async function getStoredClipGuestSessions(): Promise<StoredClipGuestSession[]> {
  if (!nativeModule) {
    console.log('[Recap] clip merge skipped: RecapClipKeychain native module missing');
    return [];
  }
  const sessions = await nativeModule.getStoredGuestSessions();
  console.log('[Recap] clip merge sessions from App Group', {
    count: sessions.length,
    eventIds: sessions.map((session) => session.eventId),
  });
  return sessions;
}

export async function deleteStoredClipGuestSession(eventId: string): Promise<void> {
  if (!nativeModule || !eventId.trim()) {
    return;
  }
  await nativeModule.deleteGuestSession(eventId.trim());
}
