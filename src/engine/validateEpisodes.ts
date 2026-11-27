import type { Episode, EpisodeCatalogEntry } from "../types/types";
import { advance, makeInitialState, resolveEnding } from "./gameEngine";
import { getSceneActions } from "./sceneActions";
import { damageLabels } from "./types";

function reachableEndings(episode: Episode): Set<string> {
  const sceneById = new Map(episode.scenes.map((scene) => [scene.id, scene]));
  const seen = new Set<string>();
  const reached = new Set<string>();
  const pending = [makeInitialState(episode)];
  const maxTime = Math.max(0, ...(episode.timeEvents ?? []).map((event) => event.minElapsed));
  while (pending.length) {
    const run = pending.pop()!;
    const { damage, recovery, episode: state, ...common } = run.state;
    const key = JSON.stringify([
      run.sceneId, Math.min(run.elapsedTime, maxTime),
      [...run.firedTimeEvents].sort(), [...damage].sort(), [...recovery].sort(),
      Object.entries(state).sort(([a], [b]) => a.localeCompare(b)), common,
    ]);
    if (seen.has(key)) continue;
    seen.add(key);
    const scene = sceneById.get(run.sceneId);
    if (!scene) continue;
    if (scene.kind === "ending") {
      const ending = resolveEnding(run.state, episode.endings);
      if (ending) reached.add(ending.id);
      continue;
    }
    for (const action of getSceneActions(scene, episode)) {
      const next = advance(episode, run, action.id);
      if (next !== run) pending.push({ ...next, actions: [] });
    }
  }
  return reached;
}

export function validateEpisodes(entries: EpisodeCatalogEntry[]): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  for (const entry of entries) {
    const issue = (message: string) => issues.push(`${entry.id}: ${message}`);
    if (!entry.id.trim() || ids.has(entry.id)) issue("empty or duplicate episode ID");
    ids.add(entry.id);
    const episode = entry.episode;
    if (!episode) continue;
    if (entry.id !== episode.id || entry.title !== episode.title) issue("registry and episode metadata disagree");

    const scenes = new Set(episode.scenes.map((scene) => scene.id));
    if (scenes.size !== episode.scenes.length || scenes.has("")) issue("empty or duplicate scene ID");
    if (!scenes.has(episode.startSceneId)) issue("missing start scene");
    if (episode.hubSceneId && !scenes.has(episode.hubSceneId)) issue("missing hub scene");

    const actionIds = new Set<string>();
    const recoveryIds = new Set<string>();
    const stateValues = new Map(Object.entries(episode.initialState ?? {}));
    for (const scene of episode.scenes) {
      const localIds = new Set<string>();
      for (const action of getSceneActions(scene, episode)) {
        if (!action.id.trim() || localIds.has(action.id)) issue(`empty or duplicate action in ${scene.id}: ${action.id}`);
        localIds.add(action.id);
        actionIds.add(action.id);
        if (action.goTo !== undefined && !scenes.has(action.goTo)) issue(`invalid destination for ${scene.id}/${action.id}: ${action.goTo}`);
        for (const id of action.effects?.recovery ?? []) recoveryIds.add(id);
        for (const [key, value] of Object.entries(action.effects?.episode ?? {})) {
          if (stateValues.has(key) && typeof stateValues.get(key) !== typeof value) issue(`inconsistent episode state: ${key}`);
          stateValues.set(key, value);
        }
        const time = action.effects?.timeCost ?? 0;
        if (!Number.isFinite(time) || time < 0) issue(`invalid time cost for ${action.id}`);
      }
      if (scene.kind !== "browser") continue;
      for (const query of scene.suggestedQueries) {
        if (!Object.hasOwn(scene.results, query)) issue(`unknown browser query: ${query}`);
      }
      for (const result of Object.values(scene.results)) {
        for (const item of result.items) {
          if (item.targetPageId && !Object.hasOwn(scene.pages, item.targetPageId)) issue(`unknown browser page: ${item.targetPageId}`);
        }
      }
      for (const [key, page] of Object.entries(scene.pages)) {
        if (key !== page.id) issue(`browser page key does not match ID: ${key}`);
        for (const segment of page.body) {
          if (segment.type !== "link") continue;
          const targetsPage = Boolean(segment.targetPageId);
          const targetsQuery = Boolean(segment.targetQuery);
          if (targetsPage === targetsQuery
            || (segment.targetPageId && !Object.hasOwn(scene.pages, segment.targetPageId))
            || (segment.targetQuery && !Object.hasOwn(scene.results, segment.targetQuery))) {
            issue(`invalid browser link in ${page.id}: ${segment.value}`);
          }
        }
      }
    }
    for (const event of episode.timeEvents ?? []) {
      if (!scenes.has(event.checkAtSceneId) || !scenes.has(event.insertSceneId)
        || !Number.isFinite(event.minElapsed) || event.minElapsed < 0) issue(`invalid time event: ${event.id}`);
    }
    for (const rule of episode.recommendedActions) {
      if (!actionIds.has(rule.actionId)) issue(`unknown recommended action: ${rule.actionId}`);
    }
    for (const [type, required] of Object.entries(episode.recoveryRequirements)) {
      if (!Object.hasOwn(damageLabels, type) || !required.length || required.some((id) => !recoveryIds.has(id))) {
        issue(`invalid recovery requirements: ${type}`);
      }
    }

    const endings = new Set(episode.endings.map((ending) => ending.id));
    if (endings.size !== episode.endings.length || endings.has("")) issue("empty or duplicate ending ID");
    const ordered = [...episode.endings].sort((a, b) => a.priority - b.priority);
    const fallback = ordered.at(-1);
    const isFallback = (ending: (typeof ordered)[number]) => !ending.result && !ending.conditions.length;
    if (!fallback || !isFallback(fallback) || ordered.filter(isFallback).length !== 1
      || ordered.some((ending) => ending !== fallback && ending.priority >= fallback.priority)) {
      issue("expected one fallback ending with the lowest precedence");
    }
    for (const ending of ordered) {
      for (const { key, op, value } of ending.conditions) {
        if (!stateValues.has(key) || typeof stateValues.get(key) !== typeof value
          || !(op === "eq" || (typeof value === "number" && ["gte", "lte", "gt", "lt"].includes(op)))) {
          issue(`invalid ending condition in ${ending.id}: ${key}`);
        }
      }
    }
    const reached = reachableEndings(episode);
    if (!reached.size) issue("no reachable ending");
    for (const ending of ordered) {
      if (ending !== fallback && !reached.has(ending.id)) issue(`unreachable ending: ${ending.id}`);
    }
  }
  return issues;
}
