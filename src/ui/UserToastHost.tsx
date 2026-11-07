import { colors } from './colors';
import { fontFamilies } from './typography';
import {
  getUserToastSnapshot,
  subscribeUserToast,
  type UserToastSurface,
  type UserToastVariant,
} from './userToast';
import { images } from '@/src/assets/images';
import { useSyncExternalStore } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const TOAST_TOP_GAP = 8;

type Props = {
  /** Match {@link showUserToast} `surface` so modal screens do not double-render with root. */
  surface?: UserToastSurface;
};

function toastStyles(variant: UserToastVariant) {
  if (variant === 'banner') {
    return {
      toast: styles.bannerToast,
      message: styles.bannerMessage,
      showCheck: 'badge' as const,
    };
  }
  if (variant === 'success') {
    return {
      toast: styles.successToast,
      message: styles.successMessage,
      showCheck: true as const,
    };
  }
  return {
    toast: styles.defaultToast,
    message: styles.defaultMessage,
    showCheck: false as const,
  };
}

/**
 * Toast overlay. App root uses default `root`; modal routes use `local` via {@link LocalToastOverlay}.
 */
export function UserToastHost({ surface = 'root' }: Props) {
  const insets = useSafeAreaInsets();
  const toast = useSyncExternalStore(
    subscribeUserToast,
    getUserToastSnapshot,
    getUserToastSnapshot,
  );

  if (!toast || toast.surface !== surface) {
    return null;
  }

  const { toast: toastStyle, message: messageStyle, showCheck } = toastStyles(toast.variant);

  return (
    <View
      style={[styles.host, { paddingTop: insets.top + TOAST_TOP_GAP }]}
      pointerEvents="box-none"
    >
      <View style={toastStyle}>
        {showCheck === 'badge' ? (
          <View style={styles.checkBadge}>
            <Image
              source={images.common.check}
              style={styles.checkBadgeIcon}
              resizeMode="contain"
              accessibilityElementsHidden
            />
          </View>
        ) : showCheck ? (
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
  bannerToast: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    marginHorizontal: 16,
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 22,
    backgroundColor: colors.createEvent.savedBanner,
  },
  bannerMessage: {
    flex: 1,
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaMedium,
    fontSize: 16,
    lineHeight: 22,
  },
  checkBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.createEvent.savedBannerCheck,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBadgeIcon: {
    width: 16,
    height: 16,
    tintColor: colors.neutral.primary,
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
