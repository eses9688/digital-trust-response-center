export const damageLabels = {
  personalInfo: "개인정보 노출",
  credentials: "인증정보 노출",
  paymentInfo: "결제정보 노출",
  financialLoss: "금전 피해",
  maliciousApp: "악성 앱 설치",
  smsAccessRisk: "문자 접근 위험",
  contactsAccessRisk: "연락처 접근 위험",
  accountTakeover: "계정 탈취",
} as const;

export type DamageType = keyof typeof damageLabels;
export type ResultType = "prevented" | "interrupted" | "contained" | "unresolved";
export type EpisodeState = Record<string, number | boolean>;

export type GameState = {
  riskEntered: boolean;
  damage: DamageType[];
  recovery: string[];
  contained: boolean;
  reportType: string | null;
  completed: boolean;
  episode: EpisodeState;
};

export type Effects = {
  riskEntered?: true;
  damage?: DamageType[];
  recovery?: string[];
  resetRecovery?: string[];
  timeCost?: number;
  episode?: EpisodeState;
};

export type SceneAction = {
  id: string;
  label: string;
  goTo?: string;
  effects?: Effects;
  reportType?: string;
  whenDamage?: DamageType;
  unavailableWhen?: string;
  availableWhen?: string;
};

export type UserAction = {
  actionId: string;
  sceneId: string;
  sequence: number;
  elapsedTime: number;
  timing: "before_damage" | "after_damage";
  label: string;
  reportType?: string;
};

export type RecommendedAction = {
  actionId: string;
  label: string;
  timing?: UserAction["timing"];
  whenDamage?: DamageType;
  whenAction?: string;
};

export type EndingCondition = {
  key: string;
  op: "eq" | "gte" | "lte" | "gt" | "lt";
  value: number | boolean;
};

export type EndingDef = {
  id: string;
  title: string;
  priority: number;
  result?: ResultType;
  conditions: EndingCondition[];
  incidentSummary: string;
  whyFooledLabel?: string;
  whyFooled: string[];
  damageExplanation?: Partial<Record<DamageType, string>>;
  tips: string[];
  hypotheticalDamage?: string[];
};

export type TimeEventDef = {
  id: string;
  checkAtSceneId: string;
  minElapsed: number;
  insertSceneId: string;
};

export type CompletedRun = {
  runId: string;
  completedAt?: string;
  episodeId: string;
  contentVersion?: number;
  endingId: string;
  result: ResultType;
  damage: DamageType[];
  recovery: string[];
  contained: boolean;
  reported: boolean;
  reportType: string | null;
  actions: UserAction[];
  durationMs: number;
};
