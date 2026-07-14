import Constants from 'expo-constants';

export function isAppsFlyerConfigured(): boolean {
  return (
    Constants.appOwnership !== 'expo' && Boolean(process.env.EXPO_PUBLIC_APPSFLYER_DEV_KEY?.trim())
  );
}
