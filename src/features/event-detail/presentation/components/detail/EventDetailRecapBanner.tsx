import { images } from '@/src/assets/images';
import analytics from '@/src/core/analytics';
import { useTranslation } from '@/src/i18n';
import { Button, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { memo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

type Props = {
  onPress: () => void;
};

const CARD_H = 196;
const CARD_RADIUS = 20;

export const EventDetailRecapBanner = memo(function EventDetailRecapBanner({ onPress }: Props) {
  const { t } = useTranslation();
  const ctaLabel = t('eventDetail.recapCta');

  return (
    <View style={styles.root} accessibilityRole="none">
      <Image
        source={images.eventDetail.recapBanner.union}
        style={styles.union}
        resizeMode="contain"
        accessibilityElementsHidden
      />
      <Image
        source={images.eventDetail.recapBanner.circles}
        style={styles.circles}
        resizeMode="contain"
        accessibilityElementsHidden
      />
      <Image
        source={images.eventDetail.recapBanner.badge}
        style={styles.badge}
        resizeMode="contain"
        accessibilityElementsHidden
      />
      <Image
        source={images.eventDetail.recapBanner.heart}
        style={styles.heart}
        resizeMode="contain"
        accessibilityElementsHidden
      />

      <View style={styles.copy} pointerEvents="none">
        <Image
          source={images.eventDetail.recapBanner.logo}
          style={styles.logo}
          resizeMode="contain"
          accessibilityElementsHidden
        />
        <Text style={styles.headline} numberOfLines={2}>
          {t('eventDetail.recapHeadline')}
        </Text>
      </View>

      <Button
        title={ctaLabel}
        onPress={onPress}
        size="sm"
        accessibilityLabel={ctaLabel}
        rightIconSource={images.common.goToRight}
        rightIconStyle={styles.ctaIcon}
        trackingEvent={analytics.events.tap_banner}
        trackingParams={{ what: 'event_detail_recap_cta', why: 'open_recap_viewer' }}
        style={styles.cta}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  root: {
    height: CARD_H,
    borderRadius: CARD_RADIUS,
    backgroundColor: colors.brand[800],
    overflow: 'hidden',
    marginBottom: 24,
  },
  union: {
    position: 'absolute',
    left: -34,
    top: -17,
    width: 168,
    height: 142,
  },
  circles: {
    position: 'absolute',
    right: -28,
    bottom: 3,
    width: 152,
    height: 70,
    zIndex: 1,
  },
  badge: {
    position: 'absolute',
    right: -6,
    top: -7,
    width: 128,
    height: 145,
    zIndex: 2,
  },
  heart: {
    position: 'absolute',
    right: 70,
    top: 88,
    width: 88,
    height: 82,
    zIndex: 3,
  },
  copy: {
    paddingLeft: 16,
    paddingTop: 20,
    paddingRight: 140,
    zIndex: 4,
  },
  logo: {
    width: 118,
    height: 21,
  },
  headline: {
    marginTop: 12,
    color: colors.neutral.primary,
    fontFamily: fontFamilies.semiBold,
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
  },
  cta: {
    position: 'absolute',
    left: 16,
    bottom: 20,
    width: 152,
    height: 48,
    borderRadius: 16,
  },
  ctaIcon: {
    width: 12,
    height: 12,
  },
});
