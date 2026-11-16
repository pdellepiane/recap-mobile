import { EventMediaPreviewBottomBar } from '../components/mediaPreview/EventMediaPreviewBottomBar';
import { EventMediaPreviewBusyOverlay } from '../components/mediaPreview/EventMediaPreviewBusyOverlay';
import { EventMediaPreviewStage } from '../components/mediaPreview/EventMediaPreviewStage';
import { useEventMediaPreviewScreen } from '../hooks/useEventMediaPreviewScreen';
import { CloseButton, colors } from '@/src/ui';
import { StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  eventId: string;
};

/** `CloseButton` is 48 px. */
const TOP_BUTTON = 48;

/** WhatsApp-style review of picked album media: stage, inline video trim, strip, send. */
export function EventMediaPreviewScreenPage({ eventId }: Props) {
  const insets = useSafeAreaInsets();
  const {
    t,
    items,
    selected,
    isBusy,
    trimProgress,
    batchUpload,
    onSelect,
    onRemove,
    onVideoDurationKnown,
    onVideoRangeCommit,
    onUpload,
    onClose,
  } = useEventMediaPreviewScreen(eventId);

  if (!selected) {
    return <View style={styles.root} />;
  }

  const topBarTop = insets.top;
  const busyLabel = trimProgress
    ? t('eventDetail.mediaPreviewTrimmingProgress', {
        done: Math.min(trimProgress.done + 1, trimProgress.total),
        total: trimProgress.total,
      })
    : batchUpload
      ? batchUpload.done > 0 && batchUpload.done < batchUpload.total
        ? t('eventDetail.mediaBatchUploadingProgress', {
            done: batchUpload.done,
            total: batchUpload.total,
          })
        : t('eventDetail.mediaBatchUploading', { count: batchUpload.total })
      : '';

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      <EventMediaPreviewStage
        item={selected}
        timelineTop={topBarTop + TOP_BUTTON + 14}
        locked={isBusy}
        playA11y={t('eventDetail.mediaPreviewPlayA11y')}
        pauseA11y={t('eventDetail.mediaPreviewPauseA11y')}
        onVideoDurationKnown={onVideoDurationKnown}
        onVideoRangeCommit={onVideoRangeCommit}
      />

      <View style={[styles.topBar, { top: topBarTop }]} pointerEvents="box-none">
        <CloseButton
          onPress={onClose}
          accessibilityLabel={t('common.close')}
          style={styles.closeButton}
        />
      </View>

      <EventMediaPreviewBottomBar
        items={items}
        selectedId={selected.id}
        disabled={isBusy}
        bottomInset={insets.bottom}
        photoA11y={(index) => t('eventDetail.mediaPreviewPhotoA11y', { index: index + 1 })}
        videoA11y={(index) => t('eventDetail.mediaPreviewVideoA11y', { index: index + 1 })}
        removeA11y={t('eventDetail.mediaPreviewRemoveA11y')}
        uploadA11y={t('eventDetail.mediaPreviewUpload', { count: items.length })}
        onSelect={onSelect}
        onRemove={onRemove}
        onUpload={() => void onUpload()}
      />

      {isBusy ? (
        <EventMediaPreviewBusyOverlay photoUri={batchUpload?.previewUri} label={busyLabel} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
  },
  topBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  closeButton: {
    backgroundColor: colors.overlay.black55,
  },
});
