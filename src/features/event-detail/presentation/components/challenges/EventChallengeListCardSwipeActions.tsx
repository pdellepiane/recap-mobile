import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { colors, radii } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Image, StyleSheet, Text, View } from 'react-native';
import { RectButton } from 'react-native-gesture-handler';

type Props = {
  onEditPress: () => void;
  onDeletePress: () => void;
};

/** Right-side actions revealed by swiping a challenge row left (host edit/delete). */
export function EventChallengeListCardSwipeActions({ onEditPress, onDeletePress }: Props) {
  const { t } = useTranslation();
  const editLabel = t('eventDetail.challengeSwipeEdit');
  const deleteLabel = t('eventDetail.challengeSwipeDelete');

  return (
    <View style={styles.row}>
      <RectButton
        onPress={onEditPress}
        style={[styles.action, styles.edit]}
        accessibilityRole="button"
        accessibilityLabel={t('eventDetail.challengeSwipeEditA11y')}
      >
        <Image
          source={images.common.edit}
          style={styles.icon}
          resizeMode="contain"
          tintColor={colors.neutral.primary}
          accessibilityElementsHidden
        />
        <Text style={styles.label}>{editLabel}</Text>
      </RectButton>
      <RectButton
        onPress={onDeletePress}
        style={[styles.action, styles.remove]}
        accessibilityRole="button"
        accessibilityLabel={t('eventDetail.challengeSwipeDeleteA11y')}
      >
        <Image
          source={images.common.remove}
          style={styles.icon}
          resizeMode="contain"
          tintColor={colors.neutral.primary}
          accessibilityElementsHidden
        />
        <Text style={styles.label}>{deleteLabel}</Text>
      </RectButton>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    width: 152,
    height: '100%',
  },
  action: {
    width: 76,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  edit: {
    backgroundColor: colors.states.warning,
  },
  remove: {
    backgroundColor: colors.states.error,
    borderTopRightRadius: radii.card,
    borderBottomRightRadius: radii.card,
  },
  icon: {
    width: 22,
    height: 22,
  },
  label: {
    color: colors.neutral.primary,
    fontSize: 12,
    lineHeight: 16,
    fontFamily: fontFamilies.signikaSemiBold,
    fontWeight: '600',
  },
});
