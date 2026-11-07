import analytics from '@/src/core/analytics';
import {
  getCreateEventDraft,
  updateCreateEventDraft,
  type CreateEventPlace,
} from '@/src/features/create-event/data/createEventDraft';
import {
  fetchPlaceDetails,
  searchPlaceSuggestions,
  type PlaceSuggestion,
} from '@/src/features/create-event/data/searchPlaces';
import { useTranslation } from '@/src/i18n';
import { useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, type LayoutChangeEvent, type ScrollView } from 'react-native';

export function useCreateEventPlaceFields(initialPlace?: CreateEventPlace | null) {
  const { i18n } = useTranslation();
  const saved = initialPlace ?? getCreateEventDraft().place;
  const [query, setQuery] = useState(saved?.label ?? '');
  const [place, setPlace] = useState<CreateEventPlace | null>(saved);
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const searchGeneration = useRef(0);
  const selectionGeneration = useRef(0);
  const scrollRef = useRef<ScrollView>(null);
  const inputOffset = useRef(0);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [inputFocused, setInputFocused] = useState(false);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, (event) => {
      setKeyboardHeight(event.endCoordinates.height);
      scrollRef.current?.scrollTo({ y: inputOffset.current, animated: true });
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2 || place?.label === trimmed) {
      searchGeneration.current += 1;
      setSuggestions([]);
      return;
    }

    const id = ++searchGeneration.current;
    const handle = setTimeout(() => {
      void searchPlaceSuggestions(trimmed, i18n.language).then((items) => {
        if (id === searchGeneration.current) {
          setSuggestions(items);
        }
      });
    }, 280);

    return () => clearTimeout(handle);
  }, [i18n.language, place?.label, query]);

  useEffect(() => {
    if (keyboardHeight === 0 || suggestions.length === 0) {
      return;
    }
    scrollRef.current?.scrollTo({ y: inputOffset.current, animated: true });
  }, [keyboardHeight, suggestions]);

  const onChangeQuery = (value: string) => {
    setQuery(value);
    if (place && place.label !== value) {
      setPlace(null);
    }
  };

  const onSelectSuggestion = (item: PlaceSuggestion) => {
    const label = item.primaryText;
    searchGeneration.current += 1;
    const selection = ++selectionGeneration.current;
    const optimistic: CreateEventPlace = {
      label,
      placeId: item.placeId,
      latitude: null,
      longitude: null,
      city: null,
      countryCode: null,
      type: null,
    };
    setQuery(label);
    setSuggestions([]);
    setPlace(optimistic);
    Keyboard.dismiss();
    void analytics.trackEvent(analytics.events.tap_suggestion_from_list, {
      what: 'create_event_place_selected',
      why: 'user_create_event',
    });
    void fetchPlaceDetails(item.placeId, i18n.language).then((details) => {
      if (selection !== selectionGeneration.current) {
        return;
      }
      const next = details ? { ...details, label } : optimistic;
      setPlace(next);
      updateCreateEventDraft({ place: next, type: next.type ?? '' });
    });
  };

  const commit = (): CreateEventPlace | null => {
    const label = (place?.label === query.trim() ? place.label : query).trim();
    if (!label) {
      return null;
    }
    const next: CreateEventPlace =
      place && place.label === label
        ? place
        : {
            label,
            placeId: null,
            latitude: null,
            longitude: null,
            city: null,
            countryCode: null,
            type: null,
          };
    updateCreateEventDraft({ place: next, type: next.type ?? '' });
    setPlace(next);
    return next;
  };

  const onInputFocus = () => {
    setInputFocused(true);
    scrollRef.current?.scrollTo({ y: inputOffset.current, animated: true });
  };

  const onInputBlur = () => {
    setInputFocused(false);
  };

  const onInputLayout = (event: LayoutChangeEvent) => {
    inputOffset.current = event.nativeEvent.layout.y + 30;
  };

  return {
    query,
    onChangeQuery,
    suggestions,
    onSelectSuggestion,
    latitude: place?.latitude ?? null,
    longitude: place?.longitude ?? null,
    canContinue: query.trim().length > 0,
    commit,
    scrollRef,
    keyboardHeight,
    showInputBorder: inputFocused || query.trim().length > 0,
    onInputFocus,
    onInputBlur,
    onInputLayout,
  };
}
