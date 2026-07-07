import { JoinEventCodeScreenPage } from '@/src/features/home/presentation/screens/JoinEventCodeScreenPage';
import { useLocalSearchParams } from 'expo-router';

export default function JoinEventCodeRoute() {
  const { code } = useLocalSearchParams<{ code?: string | string[] }>();
  const initialCode = Array.isArray(code) ? code[0] : code;

  return <JoinEventCodeScreenPage initialCode={initialCode} />;
}
