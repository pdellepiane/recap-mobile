import { useTranslation } from '@/src/i18n';
import { Button, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { StyleSheet, Text } from 'react-native';
import Animated from 'react-native-reanimated';

export const EVENT_RECAP_HIDDEN_SECTION_BAR_HEIGHT = 80;

type Props = {
  chromeStyle: object;
  bottomInset: number;
  isTogglingVisibility: boolean;
  onShowPress: () => void;
};

/** Full-width host bar when the current recap group is hidden from guests. */
export function EventRecapHiddenSectionBar({
  chromeStyle,
  bottomInset,
  isTogglingVisibility,
  onShowPress,
}: Props) {
  const { t } = useTranslation();
  const showLabel = t('recap.showSectionConfirm');

  return (
    <Animated.View
      style={[
        styles.root,
        chromeStyle,
        {
          paddingBottom: bottomInset + 16,
          minHeight: EVENT_RECAP_HIDDEN_SECTION_BAR_HEIGHT + bottomInset,
        },
      ]}
    >
      <Text style={styles.copy}>{t('recap.sectionHiddenBanner')}</Text>
      <Button
        title={showLabel}
        onPress={onShowPress}
        disabled={isTogglingVisibility}
        accessibilityLabel={showLabel}
        style={styles.showBtn}
        textStyle={styles.showLabel}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingTop: 16,
    paddingHorizontal: 20,
    backgroundColor: colors.background.primary,
    zIndex: 4,
  },
  copy: {
    flex: 1,
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaMedium,
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 20,
  },
  showBtn: {
    height: 48,
    minWidth: 108,
    paddingHorizontal: 20,
    borderRadius: 999,
  },
  showLabel: {
    fontFamily: fontFamilies.signikaMedium,
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 20,
  },
});
