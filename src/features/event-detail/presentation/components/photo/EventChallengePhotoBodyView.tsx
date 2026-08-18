import { images } from '@/src/assets/images';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import type { ReactNode } from 'react';
import { Image, StyleSheet, Text, TextInput, View } from 'react-native';

const CARD_H = 511;
const ICON_TOP_W = 170;
const ICON_TOP_H = 120;
const CAMERA_ICON_OVERLAP = 80;

type Props = {
  kicker: string;
  title: string;
  titlePlaceholder?: string;
  titleAccessibilityLabel?: string;
  onTitleChange?: (text: string) => void;
  openCameraButton?: ReactNode;
};

export function EventChallengePhotoBodyView({
  kicker,
  title,
  titlePlaceholder,
  titleAccessibilityLabel,
  onTitleChange,
  openCameraButton,
}: Props) {
  return (
    <View style={styles.cardSection}>
      <View style={styles.cardWrap}>
        <View style={styles.card}>
          <Image
            source={images.eventDetail.challenges.challengePhotoCardBg}
            style={styles.cardBgImage}
            resizeMode="cover"
            accessibilityElementsHidden
          />

          <View style={styles.cardInner}>
            <Text style={styles.kicker}>{kicker}</Text>
            {onTitleChange ? (
              <TextInput
                value={title}
                onChangeText={onTitleChange}
                placeholder={titlePlaceholder}
                placeholderTextColor={colors.neutral.tertiary}
                multiline
                maxLength={180}
                selectionColor={colors.neutral.primary}
                accessibilityLabel={titleAccessibilityLabel}
                style={[styles.challengeTitle, styles.challengeTitleInput]}
              />
            ) : (
              <Text style={styles.challengeTitle}>{title}</Text>
            )}
            {openCameraButton}
          </View>
        </View>
        <Image
          source={images.eventDetail.challenges.photoCameraHero}
          style={styles.takePhotoIcon}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardSection: {
    flex: 1,
    justifyContent: 'center',
  },
  cardWrap: {
    width: '100%',
  },
  card: {
    width: '100%',
    height: CARD_H,
    borderRadius: 16,
    backgroundColor: colors.background.elevated,
    paddingTop: 80,
    overflow: 'hidden',
  },
  cardBgImage: {
    position: 'absolute',
    width: '80%',
    height: '90%',
  },
  cardInner: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 0,
    paddingBottom: 24,
  },
  kicker: {
    color: colors.accent[700],
    fontSize: 20,
    fontWeight: '400',
    lineHeight: 28,
    fontFamily: fontFamilies.signikaRegular,
    textAlign: 'center',
    marginBottom: 14,
  },
  challengeTitle: {
    color: colors.neutral.primary,
    fontSize: 28,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 36,
    fontFamily: fontFamilies.signikaRegular,
    paddingHorizontal: 4,
    marginBottom: 10,
  },
  challengeTitleInput: {
    padding: 0,
  },
  takePhotoIcon: {
    position: 'absolute',
    width: ICON_TOP_W,
    height: ICON_TOP_H,
    top: -CAMERA_ICON_OVERLAP,
    paddingLeft: 25,
    alignSelf: 'center',
    zIndex: 2,
  },
});
