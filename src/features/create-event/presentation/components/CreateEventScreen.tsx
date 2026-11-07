import { useTranslation } from '@/src/i18n';
import { BackButton, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import type { ReactElement, ReactNode } from 'react';
import {
  Keyboard,
  Pressable,
  RefreshControlProps,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Props = {
  title: string;
  children: ReactNode;
  footer: ReactNode;
  /** Scrolls the body and keeps the footer fixed. Needed on short screens. */
  scroll?: boolean;
  refreshControl?: ReactElement;
};

export function CreateEventScreen({
  title,
  children,
  footer,
  scroll = false,
  refreshControl,
}: Props) {
  const { t } = useTranslation();
  const header = (
    <>
      <BackButton accessibilityLabel={t('common.back')} />
      <Text style={styles.title}>{title}</Text>
    </>
  );
  const body = scroll ? (
    <ScrollView
      style={styles.body}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      refreshControl={refreshControl as ReactElement<RefreshControlProps>}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={styles.body}>{children}</View>
  );
  const footerView = <View style={styles.footer}>{footer}</View>;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {scroll ? (
        <View style={styles.screen}>
          {header}
          {body}
          {footerView}
        </View>
      ) : (
        <Pressable style={styles.screen} onPress={Keyboard.dismiss} accessible={false}>
          {header}
          {body}
          {footerView}
        </Pressable>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background.primary,
    paddingHorizontal: 30,
  },
  screen: {
    flex: 1,
    minHeight: 0,
  },
  title: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.semiBold,
    fontSize: 36,
    lineHeight: 44,
    fontWeight: '600',
    marginBottom: 48,
    marginTop: 24,
  },
  body: {
    flex: 1,
    minHeight: 0,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 8,
  },
  footer: {
    paddingTop: 12,
    paddingBottom: 8,
  },
});
