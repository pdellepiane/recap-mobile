import { colors } from '@/src/ui';
import { useEvent } from 'expo';
import { Image as ExpoImage } from 'expo-image';
import { useVideoPlayer, VideoView, type VideoContentFit } from 'expo-video';
import { memo, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

type Props = {
  uri: string;
  /** Thumbnail shown until the first frame renders. */
  posterUri?: string;
  /** Play when true, pause when false. */
  playing: boolean;
  muted?: boolean;
  loop?: boolean;
  contentFit?: VideoContentFit;
  /** Native transport controls + fullscreen (album detail). Off for stories / recap. */
  nativeControls?: boolean;
  /** Seek back to 0 whenever this value changes (e.g. the item became current again). */
  restartToken?: string | number;
  /** Spinner while the video is loading or buffering. */
  showLoadingIndicator?: boolean;
  /** True while playback was requested but the player is loading/buffering. */
  onWaitingChange?: (waiting: boolean) => void;
  style?: StyleProp<ViewStyle>;
};

/** Remote event video (expo-video) with a poster and buffering signal. */
export const EventMediaVideo = memo(function EventMediaVideo({
  uri,
  posterUri,
  playing,
  muted = false,
  loop = false,
  contentFit = 'contain',
  nativeControls = false,
  restartToken,
  showLoadingIndicator = false,
  onWaitingChange,
  style,
}: Props) {
  const player = useVideoPlayer(uri ? { uri } : null, (p) => {
    p.loop = loop;
    p.muted = muted;
  });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  const [hasFirstFrame, setHasFirstFrame] = useState(false);

  useEffect(() => {
    setHasFirstFrame(false);
  }, [uri]);

  useEffect(() => {
    player.loop = loop;
  }, [loop, player]);

  useEffect(() => {
    player.muted = muted;
  }, [muted, player]);

  useEffect(() => {
    if (restartToken === undefined) {
      return;
    }
    try {
      player.currentTime = 0;
    } catch {
      // Player may already be released while unmounting.
    }
  }, [player, restartToken]);

  useEffect(() => {
    try {
      if (playing) {
        player.play();
      } else {
        player.pause();
      }
    } catch {
      // Player may already be released while unmounting.
    }
  }, [player, playing]);

  const isLoading = status === 'loading' || status === 'idle';
  const waiting = playing && isLoading;

  useEffect(() => {
    onWaitingChange?.(waiting);
  }, [onWaitingChange, waiting]);

  useEffect(
    () => () => {
      onWaitingChange?.(false);
    },
    [onWaitingChange],
  );

  const poster = posterUri?.trim();

  return (
    <View style={[styles.root, style]}>
      {poster && !hasFirstFrame ? (
        <ExpoImage
          source={{ uri: poster }}
          style={StyleSheet.absoluteFill}
          contentFit={contentFit === 'cover' ? 'cover' : 'contain'}
          cachePolicy="memory-disk"
        />
      ) : null}
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit={contentFit}
        nativeControls={nativeControls}
        fullscreenOptions={{ enable: nativeControls }}
        allowsPictureInPicture={false}
        onFirstFrameRender={() => setHasFirstFrame(true)}
      />
      {showLoadingIndicator && isLoading ? (
        <View style={styles.spinner} pointerEvents="none">
          <ActivityIndicator size="large" color={colors.neutral.primary} />
        </View>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  spinner: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
