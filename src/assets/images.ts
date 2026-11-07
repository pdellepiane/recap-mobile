/**
 * Single registry for local image modules (`require`). Add new assets here instead of scattered paths.
 */
export const images = {
  appIcon: require('@/assets/images/icon.png'),
  common: {
    back: require('@/assets/images/common/back-icon.png'),
    start: require('@/assets/images/common/start-icon.png'),
    scheduled: require('@/assets/images/common/scheduled-icon.png'),
    copy: require('@/assets/images/common/copy-icon.png'),
    edit: require('@/assets/images/common/edit-icon.png'),
    share: require('@/assets/images/common/share-icon.png'),
    checkGrey: require('@/assets/images/common/check-grey-icon.png'),
    checkGreen: require('@/assets/images/common/check-green-icon.png'),
    check: require('@/assets/images/common/check-icon.png'),
    goToRight: require('@/assets/images/common/go-to-right-icon.png'),
    heart: require('@/assets/images/common/heart-icon.png'),
    live: require('@/assets/images/common/live-icon.png'),
    remove: require('@/assets/images/common/remove-icon.png'),
    info: require('@/assets/images/common/info-icon.png'),
    upload: require('@/assets/images/common/upload-icon.png'),
    questionIcon: require('@/assets/images/common/question-icon.png'),
    caretRight: require('@/assets/images/common/caret-right-icon.png'),
    camera: {
      icon: require('@/assets/images/common/camera/camera-icon.png'),
      close: require('@/assets/images/common/camera/close-icon.png'),
      flash: require('@/assets/images/common/camera/flash-icon.png'),
      gallery: require('@/assets/images/common/camera/gallery-icon.png'),
      switch: require('@/assets/images/common/camera/switch-icon.png'),
    },
  },
  tabs: {
    homeActive: require('@/assets/images/tabs/home-icon-active.png'),
    homeInactive: require('@/assets/images/tabs/home-inactive-icon.png'),
    notificationsActive: require('@/assets/images/tabs/not-active-icon.png'),
    notificationsInactive: require('@/assets/images/tabs/noti-inactive-icon.png'),
    profileActive: require('@/assets/images/tabs/profile-active-icon.png'),
    profileInactive: require('@/assets/images/tabs/profile-inactive-icon.png'),
    joinPlus: require('@/assets/images/tabs/join-plus.png'),
  },
  homeBanner: {
    state1: {
      left: require('@/assets/images/home/banner-state-1/item-1.png'),
      logo: require('@/assets/images/home/banner-state-1/item-2.png'),
    },
    state2: {
      decor: require('@/assets/images/home/banner-state-2/item-1.png'),
    },
    state3: {
      decor: require('@/assets/images/home/banner-state-3/item-1.png'),
      emojiParty: require('@/assets/images/home/banner-state-3/item-2.png'),
      emojiHearts: require('@/assets/images/home/banner-state-3/item-3.png'),
    },
    finished: {
      logo: require('@/assets/images/recap/banner-logo-recap.png'),
      circles: require('@/assets/images/recap/home-banner-circles.png'),
      heart: require('@/assets/images/recap/home-banner-love-recap.png'),
      union: require('@/assets/images/recap/home-banner-recap-union.png'),
      photo: require('@/assets/images/recap/home-banner-photo-recap.png'),
    },
  },
  home: {
    background: require('@/assets/images/home/background.png'),
    noEvents: require('@/assets/images/home/no-events-icon.png'),
    invitationCodeMark: require('@/assets/images/home/invitation-code-mark.png'),
    joinEvent: require('@/assets/images/home/join-event-icon.png'),
    createEvent: require('@/assets/images/home/create-event-icon.png'),
    createEventDemo: {
      gallery: require('@/assets/images/home/create-event/gallery-photo-demo.png'),
      topPhoto: require('@/assets/images/home/create-event/top-photo-demo.png'),
    },
  },
  notifications: {
    empty: require('@/assets/images/notifications/empty-notifications-icon.png'),
  },
  profile: {
    username: require('@/assets/images/profile/username-icon.png'),
    rateApp: require('@/assets/images/profile/rate-app-icon.png'),
    termsConditions: require('@/assets/images/profile/term-conditions-icon.png'),
  },
  eventDetail: {
    recapBanner: {
      logo: require('@/assets/images/recap/banner-logo-recap.png'),
      badge: require('@/assets/images/recap/detail-banner-badge.png'),
      heart: require('@/assets/images/recap/detail-banner-love.png'),
      circles: require('@/assets/images/recap/detail-banner-circles.png'),
      union: require('@/assets/images/recap/home-banner-recap-union.png'),
    },
    recapStories: {
      emoji: require('@/assets/images/recap/stories/reca-love-top.png'),
      sparkle: require('@/assets/images/recap/stories/recap-substract-top.png'),
      circles: require('@/assets/images/recap/stories/recap-union-top.png'),
      challenges: {
        quizSmiley: require('@/assets/images/recap/stories/challenges/recap-challenge-top.png'),
        quizSparkle: require('@/assets/images/recap/stories/challenges/recap-challenge-subtract.png'),
        quizUnion: require('@/assets/images/recap/stories/challenges/recap-challenge-union.png'),
        quizBg: require('@/assets/images/recap/stories/challenges/recap-challenge-question-background.png'),
        photoBg: require('@/assets/images/recap/stories/challenges/recap-challenge-photo-background.png'),
        photoBloom: require('@/assets/images/recap/stories/challenges/recap-challenge-photo-time.png'),
        photoSparkle: require('@/assets/images/recap/stories/challenges/recap-challenge-photo-substract.png'),
        photoDots: require('@/assets/images/recap/stories/challenges/recap-challenge-photo-dots.png'),
        chipIcon: require('@/assets/images/recap/stories/challenges/recap-challenge-icon.png'),
        openBg: require('@/assets/images/recap/stories/challenges/recap-challenge-open-question-background.png'),
      },
      ranking: {
        logo: require('@/assets/images/recap/stories/ranking/recap-ranking-logo.png'),
        crown: require('@/assets/images/recap/stories/ranking/recap-ranking.png'),
        first: require('@/assets/images/recap/stories/ranking/recap-ranking-first-place.png'),
        second: require('@/assets/images/recap/stories/ranking/recap-ranking-second-place.png'),
        third: require('@/assets/images/recap/stories/ranking/recap-ranking-third-place.png'),
        leftLeaf: require('@/assets/images/recap/stories/ranking/recap-ranking-left-icon.png'),
        rightLeaf: require('@/assets/images/recap/stories/ranking/recap-ranking-right-icon.png'),
      },
    },
    icons: {
      createChallenge: require('@/assets/images/event-detail/create-challenge-icon.png'),
      date: require('@/assets/images/event-detail/date-icon.png'),
      locationLime: require('@/assets/images/event-detail/icon-location-lime.png'),
      guestsLime: require('@/assets/images/event-detail/icon-guests-lime.png'),
    },
    reactions: {
      party: require('@/assets/images/event-detail/reactions/1-party.png'),
      sad: require('@/assets/images/event-detail/reactions/2-sad.png'),
      fun: require('@/assets/images/event-detail/reactions/3-fun.png'),
      hearts: require('@/assets/images/event-detail/reactions/4-hearts.png'),
    },
    challenges: {
      createPhotoChallengeIcon: require('@/assets/images/event-detail/challenges/create-photo-challenge-icon.png'),
      createQuizChallengeIcon: require('@/assets/images/event-detail/challenges/create-quiz-challenge-icon.png'),
      challengePhotoCardBg: require('@/assets/images/event-detail/challenges/challenge-photo-card-bg.png'),
      photoCtaButton: require('@/assets/images/event-detail/challenges/reto-photo-tomar-foto-button.png'),
      photoCameraHero: require('@/assets/images/event-detail/challenges/reto-photo-camera-hero.png'),
      triviaBubbles: require('@/assets/images/event-detail/challenges/reto-trivia-bubbles.png'),
      cardDecorUnion: require('@/assets/images/event-detail/challenges/reto-card-decor-union.png'),
      quizCorner: require('@/assets/images/event-detail/challenges/reto-quiz-corner.png'),
      /** Challenge list row icon for quiz type (`question-icon.png`). */
      addIcon: require('@/assets/images/event-detail/challenges/add-icon.png'),
      createdQuestionIcon: require('@/assets/images/event-detail/challenges/created-question-icon.png'),

      photoCorner: require('@/assets/images/event-detail/challenges/reto-photo-corner.png'),
      photoLabelIcon: require('@/assets/images/event-detail/challenges/reto-photo-label-icon.png'),
      /** Host empty state (“0 retos”) in challenges tab. */
      sadFaceIcon: require('@/assets/images/event-detail/challenges/sad-face-icon.png'),
    },
    ranking: {
      badgeScallop: require('@/assets/images/event-detail/ranking/ranking-badge-scallop.png'),
    },
    album: {
      searchFace: require('@/assets/images/event-detail/album/search-face-icon.png'),
    },
    finished: {
      question: require('@/assets/images/event-detail/finished/challenge-question-icon.png'),
      photo: require('@/assets/images/event-detail/finished/challenge-photo-icon.png'),
      union: require('@/assets/images/event-detail/finished/union-bg.png'),
    },
  },
  onboarding: {
    step1: {
      hero: require('@/assets/images/onboarding/onboarding1-image1.png'),
      overlay2: require('@/assets/images/onboarding/onboarding1-image2.png'),
      overlay3: require('@/assets/images/onboarding/onboarding1-image3.png'),
    },
    step2: {
      hero: require('@/assets/images/onboarding/onboarding2-image1.png'),
      overlay2: require('@/assets/images/onboarding/onboarding2-image2.png'),
      overlay3: require('@/assets/images/onboarding/onboarding2-image3.png'),
      overlay4: require('@/assets/images/onboarding/onboarding2-image4.png'),
    },
    step3: {
      hero: require('@/assets/images/onboarding/onboarding3-image1.png'),
      overlay2: require('@/assets/images/onboarding/onboarding3-image2.png'),
      overlay3: require('@/assets/images/onboarding/onboarding3-image3.png'),
      overlay4: require('@/assets/images/onboarding/onboarding3-image4.png'),
    },
  },
} as const;

export type AppImages = typeof images;
