import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { AppImage, Button, colors } from '@/src/ui';
import { memo } from 'react';
import type { ImageSourcePropType } from 'react-native';
import { Image, StyleSheet, View } from 'react-native';
import { EventDetailHeroCoverEmpty } from './EventDetailHeroCoverEmpty';
import { EventDetailHeroTopRow } from './EventDetailHeroTopRow';

const HERO_H = 260;

type Props = {
  cachedHeroSource?: ImageSourcePropType;
  canEditEvent: boolean;
  onEditCover?: () => void;
  insetsTop: number;
  onBackPress: () => void;
  onSharePress?: () => void;
};

export const EventDetailHeroMedia = memo(function EventDetailHeroMedia({
  cachedHeroSource,
  canEditEvent,
  onEditCover,
  insetsTop,
  onBackPress,
  onSharePress,
}: Props) {
  const { t } = useTranslation();

  return (
    <View style={styles.heroWrap}>
      {cachedHeroSource ? (
        <AppImage
          source={cachedHeroSource}
          style={styles.heroImg}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
      ) : (
        <View style={[styles.heroImg, styles.heroPlaceholder]}>
          {canEditEvent && onEditCover ? (
            <EventDetailHeroCoverEmpty onEditCover={onEditCover} />
          ) : null}
        </View>
      )}
      {cachedHeroSource ? <View style={styles.heroOverlay} pointerEvents="none" /> : null}
      {cachedHeroSource && canEditEvent && onEditCover ? (
        <Button
          onPress={onEditCover}
          style={styles.coverEdit}
          accessibilityLabel={t('createEvent.coverEdit')}
        >
          <Image source={images.common.edit} style={styles.coverEditIcon} resizeMode="contain" />
        </Button>
      ) : null}
      <EventDetailHeroTopRow
        insetsTop={insetsTop}
        onBackPress={onBackPress}
        onSharePress={onSharePress}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  heroWrap: {
    marginHorizontal: -20,
    height: HERO_H,
    position: 'relative',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay.black70,
  },
  heroImg: {
    width: '100%',
    height: HERO_H,
  },
  heroPlaceholder: {
    backgroundColor: colors.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverEdit: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.background.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverEditIcon: {
    width: 20,
    height: 20,
    tintColor: colors.neutral.primary,
  },
});
