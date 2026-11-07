import { EventDetailScheduleScreenPage } from '@/src/features/event-detail/presentation/screens/EventDetailScheduleScreenPage';
import { useLocalSearchParams } from 'expo-router';

export default function EditEventScheduleRoute() {
  const { mode } = useLocalSearchParams<{ mode?: string | string[] }>();
  const value = Array.isArray(mode) ? mode[0] : mode;

  return <EventDetailScheduleScreenPage mode={value === 'details' ? 'details' : 'time'} />;
}
