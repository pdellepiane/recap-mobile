import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { Button, colors } from '@/src/ui';
import { Image as ExpoImage } from 'expo-image';
import { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

type Props = {
  insetsTop: number;
  onBackPress: () => void;
  onSharePress?: () => void;
};

export const EventDetailHeroTopRow = memo(function EventDetailHeroTopRow({
  insetsTop,
  onBackPress,
  onSharePress,
}: Props) {
  const { t } = useTranslation();
  const rowStyle = useMemo(() => [styles.heroTopRow, { paddingTop: insetsTop + 8 }], [insetsTop]);

  return (
    <View style={rowStyle}>
      <Button
        onPress={onBackPress}
        style={styles.heroIconCircle}
        accessibilityLabel={t('common.back')}
      >
        <ExpoImage source={images.common.back} style={styles.heroIcon} contentFit="contain" />
      </Button>
      {onSharePress ? (
        <Button
          onPress={onSharePress}
          style={styles.heroIconCircle}
          accessibilityLabel={t('eventDetail.shareEvent')}
        >
          <ExpoImage
            source={images.common.share}
            style={styles.heroIcon}
            contentFit="contain"
            tintColor={colors.neutral.primary}
          />
        </Button>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  heroTopRow: {
    position: 'absolute',
    left: 12,
    right: 16,
    top: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.background.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroIcon: {
    width: 20,
    height: 20,
  },
});
