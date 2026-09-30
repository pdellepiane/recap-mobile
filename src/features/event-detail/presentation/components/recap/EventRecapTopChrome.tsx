import { EventStoriesProgressRow } from '../stories/EventStoriesProgressRow';
import { EventRecapBrandLogo } from './EventRecapBrandLogo';
import type { RecapGroupKey } from '@/src/features/event-detail/data/eventRecap';
import { useTranslation } from '@/src/i18n';
import { CloseButton, colors } from '@/src/ui';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

type Props = {
  chromeStyle: object;
  topInset: number;
  slideIds: readonly string[];
  currentIndex: number;
  progress: number;
  group: RecapGroupKey;
  light?: boolean;
  /** Video capture is in progress: hide the story bars and the on-screen wordmark. */
  preparingShare?: boolean;
  onClose: () => void;
};

export function EventRecapTopChrome({
  chromeStyle,
  topInset,
  slideIds,
  currentIndex,
  progress,
  group,
  light,
  preparingShare = false,
  onClose,
}: Props) {
  const { t } = useTranslation();
  const ink = light ? colors.neutral.onLime : colors.neutral.primary;

  return (
    <Animated.View
      style={[styles.root, chromeStyle, { paddingTop: topInset + 8 }]}
      pointerEvents="box-none"
    >
      {preparingShare ? null : (
        <EventStoriesProgressRow
          slideIds={slideIds}
          currentIndex={currentIndex}
          progress={progress}
          light={light}
        />
      )}
      <View style={styles.headerRow} pointerEvents="box-none">
        <CloseButton
          onPress={onClose}
          accessibilityLabel={t('recap.close')}
          hitSlop={8}
          style={styles.close}
          iconStyle={[styles.closeIcon, { tintColor: ink }]}
        />
        <View style={styles.logoWrap} pointerEvents="none">
          {preparingShare ? null : <EventRecapBrandLogo group={group} light={light} />}
        </View>
        <View style={styles.headerSpacer} pointerEvents="none" />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 12,
    zIndex: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    marginTop: 10,
  },
  close: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.transparent.white,
    zIndex: 1,
  },
  closeIcon: {
    width: 18,
    height: 18,
    tintColor: colors.neutral.primary,
  },
  logoWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSpacer: {
    width: 44,
    height: 44,
  },
});
