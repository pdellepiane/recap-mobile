import { JoinEventSheet } from './JoinEventSheet';
import { images } from '@/src/assets/images';
import { useHomeJoinEvent } from '@/src/features/home/presentation/hooks/useHomeJoinEvent';
import { useTranslation } from '@/src/i18n';
import { colors, LiquidGlassView } from '@/src/ui';
import {
  FLOATING_TAB_BAR_PILL_HEIGHT,
  FLOATING_TAB_BAR_TOP_GAP,
  floatingTabBarBottomInset,
} from '@/src/ui/floatingTabBar';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const TAB_ICON_SIZE = 22;
const PLUS_SIZE = 64;

const TAB_ICONS: Record<string, { active: ImageSourcePropType; inactive: ImageSourcePropType }> = {
  index: { active: images.tabs.homeActive, inactive: images.tabs.homeInactive },
  notifications: {
    active: images.tabs.notificationsActive,
    inactive: images.tabs.notificationsInactive,
  },
  profile: { active: images.tabs.profileActive, inactive: images.tabs.profileInactive },
};

export function HomeLiquidGlassTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const {
    isJoinEventSheetOpen,
    onOpenJoinEvent,
    onJoinEventSheetClose,
    onJoinEventScanQrPress,
    onJoinEventEnterCodePress,
  } = useHomeJoinEvent();

  return (
    <>
      <View
        collapsable={false}
        pointerEvents="box-none"
        style={[styles.wrap, { paddingBottom: floatingTabBarBottomInset(insets.bottom) }]}
      >
        <View style={styles.row} pointerEvents="box-none" collapsable={false}>
          <LiquidGlassView style={styles.pill} isInteractive>
            <View style={styles.pillInner} collapsable={false}>
              {state.routes.map((route, index) => {
                const focused = state.index === index;
                const { options } = descriptors[route.key];
                const label = options.title ?? route.name;
                const icons = TAB_ICONS[route.name] ?? TAB_ICONS.index;
                const onPress = () => {
                  const event = navigation.emit({
                    type: 'tabPress',
                    target: route.key,
                    canPreventDefault: true,
                  });
                  if (!focused && !event.defaultPrevented) {
                    navigation.navigate(route.name, route.params);
                  }
                };

                return (
                  <Pressable
                    key={route.key}
                    onPress={onPress}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: focused }}
                    accessibilityLabel={label}
                    style={focused ? styles.itemSelected : styles.itemIdle}
                  >
                    <Image
                      source={focused ? icons.active : icons.inactive}
                      style={styles.icon}
                      resizeMode="contain"
                      tintColor={focused ? colors.neutral.onLime : colors.overlay.white55}
                    />
                    {focused ? (
                      <Text style={styles.label} numberOfLines={1}>
                        {label}
                      </Text>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </LiquidGlassView>
          <Pressable
            onPress={onOpenJoinEvent}
            accessibilityRole="button"
            accessibilityLabel={t('home.joinEventOpen')}
            style={({ pressed }) => [styles.plus, pressed && styles.pressed]}
          >
            <Ionicons name="add" size={34} color={colors.neutral.onLime} />
          </Pressable>
        </View>
      </View>
      <JoinEventSheet
        visible={isJoinEventSheetOpen}
        onClose={onJoinEventSheetClose}
        onScanQrPress={onJoinEventScanQrPress}
        onEnterCodePress={onJoinEventEnterCodePress}
      />
    </>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: FLOATING_TAB_BAR_TOP_GAP,
    backgroundColor: 'transparent',
    zIndex: 20,
    elevation: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pill: {
    flex: 1,
    height: FLOATING_TAB_BAR_PILL_HEIGHT,
    borderRadius: FLOATING_TAB_BAR_PILL_HEIGHT / 2,
    borderCurve: 'continuous',
  },
  pillInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  itemIdle: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 40,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemSelected: {
    flexGrow: 0,
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    paddingHorizontal: 14,
    borderRadius: 24,
    backgroundColor: colors.accent[500],
  },
  icon: {
    width: TAB_ICON_SIZE,
    height: TAB_ICON_SIZE,
  },
  label: {
    flexShrink: 0,
    color: colors.neutral.onLime,
    fontSize: 15,
    lineHeight: 20,
    fontFamily: fontFamilies.signikaSemiBold,
    fontWeight: '600',
  },
  plus: {
    width: PLUS_SIZE,
    height: PLUS_SIZE,
    borderRadius: PLUS_SIZE / 2,
    backgroundColor: colors.accent[500],
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.88,
  },
});
