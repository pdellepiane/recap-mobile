import { colors } from './colors';
import { fontFamilies } from './typography';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type LayoutChangeEvent,
} from 'react-native';

type InputFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  placeholderTextColor?: string;
  cursorColor?: string;
  selectionColor?: string;
  keyboardType?: KeyboardTypeOptions;
  returnKeyType?: 'done' | 'go' | 'next' | 'search' | 'send';
  onSubmitEditing?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onLayout?: (event: LayoutChangeEvent) => void;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoCorrect?: boolean;
  secureTextEntry?: boolean;
  editable?: boolean;
  error?: string;
  style?: object;
};

export function InputField({
  value,
  onChangeText,
  placeholder,
  placeholderTextColor = '#6b6b6b',
  cursorColor,
  selectionColor,
  keyboardType = 'default',
  returnKeyType,
  onSubmitEditing,
  onFocus,
  onBlur,
  onLayout,
  autoCapitalize = 'none',
  autoCorrect = false,
  secureTextEntry = false,
  editable = true,
  error,
  style,
}: InputFieldProps) {
  return (
    <View onLayout={onLayout}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={placeholderTextColor}
        cursorColor={cursorColor}
        selectionColor={selectionColor}
        keyboardType={keyboardType}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        onFocus={onFocus}
        onBlur={onBlur}
        blurOnSubmit
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        secureTextEntry={secureTextEntry}
        editable={editable}
        selectTextOnFocus={editable}
        style={[styles.input, !editable && styles.inputReadonly, error && styles.inputError, style]}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    fontFamily: fontFamilies.signikaLight,
    borderColor: colors.background.tertiary,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: colors.neutral.tertiary,
    marginBottom: 8,
  },
  inputReadonly: {
    opacity: 0.65,
    backgroundColor: colors.background.secondary,
  },
  inputError: {
    borderColor: '#e53935',
  },
  errorText: {
    color: '#e53935',
    fontSize: 14,
    marginBottom: 24,
  },
});
