import { colors } from '@/src/ui';
import { Stack, useNavigation } from 'expo-router';

export const unstable_settings = {
  initialRouteName: 'index',
};

export default function CreateEventLayout() {
  const parent = useNavigation();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background.primary },
        gestureEnabled: true,
        animation: 'slide_from_right',
      }}
      screenListeners={{
        state: (event) => {
          const state = event.data?.state;
          const routeName = state?.routes[state.index ?? 0]?.name;
          parent.setOptions({ gestureEnabled: routeName === 'index' });
        },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="place" />
      <Stack.Screen name="cover" />
      <Stack.Screen name="guests" />
      <Stack.Screen name="edit" options={{ presentation: 'modal' }} />
    </Stack>
  );
}
