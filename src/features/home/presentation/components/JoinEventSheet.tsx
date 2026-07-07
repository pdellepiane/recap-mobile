import { JoinEventOptionCard } from './JoinEventOptionCard';
import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { CloseButton, SlideUpBottomModal, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

type Props = {
  visible: boolean;
  onClose: () => void;
  onScanQrPress: () => void;
  onEnterCodePress: () => void;
};

export const JoinEventSheet = memo(function JoinEventSheet({
  visible,
  onClose,
  onScanQrPress,
  onEnterCodePress,
}: Props) {
  const { t } = useTranslation();

  return (
    <SlideUpBottomModal visible={visible} onRequestClose={onClose}>
      <CloseButton
        onPress={onClose}
        style={styles.closeBtn}
        accessibilityLabel={t('common.close')}
      />

      <View style={styles.heroIconWrap}>
        <Image
          source={images.homeBanner.state3.emojiParty}
          style={styles.heroIcon}
          resizeMode="contain"
        />
      </View>

      <Text style={styles.title}>{t('home.joinEventTitle')}</Text>
      <Text style={styles.subtitle}>{t('home.joinEventSubtitle')}</Text>

      <JoinEventOptionCard
        icon={<Ionicons name="qr-code-outline" size={28} color={colors.accent[500]} />}
        title={t('home.joinEventScanQrTitle')}
        body={t('home.joinEventScanQrBody')}
        onPress={onScanQrPress}
      />
      <JoinEventOptionCard
        icon={<Ionicons name="keypad-outline" size={28} color={colors.accent[500]} />}
        title={t('home.joinEventCodeTitle')}
        body={t('home.joinEventCodeBody')}
        onPress={onEnterCodePress}
      />
    </SlideUpBottomModal>
  );
});

const styles = StyleSheet.create({
  closeBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 2,
  },
  heroIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.background.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  heroIcon: {
    width: 40,
    height: 40,
  },
  title: {
    color: colors.neutral.primary,
    fontSize: 28,
    lineHeight: 36,
    fontFamily: fontFamilies.medium,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    color: colors.neutral.secondary,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '300',
    fontFamily: fontFamilies.signikaLight,
    textAlign: 'center',
    marginBottom: 20,
  },
});
