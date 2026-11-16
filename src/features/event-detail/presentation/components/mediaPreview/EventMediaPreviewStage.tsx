import type { EventMediaDraftItem } from '../../../data/eventMediaDraft';
import type { TrimRange } from '../../hooks/useVideoTrimTimeline';
import { EventMediaPreviewVideo } from './EventMediaPreviewVideo';
import { AppImage } from '@/src/ui';
import { StyleSheet } from 'react-native';

type Props = {
  item: EventMediaDraftItem;
  /** Y position of the video trim bar. */
  timelineTop: number;
  /** Upload in progress. */
  locked: boolean;
  playA11y: string;
  pauseA11y: string;
  onVideoDurationKnown: (itemId: string, durationMs: number) => void;
  onVideoRangeCommit: (itemId: string, range: TrimRange) => void;
};

/** Selected item, full screen: video with inline trim, or the photo. */
export function EventMediaPreviewStage({
  item,
  timelineTop,
  locked,
  playA11y,
  pauseA11y,
  onVideoDurationKnown,
  onVideoRangeCommit,
}: Props) {
  if (item.kind === 'video') {
    return (
      <EventMediaPreviewVideo
        key={item.id}
        item={item}
        timelineTop={timelineTop}
        locked={locked}
        playA11y={playA11y}
        pauseA11y={pauseA11y}
        onDurationKnown={onVideoDurationKnown}
        onRangeCommit={onVideoRangeCommit}
      />
    );
  }
  return (
    <AppImage
      key={item.id}
      source={{ uri: item.uri }}
      style={StyleSheet.absoluteFill}
      contentFit="contain"
    />
  );
}
