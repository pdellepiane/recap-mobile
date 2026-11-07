import type { EventHostManageRow } from '../../../data/eventHosts';
import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { AppImage, colors, HostInitialsAvatar } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { memo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  row: EventHostManageRow;
  colorIndex: number;
  onRemove?: (row: EventHostManageRow) => void;
};

export const EventDetailHostsRow = memo(function EventDetailHostsRow({
  row,
  colorIndex,
  onRemove,
}: Props) {
  const { t } = useTranslation();

  return (
    <View style={styles.row}>
      {row.avatarUrl ? (
        <AppImage
          source={{ uri: row.avatarUrl }}
          style={styles.avatar}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
      ) : (
        <HostInitialsAvatar fullName={row.name} colorIndex={colorIndex} size={40} />
      )}
      <Text style={styles.name} numberOfLines={1}>
        {row.name}
      </Text>
      {row.role === 'admin' ? (
        <Text style={styles.admin}>{t('eventDetail.hostsAdmin')}</Text>
      ) : (
        <View style={styles.actions}>
          {row.role === 'pending' ? (
            <View style={styles.pendingChip}>
              <Text style={styles.pendingText}>{t('eventDetail.hostsPending')}</Text>
            </View>
          ) : null}
          {onRemove ? (
            <Pressable
              onPress={() => onRemove(row)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={t('eventDetail.hostsRemoveA11y', { name: row.name })}
              style={({ pressed }) => [styles.remove, pressed && styles.pressed]}
            >
              <Image source={images.common.remove} style={styles.removeIcon} resizeMode="contain" />
            </Pressable>
          ) : null}
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: colors.background.elevated,
  },
  name: {
    flex: 1,
    marginLeft: 12,
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
  },
  admin: {
    color: colors.neutral.tertiary,
    fontFamily: fontFamilies.signikaLight,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '300',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pendingChip: {
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.states.warning,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendingText: {
    color: colors.states.warning,
    fontFamily: fontFamilies.signikaLight,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '300',
  },
  remove: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeIcon: {
    width: 18,
    height: 18,
    tintColor: colors.accent[500],
  },
  pressed: {
    opacity: 0.7,
  },
});
