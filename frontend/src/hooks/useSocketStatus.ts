'use client';

import { useSyncExternalStore } from 'react';
import { subscribeSocket, isSocketConnected } from '@/lib/socket';

export function useSocketStatus() {
  const connected = useSyncExternalStore(subscribeSocket, isSocketConnected, () => false);
  return { connected };
}
