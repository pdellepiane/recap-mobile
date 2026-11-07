import { CreateEventActions } from '../components/CreateEventActions';
import { CreateEventScreen } from '../components/CreateEventScreen';
import { useCreateEventCoverScreen } from '../hooks/useCreateEventCoverScreen';
import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { AppImage, Button, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

export function CreateEventCoverScreenPage() {
  const { t } = useTranslation();
  const screen = useCreateEventCoverScreen();
  const hasCover = screen.coverUri != null;
  const [dropSize, setDropSize] = useState({ width: 0, height: 0 });

  return (
    <CreateEventScreen
      scroll
      title={hasCover ? t('createEvent.coverReadyTitle') : t('createEvent.coverTitle')}
      footer={
        <CreateEventActions
          canContinue={screen.canContinue}
          onContinue={screen.onContinue}
          onSkip={screen.onSkip}
        />
      }
    >
      {hasCover ? (
        <View style={styles.preview}>
          <AppImage
            source={{ uri: screen.coverUri ?? undefined }}
            style={styles.image}
            contentFit="cover"
          />
          <Pressable
            onPress={() => {
              void screen.onUpload();
            }}
            accessibilityRole="button"
            accessibilityLabel={t('createEvent.coverEdit')}
            style={styles.edit}
          >
            <Image source={images.common.edit} style={styles.editIcon} resizeMode="contain" />
          </Pressable>
        </View>
      ) : (
        <View
          style={styles.drop}
          onLayout={(event) => {
            const { width, height } = event.nativeEvent.layout;
            setDropSize((current) =>
              current.width === width && current.height === height ? current : { width, height },
            );
          }}
        >
          {dropSize.width > 0 ? (
            <Svg
              width={dropSize.width}
              height={dropSize.height}
              style={styles.dash}
              pointerEvents="none"
            >
              <Rect
                x={1}
                y={1}
                width={dropSize.width - 2}
                height={dropSize.height - 2}
                rx={32}
                ry={32}
                fill="none"
                stroke={colors.neutral.secondary}
                strokeWidth={1.5}
                strokeDasharray="10 10"
              />
            </Svg>
          ) : null}
          <View style={styles.iconFrame}>
            <Ionicons name="image-outline" size={40} color={colors.neutral.primary} />
          </View>
          <Text style={styles.hint}>{t('createEvent.coverHint')}</Text>
          <Button
            onPress={() => {
              void screen.onUpload();
            }}
            leftIcon={
              <Image source={images.common.upload} style={styles.uploadIcon} resizeMode="contain" />
            }
            accessibilityLabel={t('createEvent.coverUpload')}
            style={styles.upload}
            title={t('createEvent.coverUpload')}
          />
        </View>
      )}
    </CreateEventScreen>
  );
}

const styles = StyleSheet.create({
  drop: {
    flex: 1,
    maxHeight: 360,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
    paddingHorizontal: 24,
    paddingVertical: 36,
    marginTop: 30,
    backgroundColor: colors.background.tertiary,
  },
  dash: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  iconFrame: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: colors.neutral.disabled,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '400',
    textAlign: 'center',
  },
  upload: {
    paddingHorizontal: 22,
    height: 64,
  },
  uploadIcon: {
    width: 16,
    height: 16,
  },
  preview: {
    marginTop: 30,
    borderRadius: 32,
    overflow: 'hidden',
    height: 360,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  edit: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.background.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editIcon: {
    width: 20,
    height: 20,
    tintColor: colors.neutral.primary,
  },
});
