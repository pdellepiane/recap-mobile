import { EventMediaPreviewScreenPage } from '@/src/features/event-detail/presentation/screens/EventMediaPreviewScreenPage';
import { useLocalSearchParams } from 'expo-router';

export default function EventMediaPreviewRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EventMediaPreviewScreenPage eventId={id ?? ''} />;
}
