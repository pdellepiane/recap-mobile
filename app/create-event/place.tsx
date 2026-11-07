import { CreateEventPlaceScreenPage } from '@/src/features/create-event/presentation/screens/CreateEventPlaceScreenPage';
import { useLocalSearchParams } from 'expo-router';

export default function CreateEventPlaceRoute() {
  const { from } = useLocalSearchParams<{ from?: string | string[] }>();
  const source = Array.isArray(from) ? from[0] : from;

  return <CreateEventPlaceScreenPage confirmOnly={source === 'edit'} />;
}
