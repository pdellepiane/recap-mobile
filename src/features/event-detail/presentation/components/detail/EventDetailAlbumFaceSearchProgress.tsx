import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { memo, useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

type Props = {
  visible: boolean;
};

export const EventDetailAlbumFaceSearchProgress = memo(function EventDetailAlbumFaceSearchProgress({
  visible,
}: Props) {
  const { t } = useTranslation();
  const progress = useRef(new Animated.Value(0.08)).current;

  useEffect(() => {
    if (!visible) {
      progress.stopAnimation();
      progress.setValue(0.08);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(progress, {
          toValue: 0.72,
          duration: 1400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(progress, {
          toValue: 0.2,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ]),
    );
    loop.start();
    return () => {
      loop.stop();
    };
  }, [progress, visible]);

  if (!visible) {
    return null;
  }

  const fillWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.wrap}>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, { width: fillWidth }]} />
      </View>
      <Text style={styles.status}>{t('eventDetail.albumFaceSearchSearching')}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    minHeight: 220,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  track: {
    width: '100%',
    height: 14,
    borderRadius: 999,
    backgroundColor: colors.neutral.lightest,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: colors.brand[500],
  },
  status: {
    marginTop: 16,
    color: colors.neutral.primary,
    fontSize: 16,
    lineHeight: 22,
    fontFamily: fontFamilies.signikaMedium,
    fontWeight: '500',
    textAlign: 'center',
  },
});
