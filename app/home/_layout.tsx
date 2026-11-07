import { images } from '@/src/assets/images';
import { CreateEventSheet } from '@/src/features/create-event/presentation/components/CreateEventSheet';
import { HOME_TAB_ICONS } from '@/src/features/home/presentation/components/homeTabIcons';
import { useHomeJoinEvent } from '@/src/features/home/presentation/hooks/useHomeJoinEvent';
import { useTranslation } from '@/src/i18n';
import { NativeBottomTabs } from '@/src/navigation/NativeBottomTabs';
import { colors } from '@/src/ui';
import { useMemo } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

/** iOS draws a `search` tab as the trailing circle on the same row as the tab bar. */
const joinButtonInTabBar = Platform.OS === 'ios';

export default function HomeTabsLayout() {
  const { t } = useTranslation();
  const { isOpen, isCheckingCreate, onOpenJoinEvent, onClose, onJoinEvent, onCreateEvent } =
    useHomeJoinEvent();

  const screenOptions = useMemo(
    () => ({
      freezeOnBlur: true,
      sceneStyle: {
        backgroundColor: colors.background.primary,
      },
      tabBarActiveTintColor: colors.accent[500],
      tabBarInactiveTintColor: colors.neutral.secondary,
      // Template so tint colors recolor the PNGs (inactive assets are too dark otherwise).
      tabBarIconRenderingMode: 'template' as const,
    }),
    [],
  );

  return (
    <View style={styles.root}>
      <NativeBottomTabs
        hapticFeedbackEnabled
        labeled
        translucent={false}
        scrollEdgeAppearance="opaque"
        minimizeBehavior="never"
        tabBarActiveTintColor={colors.accent[500]}
        tabBarInactiveTintColor={colors.neutral.secondary}
        tabBarStyle={{ backgroundColor: colors.background.primary }}
        screenOptions={screenOptions}
        screenListeners={({ route }) => ({
          tabPress: (e) => {
            if (route.name !== 'join') {
              return;
            }
            e.preventDefault();
            onOpenJoinEvent();
          },
        })}
      >
        <NativeBottomTabs.Screen
          name="index"
          options={{
            title: t('tabs.events'),
            tabBarIcon: ({ focused }) =>
              focused ? HOME_TAB_ICONS.index.active : HOME_TAB_ICONS.index.inactive,
          }}
        />
        <NativeBottomTabs.Screen
          name="notifications"
          options={{
            title: t('tabs.notifications'),
            tabBarIcon: ({ focused }) =>
              focused ? HOME_TAB_ICONS.notifications.active : HOME_TAB_ICONS.notifications.inactive,
          }}
        />
        <NativeBottomTabs.Screen
          name="profile"
          options={{
            title: t('tabs.profile'),
            tabBarIcon: ({ focused }) =>
              focused ? HOME_TAB_ICONS.profile.active : HOME_TAB_ICONS.profile.inactive,
          }}
        />
        <NativeBottomTabs.Screen
          name="join"
          options={{
            title: t('home.joinEventOpen'),
            role: 'search',
            preventsDefault: true,
            tabBarItemHidden: !joinButtonInTabBar,
            tabBarIcon: () => images.tabs.joinPlus,
          }}
        />
      </NativeBottomTabs>
      <CreateEventSheet
        visible={isOpen}
        onClose={onClose}
        onJoinEvent={onJoinEvent}
        onCreateEvent={onCreateEvent}
        createBusy={isCheckingCreate}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
});
