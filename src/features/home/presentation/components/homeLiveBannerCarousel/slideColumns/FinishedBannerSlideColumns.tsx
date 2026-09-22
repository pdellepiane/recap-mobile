import { useBannerLayout } from '../BannerLayoutContext';
import { HomeBannerCtaPill } from '../HomeBannerCtaPill';
import { BANNER_STRUCTURED_FRAME_H } from '../layout';
import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { useMemo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

/**
 * Finished-banner design frame (px), measured on the reference card.
 * Horizontal values scale with `cardWidth`; vertical values scale to {@link BANNER_STRUCTURED_FRAME_H}.
 */
const DESIGN_W = 986;
const DESIGN_H = 429;

type DesignBox = { x: number; y: number; w: number; h: number };

const ART = {
  union: { x: 690, y: -56, w: 306, h: 385 },
  photo: { x: 13, y: 30, w: 359, h: 359 },
  circles: { x: 2, y: 2, w: 97, h: 170 },
  emoji: { x: 308, y: 24, w: 130, h: 130 },
  heart: { x: 306, y: 286, w: 102, h: 96 },
} as const satisfies Record<string, DesignBox>;

/** Copy column and CTA, in the same design frame. */
const COPY = {
  left: 470,
  right: 50,
  top: 17,
  ctaWidth: 286,
} as const;

function placeBox(box: DesignBox, cardWidth: number) {
  const sx = cardWidth / DESIGN_W;
  const sy = BANNER_STRUCTURED_FRAME_H / DESIGN_H;
  return {
    position: 'absolute' as const,
    left: box.x * sx,
    top: box.y * sy,
    width: box.w * sx,
    height: box.h * sy,
  };
}

export function FinishedBannerArtwork() {
  const { cardWidth } = useBannerLayout();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        fill: {
          ...StyleSheet.absoluteFillObject,
        },
        union: { ...placeBox(ART.union, cardWidth), zIndex: 0 },
        photo: { ...placeBox(ART.photo, cardWidth), zIndex: 1 },
        circles: { ...placeBox(ART.circles, cardWidth), zIndex: 2 },
        emoji: { ...placeBox(ART.emoji, cardWidth), zIndex: 3 },
        heart: { ...placeBox(ART.heart, cardWidth), zIndex: 3 },
      }),
    [cardWidth],
  );

  return (
    <View style={styles.fill} pointerEvents="none" accessibilityElementsHidden>
      <Image source={images.homeBanner.finished.union} style={styles.union} resizeMode="contain" />
      <Image source={images.homeBanner.finished.photo} style={styles.photo} resizeMode="contain" />
      <Image
        source={images.homeBanner.finished.circles}
        style={styles.circles}
        resizeMode="contain"
      />
      <Image
        source={images.eventDetail.recapStories.emoji}
        style={styles.emoji}
        resizeMode="contain"
      />
      <Image source={images.homeBanner.finished.heart} style={styles.heart} resizeMode="contain" />
    </View>
  );
}

type CopyProps = {
  eventName: string;
};

export function FinishedBannerCopy({ eventName }: CopyProps) {
  const { t } = useTranslation();
  const { cardWidth } = useBannerLayout();
  const styles = useMemo(() => {
    const sx = cardWidth / DESIGN_W;
    return StyleSheet.create({
      copy: {
        position: 'absolute',
        left: COPY.left * sx,
        right: COPY.right * sx,
        top: 0,
        bottom: 0,
        paddingTop: COPY.top,
        zIndex: 4,
      },
      cta: {
        position: 'absolute',
        bottom: 20,
      },
    });
  }, [cardWidth]);

  return (
    <View style={styles.copy} pointerEvents="none">
      <Text
        style={copyStyles.headline}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.85}
      >
        {t('home.bannerFinishedHeadline')}
      </Text>
      <Text style={copyStyles.title} numberOfLines={2} ellipsizeMode="tail">
        {eventName}
      </Text>
      <HomeBannerCtaPill
        label={t('home.bannerViewMemoryCta')}
        trailingIcon={images.common.goToRight}
        style={styles.cta}
        labelStyle={copyStyles.ctaLabel}
      />
    </View>
  );
}

const copyStyles = StyleSheet.create({
  headline: {
    color: colors.accent[400],
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
  },
  title: {
    marginTop: 2,
    color: colors.neutral.lightest,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 20,
    fontWeight: '400',
    lineHeight: 28,
  },
  ctaLabel: {
    textTransform: 'uppercase',
  },
});
