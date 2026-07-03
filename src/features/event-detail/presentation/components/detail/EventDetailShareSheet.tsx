import { EventDetailShareUrlRow } from './EventDetailShareUrlRow';
import { useEventDetailShareSheet } from '../../hooks/useEventDetailShareSheet';
import { images } from '@/src/assets';
import { useTranslation } from '@/src/i18n';
import { Button, CloseButton, SlideUpBottomModal, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

type Props = {
  visible: boolean;
  shareUrl: string;
  onClose: () => void;
  onShare: () => void;
};

const QR_SIZE = 208;
const QR_LOGO_SIZE = 44;

export const EventDetailShareSheet = memo(function EventDetailShareSheet({
  visible,
  shareUrl,
  onClose,
  onShare,
}: Props) {
  const { t } = useTranslation();
  const { onQrRef, onCopyLinkPress, onDownloadQrPress } = useEventDetailShareSheet({ shareUrl });

  return (
    <SlideUpBottomModal visible={visible} onRequestClose={onClose}>
      <CloseButton
        onPress={onClose}
        style={styles.closeBtn}
        accessibilityLabel={t('common.close')}
      />

      <Text style={styles.title}>{t('eventDetail.shareSheetTitle')}</Text>
      <Text style={styles.body}>{t('eventDetail.shareSheetBody')}</Text>

      <EventDetailShareUrlRow shareUrl={shareUrl} />

      <View style={styles.qrSection}>
        <View style={styles.qrWrap}>
          <QRCode
            value={shareUrl}
            size={QR_SIZE}
            logo={images.appIcon}
            logoSize={QR_LOGO_SIZE}
            logoBackgroundColor={colors.background.primary}
            getRef={onQrRef}
          />
        </View>

        <View style={styles.qrActions}>
          <Pressable
            onPress={onCopyLinkPress}
            hitSlop={12}
            style={({ pressed }) => [styles.iconAction, pressed && styles.iconActionPressed]}
            accessibilityRole="button"
            accessibilityLabel={t('eventDetail.shareSheetCopyLinkA11y')}
          >
            <Image source={images.common.copy} style={styles.copyIcon} resizeMode="contain" />
          </Pressable>

          <Pressable
            onPress={onDownloadQrPress}
            hitSlop={12}
            style={({ pressed }) => [styles.iconAction, pressed && styles.iconActionPressed]}
            accessibilityRole="button"
            accessibilityLabel={t('eventDetail.shareSheetDownloadQrA11y')}
          >
            <Ionicons name="download-outline" size={22} color={colors.neutral.primary} />
          </Pressable>
        </View>
      </View>

      <Button
        title={t('eventDetail.shareSheetShareAction')}
        onPress={onShare}
        accessibilityLabel={t('eventDetail.shareSheetShareAction')}
      />
    </SlideUpBottomModal>
  );
});

const styles = StyleSheet.create({
  closeBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
  },
  title: {
    color: colors.neutral.primary,
    fontSize: 28,
    lineHeight: 36,
    fontFamily: fontFamilies.medium,
    fontWeight: '500',
    marginTop: 50,
    marginBottom: 12,
  },
  body: {
    color: colors.neutral.primary,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '300',
    fontFamily: fontFamilies.signikaLight,
    marginBottom: 22,
  },
  qrSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  qrWrap: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.background.primary,
    marginBottom: 16,
  },
  qrActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  iconAction: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.background.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconActionPressed: {
    opacity: 0.55,
  },
  copyIcon: {
    width: 18,
    height: 18,
  },
});
