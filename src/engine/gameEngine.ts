import type { Episode } from "../types/types";
import { getSceneActions } from "./sceneActions";
import type {
  CompletedRun, EndingCondition, EndingDef, GameState, ResultType, TimeEventDef, UserAction,
} from "./types";

export type RunState = {
  sceneId: string;
  state: GameState;
  elapsedTime: number;
  actions: UserAction[];
  firedTimeEvents: string[];
};

export function makeInitialState(episode: Episode): RunState {
  return {
    sceneId: episode.startSceneId,
    state: {
      riskEntered: false, damage: [], recovery: [], contained: false,
      reportType: null, completed: false, episode: episode.initialState ?? {},
    },
    elapsedTime: 0,
    actions: [],
    firedTimeEvents: [],
  };
}

export function checkTimeEvent(
  sceneId: string, elapsedTime: number, firedIds: string[], events: TimeEventDef[],
): TimeEventDef | undefined {
  return events.find((event) => event.checkAtSceneId === sceneId
    && !firedIds.includes(event.id) && elapsedTime >= event.minElapsed);
}

export function advance(episode: Episode, run: RunState, actionId: string): RunState {
  if (run.state.completed) return run;
  const scene = episode.scenes.find((item) => item.id === run.sceneId);
  const action = scene && getSceneActions(scene, episode).find((item) => item.id === actionId);
  if (!action || (action.whenDamage && !run.state.damage.includes(action.whenDamage))
    || (action.availableWhen && run.state.episode[action.availableWhen] !== true)
    || (action.unavailableWhen && run.state.episode[action.unavailableWhen] === true)) return run;
  if (scene?.kind === "response" && actionId === "complete-response" && !scene.finishGoTo
    && !scene.actions.every(({ id }) => run.state.recovery.includes(id))) return run;

  const effects = action.effects;
  const elapsedTime = run.elapsedTime + (effects?.timeCost ?? 0);
  const damage = [...new Set([...run.state.damage, ...(effects?.damage ?? [])])];
  const priorRecovery = run.state.recovery.filter((id) => !effects?.resetRecovery?.includes(id));
  const recovery = [...new Set([...priorRecovery, ...(effects?.recovery ?? [])])];
  const contained = damage.length > 0 && damage.every((type) => {
    const required = episode.recoveryRequirements[type];
    return required !== undefined && required.length > 0 && required.every((id) => recovery.includes(id));
  });
  const timeEvent = action.goTo
    ? checkTimeEvent(action.goTo, elapsedTime, run.firedTimeEvents, episode.timeEvents ?? [])
    : undefined;
  const sceneId = timeEvent?.insertSceneId ?? action.goTo ?? run.sceneId;

  return {
    sceneId,
    elapsedTime,
    firedTimeEvents: timeEvent ? [...run.firedTimeEvents, timeEvent.id] : run.firedTimeEvents,
    actions: [...run.actions, {
      actionId, sceneId: run.sceneId, sequence: run.actions.length + 1,
      elapsedTime, timing: run.state.damage.length ? "after_damage" : "before_damage",
      label: action.label,
      ...(action.reportType ? { reportType: action.reportType } : {}),
    }],
    state: {
      riskEntered: run.state.riskEntered || effects?.riskEntered === true,
      damage, recovery, contained,
      reportType: action.reportType ?? run.state.reportType,
      completed: episode.scenes.some((item) => item.id === sceneId && item.kind === "ending"),
      episode: { ...run.state.episode, ...effects?.episode },
    },
  };
}

export function classifyResult(state: GameState): ResultType {
  if (state.damage.length) return state.contained ? "contained" : "unresolved";
  return state.riskEntered ? "interrupted" : "prevented";
}

function conditionMatches(state: GameState, { key, op, value }: EndingCondition): boolean {
  const actual = state.episode[key];
  if (op === "eq") return actual === value;
  if (typeof actual !== "number" || typeof value !== "number") return false;
  switch (op) {
    case "gte": return actual >= value;
    case "lte": return actual <= value;
    case "gt": return actual > value;
    case "lt": return actual < value;
  }
}

export function resolveEnding(state: GameState, endings: EndingDef[]): EndingDef | undefined {
  const result = classifyResult(state);
  return [...endings].sort((a, b) => a.priority - b.priority).find((ending) =>
    (!ending.result || ending.result === result)
      && ending.conditions.every((condition) => conditionMatches(state, condition)),
  );
}

export function evaluateActions(episode: Episode, run: RunState) {
  return episode.recommendedActions.filter((rule) =>
    (!rule.whenDamage || run.state.damage.includes(rule.whenDamage))
    && (!rule.whenAction || run.actions.some(({ actionId }) => actionId === rule.whenAction)),
  ).map((rule) => ({
    ...rule,
    completed: run.actions.some((action) =>
      action.actionId === rule.actionId && (!rule.timing || action.timing === rule.timing),
    ),
  }));
}

export function makeCompletedRun(
  episode: Episode, run: RunState, runId: string, durationMs: number,
): CompletedRun | undefined {
  if (!run.state.completed) return undefined;
  const ending = resolveEnding(run.state, episode.endings);
  if (!ending) return undefined;
  return {
    runId, episodeId: episode.id, endingId: ending.id,
    ...(episode.contentVersion === undefined ? {} : { contentVersion: episode.contentVersion }),
    result: classifyResult(run.state), damage: run.state.damage, recovery: run.state.recovery,
    contained: run.state.contained, reported: run.state.reportType !== null,
    reportType: run.state.reportType, actions: run.actions, durationMs: Math.max(0, durationMs),
  };
}
