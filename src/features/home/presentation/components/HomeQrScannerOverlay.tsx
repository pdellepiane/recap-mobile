import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

const SCAN_FRAME_SIZE = 228;
const CORNER_SIZE = 42;
const CORNER_STROKE = 5;
const CORNER_RADIUS = 14;

type Props = {
  title: string;
  body: string;
};

function ScanCorner({ style }: { style: object }) {
  return <View style={[styles.corner, style]} />;
}

export const HomeQrScannerOverlay = memo(function HomeQrScannerOverlay({ title, body }: Props) {
  return (
    <View style={styles.root} pointerEvents="none">
      <View style={styles.copyBlock}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.body}>{body}</Text>
      </View>
      <View style={styles.scanFrame}>
        <ScanCorner style={styles.cornerTopLeft} />
        <ScanCorner style={styles.cornerTopRight} />
        <ScanCorner style={styles.cornerBottomLeft} />
        <ScanCorner style={styles.cornerBottomRight} />
      </View>
    </View>
  );
});

const cornerBase = {
  position: 'absolute' as const,
  width: CORNER_SIZE,
  height: CORNER_SIZE,
  borderColor: colors.accent[500],
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 28,
  },
  scanFrame: {
    width: SCAN_FRAME_SIZE,
    height: SCAN_FRAME_SIZE,
  },
  corner: {
    ...cornerBase,
  },
  cornerTopLeft: {
    top: 0,
    left: 0,
    borderTopWidth: CORNER_STROKE,
    borderLeftWidth: CORNER_STROKE,
    borderTopLeftRadius: CORNER_RADIUS,
  },
  cornerTopRight: {
    top: 0,
    right: 0,
    borderTopWidth: CORNER_STROKE,
    borderRightWidth: CORNER_STROKE,
    borderTopRightRadius: CORNER_RADIUS,
  },
  cornerBottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: CORNER_STROKE,
    borderLeftWidth: CORNER_STROKE,
    borderBottomLeftRadius: CORNER_RADIUS,
  },
  cornerBottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: CORNER_STROKE,
    borderRightWidth: CORNER_STROKE,
    borderBottomRightRadius: CORNER_RADIUS,
  },
  copyBlock: {
    position: 'absolute',
    top: 92,
    left: 24,
    right: 24,
    alignItems: 'center',
  },
  title: {
    color: colors.neutral.primary,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '400',
    fontFamily: fontFamilies.signikaRegular,
    marginBottom: 8,
  },
  body: {
    color: colors.overlay.white65,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    fontFamily: fontFamilies.regular,
  },
});
