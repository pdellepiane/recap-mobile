import type { MutableRefObject } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { colors } from '@/src/ui';

type Props = {
  chars: string[];
  inputRefs: MutableRefObject<(TextInput | null)[]>;
  hasError: boolean;
  isComplete: boolean;
  focusedIndex: number;
  onUpdateChar: (index: number, text: string) => void;
  onHandleKeyPress: (index: number, key: string) => void;
  onFocusInput: (index: number) => void;
};

export function JoinEventCodeCharInputs({
  chars,
  inputRefs,
  hasError,
  isComplete,
  focusedIndex,
  onUpdateChar,
  onHandleKeyPress,
  onFocusInput,
}: Props) {
  return (
    <View style={styles.row}>
      {chars.map((char, index) => {
        const isFocused = focusedIndex === index;
        return (
          <TextInput
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el;
            }}
            value={char}
            onChangeText={(text) => onUpdateChar(index, text)}
            onKeyPress={({ nativeEvent }) => onHandleKeyPress(index, nativeEvent.key)}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={6}
            style={[
              styles.cell,
              isFocused && styles.cellFocused,
              hasError && styles.cellInvalid,
              isComplete && !hasError && styles.cellValid,
            ]}
            selectTextOnFocus
            onFocus={() => onFocusInput(index)}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 28,
  },
  cell: {
    flex: 1,
    aspectRatio: 0.82,
    borderWidth: 1.5,
    borderColor: colors.background.elevated,
    borderRadius: 14,
    backgroundColor: colors.background.secondary,
    color: colors.neutral.primary,
    fontSize: 22,
    fontWeight: '600',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  cellFocused: {
    borderColor: colors.accent[500],
  },
  cellInvalid: {
    borderColor: colors.states.error,
    color: colors.states.error,
  },
  cellValid: {
    borderColor: colors.accent[500],
  },
});
