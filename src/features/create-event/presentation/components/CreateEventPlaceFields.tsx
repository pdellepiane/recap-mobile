import { CreateEventMap } from './CreateEventMap';
import type { PlaceSuggestion } from '@/src/features/create-event/data/searchPlaces';
import { useTranslation } from '@/src/i18n';
import { colors, InputField } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import type { RefObject } from 'react';
import {
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';

type Props = {
  query: string;
  onChangeQuery: (value: string) => void;
  suggestions: readonly PlaceSuggestion[];
  onSelectSuggestion: (item: PlaceSuggestion) => void;
  latitude: number | null;
  longitude: number | null;
  showInputBorder: boolean;
  keyboardHeight: number;
  scrollRef: RefObject<ScrollView | null>;
  onInputFocus: () => void;
  onInputBlur: () => void;
  onInputLayout: (event: LayoutChangeEvent) => void;
  compact?: boolean;
};

export function CreateEventPlaceFields({
  query,
  onChangeQuery,
  suggestions,
  onSelectSuggestion,
  latitude,
  longitude,
  showInputBorder,
  keyboardHeight,
  scrollRef,
  onInputFocus,
  onInputBlur,
  onInputLayout,
  compact = false,
}: Props) {
  const { t } = useTranslation();

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.scroll}
      keyboardShouldPersistTaps="always"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={keyboardHeight > 0 ? { paddingBottom: keyboardHeight } : undefined}
    >
      <CreateEventMap
        latitude={latitude}
        longitude={longitude}
        style={compact ? styles.compactMap : undefined}
      />
      <InputField
        value={query}
        onChangeText={onChangeQuery}
        placeholder={t('createEvent.placePlaceholder')}
        cursorColor={colors.accent[500]}
        selectionColor={colors.accent[500]}
        autoCorrect={false}
        returnKeyType="done"
        onSubmitEditing={Keyboard.dismiss}
        onFocus={onInputFocus}
        onBlur={onInputBlur}
        onLayout={onInputLayout}
        style={[styles.input, showInputBorder && styles.inputActive]}
      />
      {suggestions.length > 0 ? (
        <View style={styles.suggestions}>
          {suggestions.map((item, index) => (
            <Pressable
              key={item.placeId}
              onPress={() => onSelectSuggestion(item)}
              style={[
                styles.suggestion,
                index < suggestions.length - 1 && styles.suggestionDivider,
              ]}
            >
              <Text style={styles.primary}>{item.primaryText}</Text>
              {item.secondaryText ? (
                <Text style={styles.secondary}>{item.secondaryText}</Text>
              ) : null}
            </Pressable>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  compactMap: {
    marginTop: 0,
  },
  input: {
    marginTop: 32,
    marginBottom: 0,
  },
  inputActive: {
    borderColor: colors.neutral.primary,
    color: colors.neutral.primary,
  },
  suggestions: {
    marginTop: 18,
  },
  suggestion: {
    paddingVertical: 14,
  },
  suggestionDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.neutral.tertiary,
  },
  primary: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaSemiBold,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
  },
  secondary: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaLight,
    fontSize: 14,
    fontWeight: '300',
    lineHeight: 20,
    marginTop: 2,
  },
});
