import { JoinEventSheet } from './JoinEventSheet';
import { useHomeJoinEvent } from '@/src/features/home/presentation/hooks/useHomeJoinEvent';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { JOIN_EVENT_FAB_GAP, JOIN_EVENT_FAB_SIZE } from '@/src/ui/floatingTabBar';
import { Ionicons } from '@expo/vector-icons';
import { Platform, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Native tab item row (excludes home-indicator / gesture inset). */
const NATIVE_TAB_BAR_ITEM_HEIGHT = Platform.OS === 'ios' ? 49 : 80;

/** Join-event control kept next to the native bottom tabs. */
export function HomeJoinEventFab() {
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
      <Pressable
        onPress={onOpenJoinEvent}
        accessibilityRole="button"
        accessibilityLabel={t('home.joinEventOpen')}
        style={({ pressed }) => [
          styles.plus,
          {
            bottom: insets.bottom + NATIVE_TAB_BAR_ITEM_HEIGHT + JOIN_EVENT_FAB_GAP,
            right: 16,
          },
          pressed && styles.pressed,
        ]}
      >
        <Ionicons name="add" size={34} color={colors.neutral.onLime} />
      </Pressable>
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
  plus: {
    position: 'absolute',
    zIndex: 20,
    elevation: 16,
    width: JOIN_EVENT_FAB_SIZE,
    height: JOIN_EVENT_FAB_SIZE,
    borderRadius: JOIN_EVENT_FAB_SIZE / 2,
    backgroundColor: colors.accent[500],
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.88,
  },
});
