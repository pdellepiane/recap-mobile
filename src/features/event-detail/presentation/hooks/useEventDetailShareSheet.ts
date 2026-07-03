import * as Clipboard from 'expo-clipboard';
import { cacheDirectory, EncodingType, writeAsStringAsync } from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library';
import { useCallback, useRef } from 'react';
import { Platform } from 'react-native';
import type QRCode from 'react-native-qrcode-svg';
import { useTranslation } from '@/src/i18n';
import { showShortUserMessage } from '@/src/ui';

type QrCodeRef = {
  toDataURL: (callback: (dataURL: string) => void) => void;
};

type Params = {
  shareUrl: string;
};

const IOS_QR_EXPORT_DELAY_MS = 300;

export function useEventDetailShareSheet({ shareUrl }: Params) {
  const { t } = useTranslation();
  const qrRef = useRef<QrCodeRef | null>(null);

  const onQrRef = useCallback((ref: QRCode | null) => {
    qrRef.current = ref;
  }, []);

  const onCopyLinkPress = useCallback(async () => {
    const trimmed = shareUrl.trim();
    if (!trimmed) {
      return;
    }
    await Clipboard.setStringAsync(trimmed);
    showShortUserMessage(t('eventDetail.shareSheetCopySuccess'));
  }, [shareUrl, t]);

  const onDownloadQrPress = useCallback(async () => {
    const ref = qrRef.current;
    if (!ref) {
      showShortUserMessage(t('eventDetail.shareSheetDownloadError'));
      return;
    }

    const exportQr = () =>
      new Promise<string>((resolve, reject) => {
        try {
          ref.toDataURL((dataURL) => {
            if (!dataURL) {
              reject(new Error('empty_qr'));
              return;
            }
            resolve(dataURL);
          });
        } catch (error) {
          reject(error);
        }
      });

    try {
      if (Platform.OS === 'ios') {
        await new Promise((resolve) => setTimeout(resolve, IOS_QR_EXPORT_DELAY_MS));
      }

      const permission = await MediaLibrary.requestPermissionsAsync();
      if (!permission.granted) {
        showShortUserMessage(t('eventDetail.shareSheetMediaPermissionDenied'));
        return;
      }

      const base64 = await exportQr();
      const fileUri = `${cacheDirectory}event-share-qr-${Date.now()}.png`;
      await writeAsStringAsync(fileUri, base64, { encoding: EncodingType.Base64 });
      await MediaLibrary.saveToLibraryAsync(fileUri);
      showShortUserMessage(t('eventDetail.shareSheetDownloadSuccess'));
    } catch {
      showShortUserMessage(t('eventDetail.shareSheetDownloadError'));
    }
  }, [t]);

  return {
    onQrRef,
    onCopyLinkPress,
    onDownloadQrPress,
  };
}
