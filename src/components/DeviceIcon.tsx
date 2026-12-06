import type { PhoneAppId } from "../types/types";

type Icon = PhoneAppId | "mail" | "back" | "home" | "recent";

const symbols: Record<Icon, string> = {
  mail: "M3 5h18v14H3z M3 6l9 7 9-7",
  browser: "M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0 M3 12h18 M12 3c4 4 4 14 0 18-4-4-4-14 0-18",
  messages: "M4 5h16v11h-9l-5 4v-4H4z M8 9h8m-8 3h5",
  messenger: "M3 12a9 8 0 1 1 5 7l-5 2 1-5z M7 13l4-4 3 3 3-2",
  calls: "M7 3 4 5c-2 6 9 17 15 15l2-3-5-3-2 2c-3-1-5-3-6-6l2-2z",
  contacts: "M4 3h16v18H4z M8 16c1-3 7-3 8 0 M10 9a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
  finance: "M3 8l9-5 9 5z M4 21h16M6 11v7m6-7v7m6-7v7",
  delivery: "M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4m-9 4v10m-5-16 9 4",
  feed: "M3 4h18v16H3z M10 8l6 4-6 4z",
  store: "M5 7h14l2 13H3z M9 8V6a3 3 0 0 1 6 0v2",
  settings: "M4 6h16M4 12h16M4 18h16 M8 4v4m8 2v4m-6 2v4",
  account: "M5 10h14v10H5z M8 10V7a4 4 0 0 1 8 0v3m-4 4v2",
  installed: "M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm3 14h4",
  recovery: "M12 3l8 3v5c0 5-4 8-8 10-4-2-8-5-8-10V6zm-4 9 3 3 5-6",
  back: "m15 5-7 7 7 7",
  home: "M5 10l7-6 7 6v9H5z",
  recent: "M7 7h12v12H7z M5 16H4V4h12v1",
};

export function DeviceIcon({ name }: { name: Icon }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={symbols[name]} /></svg>;
}
