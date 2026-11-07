import analytics from '@/src/core/analytics';
import {
  getCreateEventDraft,
  updateCreateEventDraft,
} from '@/src/features/create-event/data/createEventDraft';
import { useTranslation } from '@/src/i18n';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Alert } from 'react-native';

export function useCreateEventCoverScreen() {
  const { t } = useTranslation();
  const { goToCreateEventGuests } = useCoordinator();
  const [coverUri, setCoverUri] = useState<string | null>(() => getCreateEventDraft().coverUri);

  const onUpload = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('createEvent.photoPermissionTitle'), t('createEvent.photoPermissionBody'));
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.9,
    });
    const uri = result.canceled ? null : result.assets[0]?.uri;
    if (!uri) {
      return;
    }

    setCoverUri(uri);
    updateCreateEventDraft({ coverUri: uri });
    void analytics.trackEvent(analytics.events.tap_add_photo, {
      what: 'create_event_cover_picked',
      why: 'user_create_event',
    });
  };

  const onContinue = () => {
    if (!coverUri) {
      return;
    }
    updateCreateEventDraft({ coverUri });
    goToCreateEventGuests();
  };

  const onSkip = () => {
    updateCreateEventDraft({ coverUri: null });
    goToCreateEventGuests();
  };

  return { coverUri, onUpload, canContinue: coverUri != null, onContinue, onSkip };
}
