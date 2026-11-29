"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** true só no cliente após a hidratação — evita mismatch com stores persistidas. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
