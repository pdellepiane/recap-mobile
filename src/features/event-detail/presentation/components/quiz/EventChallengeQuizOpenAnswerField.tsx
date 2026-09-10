import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { useRef } from 'react';
import {
  InputAccessoryView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

export const OPEN_CHALLENGE_TEXT_ANSWER_MAX = 2000;
const KEYBOARD_ACCESSORY_ID = 'event-challenge-quiz-open-answer';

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
  const { t } = useTranslation();
  const inputRef = useRef<TextInput>(null);
  const keyboardDoneLabel = t('common.done');

  const onKeyboardDone = () => {
    inputRef.current?.blur();
  };

  return (
    <>
      <TextInput
        ref={inputRef}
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
        returnKeyType="done"
        returnKeyLabel={keyboardDoneLabel}
        submitBehavior="blurAndSubmit"
        onSubmitEditing={onKeyboardDone}
        inputAccessoryViewID={Platform.OS === 'ios' ? KEYBOARD_ACCESSORY_ID : undefined}
      />
      {Platform.OS === 'ios' ? (
        <InputAccessoryView nativeID={KEYBOARD_ACCESSORY_ID}>
          <View style={styles.keyboardAccessory}>
            <Pressable
              onPress={onKeyboardDone}
              style={({ pressed }) => [
                styles.keyboardAccessoryButton,
                pressed && styles.keyboardAccessoryPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={keyboardDoneLabel}
            >
              <Text style={styles.keyboardAccessoryText}>{keyboardDoneLabel}</Text>
            </Pressable>
          </View>
        </InputAccessoryView>
      ) : null}
    </>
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
  keyboardAccessory: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: colors.background.elevated,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.overlay.white22,
  },
  keyboardAccessoryButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  keyboardAccessoryPressed: {
    opacity: 0.75,
  },
  keyboardAccessoryText: {
    color: colors.accent[500],
    fontSize: 16,
    lineHeight: 24,
    fontFamily: fontFamilies.signikaSemiBold,
    fontWeight: '600',
  },
});
