import { colors } from '@/src/ui';
import { Image } from 'expo-image';
import { VideoView, type VideoPlayer, type VideoThumbnail } from 'expo-video';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

type Props = {
  player: VideoPlayer;
  /** First frame shown until the player paints, so the stage is not gray. */
  poster?: VideoThumbnail | null;
  /** File and range loaded; otherwise a spinner is shown. */
  ready: boolean;
  isPlaying: boolean;
  /** Upload in progress: hide the play button. */
  locked: boolean;
  playA11y: string;
  pauseA11y: string;
  onTogglePlay: () => void;
};

/** Full-screen video; tap toggles play, big play button while paused. */
export function EventMediaPreviewVideoStage({
  player,
  poster,
  ready,
  isPlaying,
  locked,
  playA11y,
  pauseA11y,
  onTogglePlay,
}: Props) {
  return (
    <Pressable
      style={StyleSheet.absoluteFill}
      onPress={onTogglePlay}
      accessibilityRole="button"
      accessibilityLabel={isPlaying ? pauseA11y : playA11y}
    >
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="contain"
        nativeControls={false}
        allowsPictureInPicture={false}
      />
      {poster && !ready ? (
        <Image
          source={poster}
          style={StyleSheet.absoluteFill}
          contentFit="contain"
          pointerEvents="none"
        />
      ) : null}
      {!ready ? (
        <View style={styles.center} pointerEvents="none">
          <ActivityIndicator size="large" color={colors.neutral.primary} />
        </View>
      ) : !isPlaying && !locked ? (
        <View style={styles.center} pointerEvents="none">
          <View style={styles.playCircle}>
            <Svg width={34} height={34} viewBox="0 0 10 10">
              <Path
                d="M2 1.2v7.6c0 .5.5.8.9.5l6-3.8c.4-.2.4-.8 0-1L2.9.7C2.5.4 2 .7 2 1.2z"
                fill={colors.background.primary}
              />
            </Svg>
          </View>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    paddingLeft: 5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
});
