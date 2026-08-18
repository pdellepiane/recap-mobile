import { Button } from '@/src/ui';
import { colors } from '@/src/ui/colors';
import { fontFamilies } from '@/src/ui/typography';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  title: string;
  body: string;
  retryLabel: string;
  onRetry: () => void;
};

export function EventDetailCameraPreviewFallback({ title, body, retryLabel, onRetry }: Props) {
  return (
    <View style={styles.root}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
      <Button title={retryLabel} onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: colors.background.secondary,
  },
  title: {
    color: colors.neutral.primary,
    fontSize: 18,
    lineHeight: 26,
    fontFamily: fontFamilies.medium,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 8,
  },
  body: {
    color: colors.neutral.secondary,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fontFamilies.signikaLight,
    fontWeight: '300',
    textAlign: 'center',
    marginBottom: 20,
  },
});
