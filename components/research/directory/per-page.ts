import { useSyncExternalStore } from "react";

/** Multiples of the grid's one, two and three columns, so a full page ends in a full row. */
export const PER_PAGE = [12, 24, 48] as const;
export type PerPage = (typeof PER_PAGE)[number];

const KEY = "research-per-page";
const listeners = new Set<() => void>();
/** The choice for as long as the page lives, in case the browser refuses to store it. */
let chosen: PerPage | undefined;

function read(): PerPage {
  if (!chosen) {
    try {
      const stored = Number(sessionStorage.getItem(KEY));
      chosen = PER_PAGE.find((n) => n === stored);
    } catch {}
  }
  return chosen ?? PER_PAGE[0];
}

export function setPerPage(perPage: PerPage) {
  chosen = perPage;
  try {
    sessionStorage.setItem(KEY, `${perPage}`);
  } catch {}
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** How many cards a page of the grid holds. Remembered until the tab is closed. */
export const usePerPage = () => useSyncExternalStore(subscribe, read, () => PER_PAGE[0]);
