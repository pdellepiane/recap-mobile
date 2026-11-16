import type { EventMediaDraftItem } from '../../../data/eventMediaDraft';
import { useEventMediaPreviewVideo } from '../../hooks/useEventMediaPreviewVideo';
import type { TrimRange } from '../../hooks/useVideoTrimTimeline';
import { EventMediaPreviewVideoStage } from './EventMediaPreviewVideoStage';
import { EventMediaPreviewVideoTrimBar } from './EventMediaPreviewVideoTrimBar';
import { StyleSheet, View } from 'react-native';

type Props = {
  item: EventMediaDraftItem;
  /** Y position of the filmstrip (below the close button). */
  timelineTop: number;
  /** Upload in progress: pause and lock the timeline. */
  locked: boolean;
  playA11y: string;
  pauseA11y: string;
  onDurationKnown: (itemId: string, durationMs: number) => void;
  onRangeCommit: (itemId: string, range: TrimRange) => void;
};

/**
 * Selected video in the upload preview (WhatsApp-style): fills the screen and loops the
 * selected range; filmstrip with handles at the top; "0:05 · 851 KB" chip under it.
 */
export function EventMediaPreviewVideo({
  item,
  timelineTop,
  locked,
  playA11y,
  pauseA11y,
  onDurationKnown,
  onRangeCommit,
}: Props) {
  const {
    player,
    poster,
    isPlaying,
    ready,
    range,
    durationMs,
    currentMs,
    thumbnails,
    chipText,
    setTrackWidth,
    onRangeChange,
    onTimelineCommit,
    onScrubStart,
    onScrub,
    onScrubEnd,
    togglePlay,
  } = useEventMediaPreviewVideo({ item, locked, onDurationKnown, onRangeCommit });

  return (
    <View style={StyleSheet.absoluteFill}>
      <EventMediaPreviewVideoStage
        player={player}
        poster={poster}
        ready={ready}
        isPlaying={isPlaying}
        locked={locked}
        playA11y={playA11y}
        pauseA11y={pauseA11y}
        onTogglePlay={togglePlay}
      />
      <EventMediaPreviewVideoTrimBar
        top={timelineTop}
        locked={locked}
        range={range}
        durationMs={durationMs}
        currentMs={currentMs}
        thumbnails={thumbnails}
        chipText={chipText}
        onLayoutWidth={setTrackWidth}
        onRangeChange={onRangeChange}
        onRangeCommit={onTimelineCommit}
        onScrubStart={onScrubStart}
        onScrub={onScrub}
        onScrubEnd={onScrubEnd}
      />
    </View>
  );
}
