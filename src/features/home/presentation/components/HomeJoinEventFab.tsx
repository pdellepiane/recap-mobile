import { CreateEventSheet } from '@/src/features/create-event/presentation/components/CreateEventSheet';
import { useHomeJoinEvent } from '@/src/features/home/presentation/hooks/useHomeJoinEvent';
import { colors } from '@/src/ui';
import { JOIN_EVENT_FAB_SIZE } from '@/src/ui/floatingTabBar';
import { Platform, StyleSheet } from 'react-native';

/** Native tab item row (excludes home-indicator / gesture inset). */
const NATIVE_TAB_BAR_ITEM_HEIGHT = Platform.OS === 'ios' ? 49 : 80;

type Props = {
  /** When false, only the sheet stays mounted (iOS uses the trailing tab-bar button). */
};

/** Join-or-create sheet, with a floating button on platforms that cannot place it in the tab bar. */
export function HomeJoinEventFab() {
  const { isOpen, isCheckingCreate, onOpenJoinEvent, onClose, onJoinEvent, onCreateEvent } =
    useHomeJoinEvent();

  return (
    <>
      <CreateEventSheet
        visible={isOpen}
        onClose={onClose}
        onJoinEvent={onJoinEvent}
        onCreateEvent={onCreateEvent}
        createBusy={isCheckingCreate}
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
