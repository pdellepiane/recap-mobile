import { images } from '@/src/assets/images';
import analytics from '@/src/core/analytics';
import { useTranslation } from '@/src/i18n';
import { Button, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';

export const EVENT_RECAP_BOTTOM_CHROME_HEIGHT = 80;

type Props = {
  chromeStyle: object;
  bottomInset: number;
  isOrganizer: boolean;
  isTogglingVisibility: boolean;
  light?: boolean;
  isSharing: boolean;
  onShare: () => void;
  onHidePress: () => void;
};

export function EventRecapBottomChrome({
  chromeStyle,
  bottomInset,
  isOrganizer,
  isTogglingVisibility,
  light,
  isSharing,
  onShare,
  onHidePress,
}: Props) {
  const { t } = useTranslation();
  const shareLabel = t('recap.share');
  const hideLabel = t('recap.hideSectionTitle');

  return (
    <Animated.View
      style={[
        styles.root,
        chromeStyle,
        {
          paddingBottom: bottomInset + 12,
          minHeight: EVENT_RECAP_BOTTOM_CHROME_HEIGHT + bottomInset,
        },
      ]}
      pointerEvents="box-none"
    >
      <View style={styles.actions}>
        {isOrganizer ? (
          <Pressable
            onPress={onHidePress}
            disabled={isTogglingVisibility}
            accessibilityRole="button"
            accessibilityLabel={hideLabel}
            style={({ pressed }) => [
              styles.eyeBtn,
              pressed && styles.eyePressed,
              isTogglingVisibility && styles.eyeBusy,
            ]}
          >
            <Ionicons name="eye" size={20} color={colors.neutral.primary} />
          </Pressable>
        ) : null}
        <Button
          onPress={onShare}
          accessibilityLabel={shareLabel}
          disabled={isSharing}
          trackingEvent={analytics.events.tap_share}
          trackingParams={{ what: 'recap_story_video', why: 'user_share' }}
          style={[styles.shareBtn, light && styles.shareBtnLight]}
        >
          <View style={styles.shareInner}>
            <Image
              source={images.common.share}
              style={styles.shareIcon}
              tintColor={light ? colors.neutral.lightest : colors.background.primary}
              resizeMode="contain"
              accessibilityElementsHidden
            />
            <Text style={[styles.shareLabel, light && styles.shareLabelLight]}>{shareLabel}</Text>
          </View>
        </Button>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
    zIndex: 4,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 40,
  },
  eyeBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background.primary,
  },
  eyePressed: {
    opacity: 0.88,
  },
  eyeBusy: {
    opacity: 0.55,
  },
  shareBtn: {
    height: 64,
    minWidth: 174,
    paddingHorizontal: 28,
    borderRadius: 16,
    backgroundColor: colors.accent[500],
  },
  shareInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  shareIcon: {
    width: 18,
    height: 18,
  },
  shareLabel: {
    color: colors.background.primary,
    fontFamily: fontFamilies.bold,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  shareBtnLight: {
    backgroundColor: colors.background.primary,
  },
  shareLabelLight: {
    color: colors.neutral.primary,
  },
});
