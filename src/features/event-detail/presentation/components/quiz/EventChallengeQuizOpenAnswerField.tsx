import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { StyleSheet, TextInput } from 'react-native';

export const OPEN_CHALLENGE_TEXT_ANSWER_MAX = 2000;

type Props = {
  value: string;
  placeholder: string;
  editable: boolean;
  onChangeText: (text: string) => void;
};

/** Free-text input for API `open` challenges (max 2000). */
export function EventChallengeQuizOpenAnswerField({
  value,
  placeholder,
  editable,
  onChangeText,
}: Props) {
  return (
    <TextInput
      value={value}
      onChangeText={(next) => onChangeText(next.slice(0, OPEN_CHALLENGE_TEXT_ANSWER_MAX))}
      placeholder={placeholder}
      placeholderTextColor={colors.neutral.secondary}
      selectionColor={colors.neutral.primary}
      editable={editable}
      multiline
      textAlignVertical="top"
      style={styles.input}
      maxLength={OPEN_CHALLENGE_TEXT_ANSWER_MAX}
      autoCorrect
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 120,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.neutral.disabled,
    backgroundColor: colors.background.secondary,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    lineHeight: 24,
    fontFamily: fontFamilies.regular,
    color: colors.neutral.primary,
  },
});
