import type { EventDetailReactionPressPayload } from '../../../data/eventReactions';
import { useEventDetailHero } from '../../hooks/useEventDetailHero';
import { EventDetailHeroMedia } from './EventDetailHeroMedia';
import { EventDetailHeroStatus } from './EventDetailHeroStatus';
import { EventDetailHeroTitle } from './EventDetailHeroTitle';
import { EventDetailLiveAvatarRow } from './EventDetailLiveAvatarRow';
import { EventDetailParticipantsConfirmedPill } from './EventDetailParticipantsConfirmedPill';
import { memo } from 'react';
import type { ImageSourcePropType } from 'react-native';

type Props = {
  insetsTop: number;
  coverImageUrl?: string;
  /** API `datetime` ISO; drives hero status row (live / scheduled / …). */
  eventDateIso?: string;
  title: string;
  onBackPress: () => void;
  onSharePress?: () => void;
  onReactionPress?: (payload: EventDetailReactionPressPayload) => void;
  onProfileAvatarPress: () => void;
  liveReactionImages: readonly [
    ImageSourcePropType,
    ImageSourcePropType,
    ImageSourcePropType,
    ImageSourcePropType,
  ];
  isOrganizerAnSomeDayBeforeStartFlag: boolean;
  /** Comma / " y " separated display names for the facepile (invited participants). */
  participantNamesLine?: string;
  confirmedGuestsCount?: number;
  totalInvitedGuestsCount?: number;
  onOpenGuestsModal?: () => void;
  canEditEvent?: boolean;
  onEditCover?: () => void;
};

export const EventDetailHero = memo(function EventDetailHero({
  insetsTop,
  coverImageUrl,
  eventDateIso,
  title,
  onBackPress,
  onSharePress,
  onReactionPress,
  onProfileAvatarPress,
  liveReactionImages,
  isOrganizerAnSomeDayBeforeStartFlag,
  participantNamesLine = '',
  confirmedGuestsCount = 0,
  totalInvitedGuestsCount = 0,
  onOpenGuestsModal,
  canEditEvent = false,
  onEditCover,
}: Props) {
  const { cachedHeroSource, participantNames, liveRowProfileImage, heroStatus } =
    useEventDetailHero({
      coverImageUrl,
      eventDateIso,
      participantNamesLine,
      canEditEvent,
    });

  return (
    <>
      <EventDetailHeroMedia
        cachedHeroSource={cachedHeroSource}
        canEditEvent={canEditEvent}
        onEditCover={onEditCover}
        insetsTop={insetsTop}
        onBackPress={onBackPress}
        onSharePress={onSharePress}
      />

      {isOrganizerAnSomeDayBeforeStartFlag || canEditEvent ? (
        <EventDetailParticipantsConfirmedPill
          participantNames={participantNames}
          confirmedCount={confirmedGuestsCount}
          totalInvitedCount={totalInvitedGuestsCount}
          onPress={onOpenGuestsModal}
        />
      ) : (
        <EventDetailLiveAvatarRow
          profileImage={liveRowProfileImage}
          reactionSources={liveReactionImages}
          onReactionPress={onReactionPress}
          onProfileAvatarPress={onProfileAvatarPress}
        />
      )}

      {heroStatus ? <EventDetailHeroStatus dot={heroStatus.dot} label={heroStatus.label} /> : null}

      <EventDetailHeroTitle title={title} />
    </>
  );
});
