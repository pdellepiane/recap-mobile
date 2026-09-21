import { EventRecapScreenPage } from '@/src/features/event-detail/presentation/screens/EventRecapScreenPage';
import { useLocalSearchParams } from 'expo-router';

export default function EventRecapRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <EventRecapScreenPage eventId={id ?? ''} />;
}
