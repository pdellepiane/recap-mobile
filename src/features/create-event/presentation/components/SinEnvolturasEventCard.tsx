import { appendRemoteImageEpoch, AppImage, colors, useRemoteImageCacheEpoch } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  name: string;
  coverImageUrl: string | null;
  day: string;
  month: string;
  importLabel: string;
  importing: boolean;
  disabled: boolean;
  onImport: () => void;
};

export function SinEnvolturasEventCard({
  name,
  coverImageUrl,
  day,
  month,
  importLabel,
  importing,
  disabled,
  onImport,
}: Props) {
  const mediaCacheEpoch = useRemoteImageCacheEpoch();
  const sourceUri = coverImageUrl ? appendRemoteImageEpoch(coverImageUrl, mediaCacheEpoch) : null;

  return (
    <View style={styles.card}>
      <View style={styles.imageWrap}>
        {sourceUri ? (
          <AppImage
            source={{ uri: sourceUri }}
            style={styles.image}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={120}
          />
        ) : (
          <View style={[styles.image, styles.imagePlaceholder]} />
        )}
        <View style={styles.dateBadge}>
          <Text style={styles.dateDay}>{day}</Text>
          {month ? <Text style={styles.dateMonth}>{month}</Text> : null}
        </View>
      </View>
      <View style={styles.row}>
        <Text style={styles.name} numberOfLines={2}>
          {name}
        </Text>
        <Pressable
          onPress={onImport}
          disabled={disabled || importing}
          accessibilityRole="button"
          accessibilityLabel={importLabel}
          accessibilityState={{ disabled: disabled || importing, busy: importing }}
          style={({ pressed }) => [
            styles.importButton,
            pressed && styles.importPressed,
            (disabled || importing) && styles.importDisabled,
          ]}
        >
          {importing ? (
            <ActivityIndicator color={colors.neutral.onLime} size="small" />
          ) : (
            <Text style={styles.importLabel}>{importLabel}</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.neutral.disabled,
    borderRadius: 16,
    padding: 12,
    paddingBottom: 16,
  },
  imageWrap: {
    height: 148,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.background.elevated,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    backgroundColor: colors.background.elevated,
  },
  dateBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    minWidth: 44,
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: colors.background.primary,
    alignItems: 'center',
  },
  dateDay: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '400',
  },
  dateMonth: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
    paddingHorizontal: 4,
    paddingBottom: 2,
  },
  name: {
    flex: 1,
    color: colors.neutral.primary,
    fontFamily: fontFamilies.regular,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '400',
  },
  importButton: {
    backgroundColor: colors.accent[500],
    borderRadius: 18,
    height: 36,
    minWidth: 132,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  importPressed: {
    opacity: 0.9,
  },
  importDisabled: {
    opacity: 0.7,
  },
  importLabel: {
    color: colors.background.primary,
    fontFamily: fontFamilies.signikaMedium,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    letterSpacing: 0.4,
  },
});
