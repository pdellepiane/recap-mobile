import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { StyleSheet, Text, TextInput, View } from 'react-native';

type Props = {
  chars: string[];
  value: string;
  hasError: boolean;
  activeIndex: number;
  editable: boolean;
  onChangeText: (value: string) => void;
};

export function JoinEventCodeCharInputs({
  chars,
  value,
  hasError,
  activeIndex,
  editable,
  onChangeText,
}: Props) {
  return (
    <View style={styles.row}>
      {chars.map((char, index) => {
        const isActive = activeIndex === index;
        return (
          <View
            key={index}
            style={[styles.cell, isActive && styles.cellActive, hasError && styles.cellInvalid]}
          >
            <Text style={[styles.char, hasError && styles.charInvalid]}>{char}</Text>
          </View>
        );
      })}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        editable={editable}
        autoFocus
        autoCapitalize="characters"
        autoCorrect={false}
        spellCheck={false}
        keyboardType="default"
        caretHidden
        contextMenuHidden={false}
        textContentType="none"
        importantForAutofill="no"
        autoComplete="off"
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
  },
  input: {
    ...StyleSheet.absoluteFillObject,
    color: 'transparent',
    fontSize: 24,
  },
  cell: {
    flex: 1,
    height: 56,
    borderWidth: 1.5,
    borderColor: colors.neutral.disabled,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.transparent.white,
  },
  cellActive: {
    borderColor: colors.accent[500],
  },
  cellInvalid: {
    borderColor: colors.states.error,
  },
  char: {
    color: colors.neutral.primary,
    fontSize: 24,
    lineHeight: 28,
    fontFamily: fontFamilies.signikaMedium,
  },
  charInvalid: {
    color: colors.states.error,
  },
});
