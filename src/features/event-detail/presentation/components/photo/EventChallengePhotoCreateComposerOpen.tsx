import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import type { RefObject } from 'react';
import {
  Image,
  InputAccessoryView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const LIME = colors.accent[500];
const PLUS_DISABLED = colors.quizCreate.plusDisabled;
const PHOTO_ICON_TINT = colors.accent[500];
const KEYBOARD_ACCESSORY_ID = 'event-challenge-photo-create-prompt';

type Props = {
  inputRef: RefObject<TextInput | null>;
  draft: string;
  setDraft: (text: string) => void;
  canCommitDraft: boolean;
  onCommit: () => void;
};

export function EventChallengePhotoCreateComposerOpen({
  inputRef,
  draft,
  setDraft,
  canCommitDraft,
  onCommit,
}: Props) {
  const { t } = useTranslation();
  const keyboardSubmitLabel = t('eventDetail.createPhotoKeyboardSubmit');

  const onKeyboardSubmit = () => {
    if (!canCommitDraft) {
      return;
    }
    onCommit();
  };

  return (
    <View style={styles.composerOpen}>
      <View style={styles.composerOpenRow}>
        <View style={styles.composerLeft}>
          <View style={styles.composerLabelRow}>
            <Image
              source={images.eventDetail.challenges.photoLabelIcon}
              style={styles.composerPhotoIcon}
              resizeMode="contain"
              tintColor={PHOTO_ICON_TINT}
              accessibilityElementsHidden
            />
            <Text style={styles.composerLabel}>{t('eventDetail.createPhotoNewPromptLabel')}</Text>
          </View>
          <TextInput
            ref={inputRef}
            value={draft}
            onChangeText={setDraft}
            style={styles.composerInput}
            placeholderTextColor={colors.neutral.tertiary}
            autoFocus
            multiline
            maxLength={180}
            selectionColor={colors.neutral.primary}
            returnKeyType="done"
            returnKeyLabel={keyboardSubmitLabel}
            submitBehavior="blurAndSubmit"
            enablesReturnKeyAutomatically
            onSubmitEditing={onKeyboardSubmit}
            inputAccessoryViewID={Platform.OS === 'ios' ? KEYBOARD_ACCESSORY_ID : undefined}
          />
        </View>
        <Pressable
          onPress={onCommit}
          disabled={!canCommitDraft}
          style={({ pressed }) => [
            styles.plusWrap,
            pressed && canCommitDraft && styles.plusPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={t('eventDetail.createPhotoAddDraftA11y')}
        >
          <Image
            source={images.eventDetail.challenges.addIcon}
            style={[styles.addIcon, { tintColor: canCommitDraft ? LIME : PLUS_DISABLED }]}
            resizeMode="contain"
            accessibilityElementsHidden
          />
        </Pressable>
      </View>
      {Platform.OS === 'ios' ? (
        <InputAccessoryView nativeID={KEYBOARD_ACCESSORY_ID}>
          <View style={styles.keyboardAccessory}>
            <Pressable
              onPress={onKeyboardSubmit}
              disabled={!canCommitDraft}
              style={({ pressed }) => [
                styles.keyboardAccessoryButton,
                pressed && canCommitDraft && styles.plusPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={keyboardSubmitLabel}
            >
              <Text
                style={[
                  styles.keyboardAccessoryText,
                  !canCommitDraft && styles.keyboardAccessoryTextDisabled,
                ]}
              >
                {keyboardSubmitLabel}
              </Text>
            </Pressable>
          </View>
        </InputAccessoryView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  composerOpen: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.neutral.primary,
    paddingHorizontal: 18,
    paddingVertical: 16,
    marginBottom: 28,
    minHeight: 92,
  },
  composerOpenRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  composerLeft: {
    flex: 1,
    minWidth: 0,
  },
  composerLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  composerPhotoIcon: {
    width: 22,
    height: 22,
  },
  composerLabel: {
    color: colors.accent[500],
    fontSize: 16,
    lineHeight: 24,
    fontFamily: fontFamilies.signikaSemiBold,
    fontWeight: '600',
  },
  composerInput: {
    color: colors.neutral.primary,
    fontSize: 20,
    lineHeight: 28,
    fontFamily: fontFamilies.signikaRegular,
    fontWeight: '400',
    paddingVertical: 0,
    margin: 0,
    minHeight: 28,
    textAlignVertical: 'top',
  },
  plusWrap: {
    marginLeft: 10,
    paddingHorizontal: 4,
    paddingVertical: 6,
    justifyContent: 'center',
  },
  addIcon: {
    width: 24,
    height: 24,
  },
  plusPressed: {
    opacity: 0.75,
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
  keyboardAccessoryText: {
    color: colors.accent[500],
    fontSize: 16,
    lineHeight: 24,
    fontFamily: fontFamilies.signikaSemiBold,
    fontWeight: '600',
  },
  keyboardAccessoryTextDisabled: {
    color: colors.quizCreate.plusDisabled,
  },
});
