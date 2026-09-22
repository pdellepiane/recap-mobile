import { HomeLiquidGlassTabBar } from '@/src/features/home/presentation/components/HomeLiquidGlassTabBar';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { Tabs } from 'expo-router';
import { useMemo } from 'react';

export default function HomeTabsLayout() {
  const { t } = useTranslation();

  const screenOptions = useMemo(
    () => ({
      headerShown: false,
      tabBarShowLabel: false,
      tabBarHideOnKeyboard: true,
      sceneStyle: {
        backgroundColor: colors.background.primary,
      },
      tabBarStyle: {
        position: 'absolute' as const,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'transparent',
        borderTopWidth: 0,
        elevation: 0,
        shadowColor: 'transparent',
        shadowOpacity: 0,
      },
    }),
    [],
  );

  return (
    <Tabs screenOptions={screenOptions} tabBar={(props) => <HomeLiquidGlassTabBar {...props} />}>
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.events'),
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: t('tabs.notifications'),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('tabs.profile'),
        }}
      />
    </Tabs>
  );
}
