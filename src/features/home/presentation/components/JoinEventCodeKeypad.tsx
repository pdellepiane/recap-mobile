import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type KeyDef = {
  id: string;
  digit?: string;
  letters?: string;
  symbol?: string;
  delete?: boolean;
  disabled?: boolean;
};

const ROWS: KeyDef[][] = [
  [
    { id: '1', digit: '1' },
    { id: '2', digit: '2', letters: 'ABC' },
    { id: '3', digit: '3', letters: 'DEF' },
  ],
  [
    { id: '4', digit: '4', letters: 'GHI' },
    { id: '5', digit: '5', letters: 'JKL' },
    { id: '6', digit: '6', letters: 'MNO' },
  ],
  [
    { id: '7', digit: '7', letters: 'PQRS' },
    { id: '8', digit: '8', letters: 'TUV' },
    { id: '9', digit: '9', letters: 'WXYZ' },
  ],
  [
    { id: 'symbol', symbol: '+ ∗ #', disabled: true },
    { id: '0', digit: '0' },
    { id: 'delete', delete: true },
  ],
];

type Props = {
  deleteLabel: string;
  onPressKey: (key: string) => void;
  onDelete: () => void;
};

export function JoinEventCodeKeypad({ deleteLabel, onPressKey, onDelete }: Props) {
  return (
    <View style={styles.pad}>
      {ROWS.map((row) => (
        <View key={row.map((key) => key.id).join('-')} style={styles.row}>
          {row.map((key) => (
            <Pressable
              key={key.id}
              disabled={key.disabled}
              onPress={key.delete ? onDelete : () => onPressKey(key.id)}
              accessibilityRole="button"
              accessibilityLabel={key.delete ? deleteLabel : (key.digit ?? key.symbol)}
              style={({ pressed }) => [
                styles.key,
                key.disabled && styles.keyDisabled,
                pressed && !key.disabled && styles.pressed,
              ]}
            >
              {key.delete ? (
                <Ionicons name="backspace-outline" size={26} color={colors.neutral.primary} />
              ) : key.symbol ? (
                <Text style={styles.symbol}>{key.symbol}</Text>
              ) : (
                <View style={styles.labelStack}>
                  <Text style={styles.digit}>{key.digit}</Text>
                  {key.letters ? <Text style={styles.letters}>{key.letters}</Text> : <View style={styles.lettersSpacer} />}
                </View>
              )}
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pad: {
    paddingHorizontal: 6,
    paddingTop: 8,
    paddingBottom: 10,
    gap: 7,
    backgroundColor: colors.background.primary,
  },
  row: {
    flexDirection: 'row',
    gap: 7,
  },
  key: {
    flex: 1,
    height: 54,
    borderRadius: 8,
    backgroundColor: colors.background.elevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyDisabled: {
    backgroundColor: colors.background.secondary,
  },
  labelStack: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  digit: {
    color: colors.neutral.primary,
    fontSize: 25,
    lineHeight: 28,
    fontFamily: fontFamilies.signikaRegular,
  },
  letters: {
    color: colors.neutral.secondary,
    fontSize: 10,
    lineHeight: 12,
    letterSpacing: 1,
    fontFamily: fontFamilies.signikaRegular,
    marginTop: -1,
  },
  lettersSpacer: {
    height: 12,
  },
  symbol: {
    color: colors.neutral.secondary,
    fontSize: 16,
    lineHeight: 20,
    fontFamily: fontFamilies.signikaRegular,
  },
  pressed: {
    opacity: 0.72,
  },
});
