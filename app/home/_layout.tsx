import { HOME_TAB_ICONS } from '@/src/features/home/presentation/components/homeTabIcons';
import { HomeJoinEventFab } from '@/src/features/home/presentation/components/HomeJoinEventFab';
import { useTranslation } from '@/src/i18n';
import { NativeBottomTabs } from '@/src/navigation/NativeBottomTabs';
import { colors } from '@/src/ui';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

export default function HomeTabsLayout() {
  const { t } = useTranslation();

  const screenOptions = useMemo(
    () => ({
      freezeOnBlur: true,
      sceneStyle: {
        backgroundColor: colors.background.primary,
      },
      tabBarActiveTintColor: colors.accent[500],
      tabBarInactiveTintColor: colors.overlay.white55,
      tabBarIconRenderingMode: 'original' as const,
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
        tabBarInactiveTintColor={colors.overlay.white55}
        tabBarStyle={{ backgroundColor: colors.background.primary }}
        screenOptions={screenOptions}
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
              focused
                ? HOME_TAB_ICONS.notifications.active
                : HOME_TAB_ICONS.notifications.inactive,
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
      </NativeBottomTabs>
      <HomeJoinEventFab />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
});
