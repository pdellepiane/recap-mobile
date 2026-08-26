import { colors } from './colors';
import { fontFamilies } from './typography';
import { getUserToastSnapshot, subscribeUserToast, type UserToastVariant } from './userToast';
import { images } from '@/src/assets/images';
import { useSyncExternalStore } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const TOAST_TOP_GAP = 8;

function toastStyles(variant: UserToastVariant) {
  if (variant === 'success') {
    return {
      toast: styles.successToast,
      message: styles.successMessage,
      showCheck: true,
    };
  }
  return {
    toast: styles.defaultToast,
    message: styles.defaultMessage,
    showCheck: false,
  };
}

/**
 * Global toast overlay — mount inside the event stack layout (above modals).
 */
export function UserToastHost() {
  const insets = useSafeAreaInsets();
  const toast = useSyncExternalStore(
    subscribeUserToast,
    getUserToastSnapshot,
    getUserToastSnapshot,
  );

  if (!toast) {
    return null;
  }

  const { toast: toastStyle, message: messageStyle, showCheck } = toastStyles(toast.variant);

  return (
    <View
      style={[styles.host, { paddingTop: insets.top + TOAST_TOP_GAP }]}
      pointerEvents="box-none"
    >
      <View style={toastStyle}>
        {showCheck ? (
          <Image
            source={images.common.check}
            style={styles.checkIcon}
            resizeMode="contain"
            accessibilityElementsHidden
          />
        ) : null}
        <Text style={messageStyle} numberOfLines={2}>
          {toast.message}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-start',
    alignItems: 'center',
    zIndex: 9999,
    elevation: 9999,
  },
  successToast: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 10,
    maxWidth: '92%',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 24,
    backgroundColor: colors.accent[500],
    borderWidth: 1,
    borderColor: colors.accent[200],
  },
  defaultToast: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 10,
    maxWidth: '92%',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: colors.background.elevated,
    borderWidth: 1,
    borderColor: colors.background.tertiary,
  },
  checkIcon: {
    width: 18,
    height: 18,
    tintColor: colors.neutral.onLime,
  },
  successMessage: {
    flexShrink: 1,
    color: colors.neutral.onLime,
    fontFamily: fontFamilies.signikaMedium,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '500',
  },
  defaultMessage: {
    flexShrink: 1,
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaMedium,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '500',
  },
});
