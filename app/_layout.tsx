import { AnalyticsRouteObserver } from '@/src/core/analytics/AnalyticsRouteObserver';
import { errorReporter } from '@/src/core/di/container';
import { queryClient } from '@/src/core/query/queryClient';
import { AppsFlyerSync } from '@/src/features/appsflyer/presentation/AppsFlyerSync';
import { DeviceIdOnLaunchSync } from '@/src/features/appsflyer/presentation/DeviceIdOnLaunchSync';
import { AuthSync } from '@/src/features/auth/presentation/AuthSync';
import { AuthProvider } from '@/src/features/auth/presentation/context/AuthContext';
import { ClipMergeSync } from '@/src/features/clip/presentation/ClipMergeSync';
import { EventLiveActivitySync } from '@/src/features/event-detail/presentation/EventLiveActivitySync';
import { PushNotificationSync } from '@/src/features/notifications/presentation/PushNotificationSync';
import '@/src/i18n';
import { PendingAppActionSync } from '@/src/navigation/PendingAppActionSync';
import { RemoteImageCacheProvider, UserToastHost, colors } from '@/src/ui';
import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import {
  Appearance,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type TextProps,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.background.primary,
    card: colors.background.primary,
    border: colors.background.primary,
  },
};

errorReporter.init();
SplashScreen.preventAutoHideAsync();
Appearance.setColorScheme('dark');

type ComponentWithDefaultProps<TProps extends object> = {
  defaultProps?: Partial<TProps> & { style?: unknown };
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
});

function RootLayout() {
  const [loaded] = useFonts({
    'PlusJakartaSans-Regular': require('../assets/fonts/PlusJakartaSans-Regular.ttf'),
    'PlusJakartaSans-Medium': require('../assets/fonts/PlusJakartaSans-Medium.ttf'),
    'PlusJakartaSans-SemiBold': require('../assets/fonts/PlusJakartaSans-SemiBold.ttf'),
    'PlusJakartaSans-Bold': require('../assets/fonts/PlusJakartaSans-Bold.ttf'),
    'PlusJakartaSans-ExtraBold': require('../assets/fonts/PlusJakartaSans-ExtraBold.ttf'),
    'PlusJakartaSans-Italic': require('../assets/fonts/PlusJakartaSans-Italic.ttf'),
    'PlusJakartaSans-Light': require('../assets/fonts/PlusJakartaSans-Light.ttf'),
    'Signika-Light': require('../assets/fonts/Signika-Light.ttf'),
    'Signika-Regular': require('../assets/fonts/Signika-Regular.ttf'),
    'Signika-Medium': require('../assets/fonts/Signika-Medium.ttf'),
    'Signika-Bold': require('../assets/fonts/Signika-Bold.ttf'),
    'Signika-SemiBold': require('../assets/fonts/Signika-SemiBold.ttf'),
  });

  useEffect(() => {
    if (!loaded) {
      return;
    }

    // Default global typography (match design screenshots without touching every Text).
    const textWithDefaults = Text as typeof Text & ComponentWithDefaultProps<TextProps>;
    textWithDefaults.defaultProps = textWithDefaults.defaultProps ?? {};
    const prevTextStyle = textWithDefaults.defaultProps.style;
    textWithDefaults.defaultProps.style = [
      prevTextStyle,
      { fontFamily: 'PlusJakartaSans-Regular' },
    ];

    const textInputWithDefaults = TextInput as typeof TextInput &
      ComponentWithDefaultProps<TextInputProps>;
    textInputWithDefaults.defaultProps = textInputWithDefaults.defaultProps ?? {};
    const prevInputStyle = textInputWithDefaults.defaultProps.style;
    textInputWithDefaults.defaultProps.style = [
      prevInputStyle,
      { fontFamily: 'PlusJakartaSans-Regular' },
    ];

    void SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={styles.root}>
        <View style={styles.root}>
          <QueryClientProvider client={queryClient}>
            <RemoteImageCacheProvider>
              <AuthProvider>
                <AuthSync />
                <ClipMergeSync />
                <EventLiveActivitySync />
                <PendingAppActionSync />
                <AppsFlyerSync />
                {__DEV__ ? <DeviceIdOnLaunchSync /> : null}
                <PushNotificationSync />
                <AnalyticsRouteObserver />
                <ThemeProvider value={navigationTheme}>
                  <Stack screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="index" />
                    <Stack.Screen name="onboarding" />
                    <Stack.Screen name="login/index" />
                    <Stack.Screen name="verify-code/index" />
                    <Stack.Screen name="home" options={{ headerShown: false }} />
                    <Stack.Screen name="create-event" options={{ headerShown: false }} />
                    <Stack.Screen name="sin-envolturas-events" options={{ headerShown: false }} />
                    <Stack.Screen name="join-event-code" options={{ headerShown: false }} />
                    <Stack.Screen name="event-qr-scanner" options={{ headerShown: false }} />
                    <Stack.Screen name="event/[id]" options={{ headerShown: false }} />
                    <Stack.Screen
                      name="create-event-recap-demo"
                      options={{
                        headerShown: false,
                        presentation: 'transparentModal',
                        gestureEnabled: false,
                        contentStyle: { backgroundColor: 'transparent' },
                        animation: 'fade',
                        animationDuration: 180,
                      }}
                    />
                    <Stack.Screen
                      name="recap/[id]"
                      options={{
                        headerShown: false,
                        presentation: 'transparentModal',
                        gestureEnabled: false,
                        contentStyle: { backgroundColor: 'transparent' },
                        animation: 'fade',
                        animationDuration: 180,
                      }}
                    />
                    <Stack.Screen name="not-found" options={{ headerShown: false }} />
                  </Stack>
                </ThemeProvider>
              </AuthProvider>
            </RemoteImageCacheProvider>
          </QueryClientProvider>
        </View>
        <UserToastHost />
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

export default errorReporter.wrap(RootLayout);
