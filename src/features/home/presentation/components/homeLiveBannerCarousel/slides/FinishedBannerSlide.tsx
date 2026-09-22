import {
  FinishedBannerArtwork,
  FinishedBannerCopy,
} from '../slideColumns/FinishedBannerSlideColumns';
import { useBannerCardRootStyle } from '../useBannerCardRootStyle';
import type { HomeBannerItem } from '@/src/core/api/types';
import { colors } from '@/src/ui';
import { StyleSheet, View } from 'react-native';

type Props = {
  banner: HomeBannerItem;
};

export function FinishedBannerSlide({ banner }: Props) {
  const styles = useBannerCardRootStyle();

  return (
    <View style={[styles.root, local.card]}>
      <FinishedBannerArtwork />
      <FinishedBannerCopy eventName={banner.name} />
    </View>
  );
}

const local = StyleSheet.create({
  card: {
    backgroundColor: colors.brand[800],
  },
});
