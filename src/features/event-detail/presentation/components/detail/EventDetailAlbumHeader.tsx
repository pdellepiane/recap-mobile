import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  showExport: boolean;
  onAlbumPhotosExport?: () => void;
};

export const EventDetailAlbumHeader = memo(function EventDetailAlbumHeader({
  showExport,
  onAlbumPhotosExport,
}: Props) {
  const { t } = useTranslation();

  return (
    <View style={styles.titleRow}>
      <Text style={styles.sectionTitle}>{t('eventDetail.albumTitle')}</Text>
      {showExport ? (
        <Pressable
          style={styles.exportButton}
          onPress={onAlbumPhotosExport}
          accessibilityRole="button"
          accessibilityLabel={t('eventDetail.albumExportA11y')}
          hitSlop={8}
        >
          <Ionicons name="download-outline" size={22} color={colors.neutral.primary} />
        </Pressable>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitle: {
    flex: 1,
    color: colors.neutral.primary,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
    fontFamily: fontFamilies.signikaSemiBold,
  },
  exportButton: {
    padding: 2,
  },
});
