import type {
  EpisodeState,
  DamageType,
  RecommendedAction,
  Effects,
  EndingDef,
  TimeEventDef,
} from "../engine/types";

export type Channel = "email" | "sms" | "call" | "sns" | "app";

export type DesktopApp = {
  id: string;
  icon: string;
  label: string;
  goTo: string;
};

export type DesktopScene = {
  id: string;
  kind: "desktop";
  notificationText: string;
  notificationGoTo: string;
  apps: DesktopApp[];
  finishGoTo?: string;
};

export type SearchResultItem = {
  title: string;
  url: string;
  snippet: string;
  targetPageId?: string;
};

export type SearchResultSet = {
  items: SearchResultItem[];
  actionId: string;
  effects?: Effects;
};

export type StoryMedia = {
  title: string;
  frames: { time: string; scene: string; caption: string }[];
  posterPath?: `/media/${string}`;
  videoPath?: `/media/${string}`;
};

export type PageSegment = (
  | { type: "media"; media: StoryMedia }
  | { type: "text"; value: string }
  | { type: "panel"; title: string; value: string; tone?: "success" | "warning" }
  | { type: "link"; value: string; targetPageId?: string; targetQuery?: string }
  | { type: "action"; id: string; value: string; goTo?: string; effects?: Effects; actionLabel?: string; primary?: boolean }
) & { availableWhen?: string; unavailableWhen?: string };

export type WebPage = {
  id: string;
  url: string;
  title: string;
  body: PageSegment[];
  effects?: Effects;
  availableWhen?: string;
};

export type BrowserScene = {
  id: string;
  kind: "browser";
  appName?: string;
  startPageId?: string;
  homeHint: string;
  suggestedQueries: string[];
  results: Record<string, SearchResultSet>;
  pages: Record<string, WebPage>;
};

export type InboxEmail = {
  id: string;
  sender: string;
  subject: string;
  preview: string;
  date?: string;
  goTo: string;
  effects?: Effects;
};

export type InboxScene = {
  id: string;
  kind: "inbox";
  emails: InboxEmail[];
};

export type BodySegment =
  | { type: "text"; value: string }
  | { type: "link"; id: string; value: string; goTo: string; effects?: Effects };

export type ReadingScene = {
  id: string;
  kind: "reading";
  sender: string;
  subject: string;
  date: string;
  body: BodySegment[];
  mailId: string;
  senderAddress?: string;
  reportGoTo?: string;
  finishGoTo?: string;
  backTo: string;
};

export type FakeSiteField = {
  label: string;
  sample: string;
};

export type FakeSiteScene = {
  id: string;
  kind: "fakesite";
  domain: string;
  headline: string;
  fields: FakeSiteField[];
  submitGoTo: string;
  submitActionId: string;
  submitLabel?: string;
  backLabel?: string;
  submitEffects?: Effects;
  backGoTo: string;
  backEffects?: Effects;
};

export type DamageEvent = {
  channel: Channel;
  sender: string;
  text: string;
};

export type DamageScene = {
  id: string;
  kind: "damage";
  events: DamageEvent[];
  goTo: string;
  goToEffects?: Effects;
  finishGoTo?: string;
};

export type IncidentType = {
  label: string;
  description: string;
};

export type DTRCScene = {
  id: string;
  kind: "dtrc";
  intro: string;
  incidentTypes: IncidentType[];
  backGoTo?: string;
  goTo: string;
  finishGoTo: string;
};

export type ChoiceOption = {
  id: string;
  text: string;
  goTo: string;
  effects?: Effects;
};

export type ChoiceScene = {
  id: string;
  kind: "choice";
  channel: Channel;
  sender: string;
  body: BodySegment[];
  options: ChoiceOption[];
};

export type InstallScene = {
  id: string;
  kind: "install";
  appName: string;
  cancelGoTo?: string;
  goTo: string;
  effects?: Effects;
};

export type QuizOption = {
  id: string;
  text: string;
  correct: boolean;
  goTo: string;
  effects?: Effects;
};

export type QuizScene = {
  id: string;
  kind: "quiz";
  question: string;
  options: QuizOption[];
  wrongFeedback: string;
};

export type ResponseAction = {
  id: string;
  label: string;
  whenDamage?: DamageType;
  simulation?: { title: string; description: string; confirmLabel: string; completedLabel: string };
};

export type ResponseScene = {
  id: string;
  kind: "response";
  actions: ResponseAction[];
  goTo: string;
  finishGoTo?: string;
};

export type EndingScene = {
  id: string;
  kind: "ending";
};

export type PhoneAppId = "messages" | "browser" | "contacts" | "delivery" | "store" | "settings" | "installed" | "recovery" | "messenger" | "account" | "calls" | "finance" | "feed";

export type PhoneMessage = {
  id: string;
  sender: string;
  number: string;
  text: string;
  time: string;
  link?: { label: string; pageId: string; effects?: Effects };
};

export type PhoneNotification = {
  id: string;
  title: string;
  description: string;
  target: { app: "messages"; messageId: string } | { app: "browser"; pageId?: string }
    | { app: "contacts"; contactId?: string }
    | { app: "messenger"; threadId: string }
    | { app: "finance"; page?: "history" | "support" }
    | { app: "delivery" | "store" | "settings" | "installed" | "recovery" | "account" | "calls" };
  afterAction?: string;
  availableWhen?: string;
  minElapsed?: number;
};

export type PhoneContact = {
  id: string; name: string; detail: string; number: string;
  verification?: { prompt: string; response: string; call?: CallTranscript };
};

export type CallTranscript = {
  lines: string[];
  audioPath?: `/audio/${string}`;
};

export type PhoneCall = {
  caller: string;
  number: string;
  transcript: CallTranscript;
};

export type FeedPost = {
  id: string;
  title: string;
  text: string;
  author: { name: string; handle: string; bio: string };
  published: string;
  views: number;
  likes: number;
  comments: { id: string; name: string; text: string }[];
  media?: StoryMedia;
  mediaEffects?: Effects;
  link?: { label: string; pageId: string };
};

export type PhoneFinance = {
  name: string;
  account: string;
  balance: number;
  transactions: { id: string; label: string; date: string; amount: number }[];
  transfer: { recipient: string; account: string; amount: number; request: string; availableWhen?: string };
  assistance: string;
  transactionKind?: "investment";
};

export type MessengerThread = {
  id: string;
  name: string;
  handle: string;
  profile: string;
  preview: string;
  history: { id: string; role: "self" | "peer"; text: string; time?: string }[];
  openEffects?: Effects;
  link?: { label: string; pageId: string; effects?: Effects };
  replies?: { id: string; text: string; response: string }[];
};

export type PhoneAccount = {
  name: string;
  activity: {
    id: string; device: string; detail: string;
    visibleWhen?: string; activeWhen?: string;
  }[];
  securityFlags: { key: string; active: string; inactive: string }[];
  operations: {
    id: string; label: string; description: string; confirmLabel: string;
    effects: Effects; availableWhen?: string; unavailableWhen?: string;
  }[];
};

export type ResultObservation = {
  label: string;
  empty: string;
  actions: { id: string; label: string }[];
};

export type PhoneDelivery = {
  name: string;
  shipments: { id: string; item: string; order: string; tracking: string; status: string;
    address: string; updates: string[] }[];
  support: { name: string; number: string; hours: string };
};

export type PhoneStore = { name: string; apps: {
  id: string; name: string; publisher: string; description: string;
}[] };

export type PhoneInstallable = {
  id: string;
  name: string;
  icon: string;
  description: string;
  permissions: { id: string; label: string; prompt: string; risk: DamageType;
    resetRecovery?: string[] }[];
};

export type PhoneRecovery = {
  id: string;
  title: string;
  description: string;
  confirmLabel: string;
  completedLabel: string;
  whenDamage: DamageType;
};

export type PhoneScene = {
  kind: "phone";
  id: string;
  time: string;
  messages?: PhoneMessage[];
  browser?: BrowserScene;
  contacts?: PhoneContact[];
  messenger?: MessengerThread[];
  calls?: PhoneCall;
  feed?: FeedPost[];
  finance?: PhoneFinance;
  account?: PhoneAccount;
  delivery?: PhoneDelivery;
  store?: PhoneStore;
  settings?: boolean;
  installable?: PhoneInstallable;
  recovery?: PhoneRecovery[];
  notifications?: PhoneNotification[];
  initialApp?: PhoneAppId;
  reportGoTo?: string;
  finishGoTo: string;
};

export type Scene =
  | PhoneScene
  | DesktopScene
  | InboxScene
  | ReadingScene
  | FakeSiteScene
  | DamageScene
  | DTRCScene
  | ChoiceScene
  | QuizScene
  | ResponseScene
  | InstallScene
  | EndingScene
  | BrowserScene;

export type Episode = {
  id: string;
  contentVersion?: number;
  title: string;
  startSceneId: string;
  scenes: Scene[];
  initialState?: EpisodeState;
  endings: EndingDef[];
  recommendedActions: RecommendedAction[];
  resultObservations?: ResultObservation[];
  recoveryRequirements: Partial<Record<DamageType, string[]>>;
  timeEvents?: TimeEventDef[];
  hubSceneId?: string;
  introNotice?: string;
  learningCard: LearningCard;
};

export type LearningCard = {
  cardTitle: string;
  whyDangerous: string[];
  prevention: string[];
  reference: string;
};

export type EpisodeCatalogEntry = {
  id: string;
  episodeNumber: number;
  title: string;
  icon: string;
  difficulty: number;
  episode?: Episode;
};
