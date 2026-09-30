import { images } from '@/src/assets/images';
import type { RecapGroupKey } from '@/src/features/event-detail/data/eventRecap';
import { colors } from '@/src/ui';
import { Image, StyleSheet, View } from 'react-native';

type Props = {
  group: RecapGroupKey;
  light?: boolean;
};

export const EVENT_RECAP_BRAND_LOGO_WIDTH = 150;
export const EVENT_RECAP_BRAND_LOGO_HEIGHT = 28;

export function recapBrandLogoSource(group: RecapGroupKey) {
  return group === 'ranking'
    ? images.eventDetail.recapStories.ranking.logo
    : images.eventDetail.recapBanner.logo;
}

/** Recap wordmark used on stories and in shared recap video frames. */
export function EventRecapBrandLogo({ group, light }: Props) {
  const isRanking = group === 'ranking';
  return (
    <Image
      source={recapBrandLogoSource(group)}
      style={[styles.logo, light && !isRanking ? styles.logoLight : null]}
      resizeMode="contain"
      accessibilityElementsHidden
    />
  );
}

/** Wordmark at the top of the shared video, just under the status bar. */
export function EventRecapBrandLogoOverlay({
  group,
  light,
  topInset,
}: Props & { topInset: number }) {
  return (
    <View
      pointerEvents="none"
      collapsable={false}
      style={[styles.overlay, { paddingTop: topInset + 4 }]}
    >
      <View style={styles.headerRow}>
        <EventRecapBrandLogo group={group} light={light} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    paddingHorizontal: 12,
  },
  headerRow: {
    height: 36,
    marginTop: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: EVENT_RECAP_BRAND_LOGO_WIDTH,
    height: EVENT_RECAP_BRAND_LOGO_HEIGHT,
  },
  logoLight: {
    tintColor: colors.neutral.onLime,
  },
});
