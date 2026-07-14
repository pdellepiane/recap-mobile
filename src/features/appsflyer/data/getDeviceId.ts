import * as Application from 'expo-application';
import { Platform } from 'react-native';

export async function getDeviceId(): Promise<string | null> {
  if (Platform.OS === 'android') {
    return Application.getAndroidId()?.trim() || null;
  }

  if (Platform.OS === 'ios') {
    const iosId = await Application.getIosIdForVendorAsync();
    console.log('iosId for vendor', iosId);
    return iosId?.trim() || null;
  }

  return null;
}
