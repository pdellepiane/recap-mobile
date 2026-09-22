import { EventRecapScreenPage } from '@/src/features/event-detail/presentation/screens/EventRecapScreenPage';
import { useLocalSearchParams } from 'expo-router';

function firstQuery(v: string | string[] | undefined): string | undefined {
  if (v === undefined) {
    return undefined;
  }
  return Array.isArray(v) ? v[0] : v;
}

/** Standalone recap modal — openable from home, detail, or any other screen. */
export default function EventRecapRoute() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();

  return <EventRecapScreenPage eventId={firstQuery(id) ?? ''} />;
}
