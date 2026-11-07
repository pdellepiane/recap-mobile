import { EventDetailScheduleScreenPage } from '@/src/features/event-detail/presentation/screens/EventDetailScheduleScreenPage';
import { useLocalSearchParams } from 'expo-router';

function firstString(v: string | string[] | undefined): string | undefined {
  if (v === undefined) {
    return undefined;
  }
  return Array.isArray(v) ? v[0] : v;
}

export default function EventDetailEditRoute() {
  const { mode } = useLocalSearchParams<{ mode?: string | string[] }>();
  return <EventDetailScheduleScreenPage mode={firstString(mode) === 'details' ? 'details' : 'time'} />;
}
