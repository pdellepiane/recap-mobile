import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  onClear: () => void;
};

export const EventDetailAlbumFaceSearchFilterPill = memo(
  function EventDetailAlbumFaceSearchFilterPill({ onClear }: Props) {
    const { t } = useTranslation();

    return (
      <View style={styles.wrap}>
        <View style={styles.pill}>
          <Text style={styles.label}>{t('eventDetail.albumFaceSearchFilterLabel')}</Text>
          <Pressable
            onPress={onClear}
            accessibilityRole="button"
            accessibilityLabel={t('eventDetail.albumFaceSearchClearA11y')}
            hitSlop={8}
            style={styles.clearBtn}
          >
            <Image source={images.common.remove} style={styles.clearIcon} contentFit="contain" />
          </Pressable>
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 16,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 10,
    backgroundColor: colors.brand[700],
    borderRadius: 999,
    paddingVertical: 8,
    paddingLeft: 14,
    paddingRight: 10,
  },
  label: {
    color: colors.neutral.primary,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fontFamilies.signikaMedium,
    fontWeight: '500',
  },
  clearBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearIcon: {
    width: 14,
    height: 14,
    tintColor: colors.neutral.primary,
  },
});
