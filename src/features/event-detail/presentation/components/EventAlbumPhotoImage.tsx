import { AppImage } from '@/src/ui';
import type { LayoutChangeEvent } from 'react-native';
import { StyleSheet, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';

type Props = {
  uri: string;
  accessibilityLabel: string;
  gesture: any;
  animatedStyle: any;
  onLayout: (event: LayoutChangeEvent) => void;
};

export function EventAlbumPhotoImage({
  uri,
  accessibilityLabel,
  gesture,
  animatedStyle,
  onLayout,
}: Props) {
  return (
    <View style={styles.wrap} onLayout={onLayout}>
      <GestureDetector gesture={gesture}>
        <Animated.View style={animatedStyle}>
          <AppImage
            source={{ uri }}
            style={styles.content}
            contentFit="contain"
            cachePolicy="memory-disk"
            transition={150}
            accessibilityLabel={accessibilityLabel}
          />
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    justifyContent: 'center',
  },
  content: {
    width: '100%',
    height: '100%',
  },
});
