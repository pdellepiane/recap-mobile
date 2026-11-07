import { images } from '@/src/assets/images';
import { EventType } from '@/src/core/api';
import { getEventType } from '@/src/features/home/presentation/utils/eventDisplay';
import { useTranslation } from '@/src/i18n';
import {
  colors,
  parseHostsFromLine,
  useRemoteImageCacheEpoch,
  withRemoteImageCacheEpoch,
} from '@/src/ui';
import { useMemo } from 'react';
import type { ImageSourcePropType } from 'react-native';

type HeroStatus = { dot: string; label: string };

type Params = {
  coverImageUrl?: string;
  eventDateIso?: string;
  participantNamesLine: string;
  canEditEvent: boolean;
};

export function useEventDetailHero({
  coverImageUrl,
  eventDateIso,
  participantNamesLine,
  canEditEvent,
}: Params) {
  const { t } = useTranslation();
  const mediaCacheEpoch = useRemoteImageCacheEpoch();
  const cachedHeroSource = useMemo(() => {
    const heroSource: ImageSourcePropType | undefined = coverImageUrl
      ? { uri: coverImageUrl }
      : undefined;
    return withRemoteImageCacheEpoch(heroSource, mediaCacheEpoch);
  }, [coverImageUrl, mediaCacheEpoch]);
  const participantNames = useMemo(
    () => parseHostsFromLine(participantNamesLine),
    [participantNamesLine],
  );

  const liveRowProfileImage = useMemo((): ImageSourcePropType => {
    if (coverImageUrl) {
      return { uri: coverImageUrl };
    }
    return images.tabs.profileInactive;
  }, [coverImageUrl]);

  const heroStatus = useMemo((): HeroStatus | null => {
    const trimmed = eventDateIso?.trim() ?? '';
    if (!trimmed || Number.isNaN(Date.parse(trimmed))) {
      return canEditEvent
        ? { dot: colors.neutral.disabled, label: t('eventDetail.heroStatusScheduled') }
        : null;
    }
    const kind = getEventType(trimmed);
    switch (kind) {
      case EventType.EventLive:
        return { dot: colors.states.active, label: t('eventDetail.heroStatusLive') };
      case EventType.EventToStartToday:
        return { dot: colors.states.warning, label: t('eventDetail.heroStatusStartingSoon') };
      case EventType.EventToStart:
        return { dot: colors.neutral.disabled, label: t('eventDetail.heroStatusScheduled') };
      case EventType.EventFinished:
        return { dot: colors.brand[500], label: t('eventDetail.heroStatusMemory') };
      default:
        return canEditEvent
          ? { dot: colors.neutral.disabled, label: t('eventDetail.heroStatusScheduled') }
          : null;
    }
  }, [canEditEvent, eventDateIso, t]);

  return { cachedHeroSource, participantNames, liveRowProfileImage, heroStatus };
}
