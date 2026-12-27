import { Redirect } from 'expo-router';
import { hasCompletedWelcome } from '@/database/database';

export default function Index() {
  return hasCompletedWelcome() ? <Redirect href="/(tabs)" /> : <Redirect href="/welcome" />;
}
