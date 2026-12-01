"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** Ano atual calculado no navegador (a página continua 100% estática). */
export function CurrentYear() {
  return useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => null,
  );
}
