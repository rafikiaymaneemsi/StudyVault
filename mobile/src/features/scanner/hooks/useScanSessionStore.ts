import { useSyncExternalStore } from 'react';
import { scanSessionStore } from '../services/scanSessionStore';

export function useScanSession() {
  return useSyncExternalStore(
    (cb) => scanSessionStore.subscribe(cb),
    () => scanSessionStore.getSnapshot(),
    () => scanSessionStore.getSnapshot()
  );
}
