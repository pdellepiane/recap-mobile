import { images } from '@/src/assets/images';
import {
  recapChallengeFrames,
  type RecapChallenge,
  type RecapSlide,
} from '@/src/features/event-detail/data/eventRecap';
import { Image } from 'react-native';

function assetUri(source: number): string {
  return Image.resolveAssetSource(source).uri ?? '';
}

export type CreateEventRecapDemoCopy = {
  honeymoonTitle: string;
  honeymoonQuestion: string;
  optionJamaica: string;
  optionCancun: string;
  optionParis: string;
  photoChallenge: string;
  nicknames: string;
};

/** Sample recap stories for the create-event demo. Copy matches the product story set. */
export function createEventRecapDemoSlides(copy: CreateEventRecapDemoCopy): RecapSlide[] {
  const gallery = assetUri(images.home.createEventDemo.gallery);
  const topPhoto = assetUri(images.home.createEventDemo.topPhoto);

  const challenges: RecapChallenge[] = [
    {
      variant: 'closedWithAnswer',
      id: 'demo-honeymoon',
      title: copy.honeymoonTitle,
      question: copy.honeymoonQuestion,
      correctOptionId: 'jamaica',
      totalCorrect: 18,
      totalWrong: 82,
      options: [
        { id: 'jamaica', label: copy.optionJamaica, totalAnswers: 18 },
        { id: 'cancun', label: copy.optionCancun, totalAnswers: 50 },
        { id: 'paris', label: copy.optionParis, totalAnswers: 32 },
      ],
    },
    {
      variant: 'photo',
      id: 'demo-photo',
      title: copy.photoChallenge,
      question: copy.photoChallenge,
      topPhotoUrls: [topPhoto],
    },
    {
      variant: 'open',
      id: 'demo-nicknames',
      title: copy.nicknames,
      question: copy.nicknames,
      answers: [
        { text: 'Gordo', totalAnswers: 42 },
        { text: 'Guille', totalAnswers: 36 },
        { text: 'Pelusa', totalAnswers: 24 },
        { text: 'Peluca', totalAnswers: 14 },
        { text: 'Potorongo', totalAnswers: 12 },
        { text: 'Bola 8', totalAnswers: 8 },
        { text: 'Barril', totalAnswers: 7 },
        { text: 'Tanque', totalAnswers: 7 },
        { text: 'Rulo', totalAnswers: 6 },
        { text: 'Toro', totalAnswers: 6 },
        { text: 'Chanchi', totalAnswers: 5 },
        { text: 'Oso', totalAnswers: 5 },
        { text: 'Chipete', totalAnswers: 4 },
        { text: 'Tito', totalAnswers: 4 },
        { text: 'Chemo', totalAnswers: 3 },
        { text: 'mono', totalAnswers: 3 },
        { text: 'chiki', totalAnswers: 3 },
      ],
    },
  ];

  return [
    {
      id: 'demo-gallery',
      group: 'gallery',
      kind: 'gallery',
      photos: [{ id: 'demo-cover', imageUrl: gallery, likes: 40 }],
    },
    {
      id: 'demo-favorites',
      group: 'topPhotos',
      kind: 'topPhotos',
      photos: [{ id: 'demo-favorite', imageUrl: topPhoto, likes: 128 }],
    },
    {
      id: 'demo-challenges',
      group: 'challenges',
      kind: 'challenges',
      challenges,
      frames: recapChallengeFrames(challenges),
    },
    {
      id: 'demo-ranking',
      group: 'ranking',
      kind: 'ranking',
      rankings: [
        { id: 'demo-julian', rank: 1, name: 'Julian Romero', points: 1240, medal: 'gold' },
        { id: 'demo-camila', rank: 2, name: 'Camila Roe', points: 850, medal: 'silver' },
        { id: 'demo-adriana', rank: 3, name: 'Adriana Gómez', points: 720, medal: 'bronze' },
      ],
    },
  ];
}
