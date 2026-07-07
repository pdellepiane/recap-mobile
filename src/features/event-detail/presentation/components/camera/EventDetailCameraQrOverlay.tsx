import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

const SCAN_FRAME_SIZE = 248;
const CORNER_SIZE = 44;
const CORNER_STROKE = 5;
const CORNER_RADIUS = 18;

type Props = {
  title: string;
  body: string;
};

type CornerProps = {
  style: object;
};

function ScanCorner({ style }: CornerProps) {
  return <View style={[styles.corner, style]} />;
}

export const EventDetailCameraQrOverlay = memo(function EventDetailCameraQrOverlay({
  title,
  body,
}: Props) {
  return (
    <View style={styles.root} pointerEvents="none">
      <View style={styles.scanFrame}>
        <ScanCorner style={styles.cornerTopLeft} />
        <ScanCorner style={styles.cornerTopRight} />
        <ScanCorner style={styles.cornerBottomLeft} />
        <ScanCorner style={styles.cornerBottomRight} />
      </View>
      <View style={styles.copyBlock}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.body}>{body}</Text>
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
    left: 24,
    right: 24,
    bottom: 88,
    alignItems: 'center',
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
  },
});
