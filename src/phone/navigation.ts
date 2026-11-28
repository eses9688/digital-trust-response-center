import { phoneAppKey } from "../engine/phoneActions";
import type { EpisodeState } from "../engine/types";
import type { PhoneAppId, PhoneNotification, PhoneScene } from "../types/types";

export type PhoneScreen = PhoneAppId | "home" | "recent";
type ListApp = "messages" | "contacts" | "delivery" | "store" | "settings" | "recovery" | "messenger" | "account" | "calls" | "finance" | "feed";

export type PhoneNavigation = {
  active: PhoneScreen;
  history: PhoneScreen[];
  openApps: PhoneAppId[];
  pages: Record<ListApp, string[]>;
};

export type NavigationAction =
  | { type: "open"; app: PhoneAppId }
  | { type: "detail"; app: ListApp; id: string }
  | { type: "list"; app: ListApp }
  | { type: "home" | "recent" | "back" };

export function availableApps(scene: PhoneScene, state: EpisodeState = {}): PhoneAppId[] {
  const apps: PhoneAppId[] = [];
  if (scene.feed) apps.push("feed");
  if (scene.calls) apps.push("calls");
  if (scene.messenger) apps.push("messenger");
  if (scene.messages) apps.push("messages");
  if (scene.browser) apps.push("browser");
  if (scene.contacts) apps.push("contacts");
  if (scene.delivery) apps.push("delivery");
  if (scene.store) apps.push("store");
  if (scene.settings) apps.push("settings");
  if (scene.recovery) apps.push("recovery");
  if (scene.account) apps.push("account");
  if (scene.finance) apps.push("finance");
  if (scene.installable && state[phoneAppKey(scene.installable.id, "installed")] === true) apps.push("installed");
  return apps;
}

export function notificationReady(notice: PhoneNotification, state: EpisodeState, elapsedTime: number, actionIds: string[]) {
  return elapsedTime >= (notice.minElapsed ?? 0)
    && (!notice.availableWhen || state[notice.availableWhen] === true)
    && (!notice.afterAction || actionIds.includes(notice.afterAction));
}

export function initialNavigation(scene: PhoneScene): PhoneNavigation {
  const app = scene.initialApp && availableApps(scene).includes(scene.initialApp)
    ? scene.initialApp : undefined;
  return { active: app ?? "home", history: [], openApps: app ? [app] : [],
    pages: { messages: [], contacts: [], delivery: [], store: [], settings: [], recovery: [], messenger: [], account: [], calls: [], finance: [], feed: [] } };
}

function showScreen(state: PhoneNavigation, active: PhoneScreen): PhoneNavigation {
  if (active === state.active) return state;
  return { ...state, active, history: state.active === "recent"
    ? state.history : [...state.history, state.active] };
}

export function navigatePhone(state: PhoneNavigation, action: NavigationAction): PhoneNavigation {
  switch (action.type) {
    case "open": {
      const next = showScreen(state, action.app);
      return { ...next, openApps: [action.app, ...state.openApps.filter((app) => app !== action.app)] };
    }
    case "detail": {
      const next = navigatePhone(state, { type: "open", app: action.app });
      const pages = state.pages[action.app];
      if (pages.at(-1) === action.id) return next;
      return { ...next, pages: { ...next.pages, [action.app]: [...pages, action.id] } };
    }
    case "list":
      return { ...state, pages: { ...state.pages, [action.app]: [] } };
    case "home":
    case "recent":
      return showScreen(state, action.type);
    case "back": {
      const current = state.active;
      if (current !== "home" && current !== "recent" && current !== "browser"
        && current !== "installed" && state.pages[current].length) {
        return { ...state, pages: { ...state.pages, [current]: state.pages[current].slice(0, -1) } };
      }
      return { ...state, active: state.history.at(-1) ?? "home", history: state.history.slice(0, -1) };
    }
  }
}
