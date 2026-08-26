import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { getUserToastSnapshot, subscribeUserToast } from '@/src/ui/userToast';
import { useSyncExternalStore } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function LocalToastOverlay() {
  const insets = useSafeAreaInsets();
  const toast = useSyncExternalStore(
    subscribeUserToast,
    getUserToastSnapshot,
    getUserToastSnapshot,
  );

  if (!toast) {
    return null;
  }

  return (
    <View style={[styles.container, { top: insets.top + 8 }]} pointerEvents="box-none">
      <View style={styles.toast}>
        <Text style={styles.text} numberOfLines={2}>
          {toast.message}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 9999,
    elevation: 9999,
  },
  toast: {
    maxWidth: '92%',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: colors.background.elevated,
    borderWidth: 1,
    borderColor: colors.background.tertiary,
  },
  text: {
    color: colors.neutral.primary,
    fontSize: 16,
    lineHeight: 22,
    fontFamily: fontFamilies.signikaMedium,
    fontWeight: '500',
  },
});
