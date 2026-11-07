import type { EventHostFace } from '../../../data/eventDetailDerived';
import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { AppImage, Button, colors, HostInitialsAvatar } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { memo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

const AVATAR_SIZE = 40;
const AVATAR_OVERLAP = 12;
const AVATAR_RING = 2;
const MAX_FACES = 2;

type Props = {
  hostsLine: string;
  hostFaces?: EventHostFace[];
  onEdit?: () => void;
};

export const EventDetailOverviewCreatorsRow = memo(function EventDetailOverviewCreatorsRow({
  hostsLine,
  hostFaces = [],
  onEdit,
}: Props) {
  const { t } = useTranslation();
  const faces = hostFaces.slice(0, MAX_FACES);
  const names = hostsLine.trim();
  if (faces.length === 0 && !names) {
    return null;
  }

  return (
    <View style={styles.pill}>
      <View style={styles.avatars}>
        {faces.map((face, index) => (
          <View
            key={face.id}
            style={[
              styles.avatarWrap,
              index > 0 ? styles.avatarOverlap : null,
              { zIndex: faces.length - index },
            ]}
          >
            {face.avatarUrl ? (
              <AppImage
                source={{ uri: face.avatarUrl }}
                style={styles.avatarImage}
                contentFit="cover"
                cachePolicy="memory-disk"
              />
            ) : (
              <HostInitialsAvatar fullName={face.name} colorIndex={index} size={AVATAR_SIZE} />
            )}
          </View>
        ))}
      </View>
      <View style={styles.copy}>
        <Text style={styles.label}>{t('eventDetail.hostsLabel')}</Text>
        {names ? (
          <Text style={styles.names} numberOfLines={1}>
            {names}
          </Text>
        ) : null}
      </View>
      {onEdit ? (
        <Button onPress={onEdit} accessibilityLabel={t('eventDetail.edit')} style={styles.edit}>
          <Image source={images.common.edit} style={styles.editIcon} resizeMode="contain" />
        </Button>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 80,
    padding: 16,
    backgroundColor: colors.background.elevated,
    borderRadius: 32,
    marginBottom: 40,
    gap: 16,
  },
  avatars: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarWrap: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    borderWidth: AVATAR_RING,
    borderColor: colors.background.elevated,
    overflow: 'hidden',
    backgroundColor: colors.background.elevated,
  },
  avatarOverlap: {
    marginLeft: -AVATAR_OVERLAP,
  },
  avatarImage: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  label: {
    color: colors.neutral.lightest,
    fontSize: 12,
    lineHeight: 16,
    fontFamily: fontFamilies.signikaLight,
    fontWeight: '300',
  },
  names: {
    color: colors.neutral.lightest,
    fontSize: 20,
    lineHeight: 28,
    fontFamily: fontFamilies.signikaRegular,
    fontWeight: '400',
  },
  edit: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: colors.accent[500],
    backgroundColor: colors.transparent.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editIcon: {
    width: 20,
    height: 20,
    tintColor: colors.accent[500],
  },
});
