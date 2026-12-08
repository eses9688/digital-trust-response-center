import { damageLabels } from "../engine/types";
import type { CompletedRun, UserAction } from "../engine/types";

const STORAGE_KEY = "dtrc.progress";
const LEGACY_KEY = "dtrc.collectedCards";
const VERSION = 1;

export function episodeProgressKey(episodeId: string, contentVersion?: number): string {
  return contentVersion === undefined ? episodeId : `${episodeId}:v${contentVersion}`;
}

type Progress = { version: number; runs: CompletedRun[]; cards: string[] };
type StorageAccess = Pick<Storage, "getItem" | "setItem">;

function parse(raw: string | null): unknown {
  try { return raw === null ? null : JSON.parse(raw); }
  catch { return null; }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
}

function isAction(value: unknown): value is UserAction {
  return isObject(value) && typeof value.actionId === "string" && typeof value.sceneId === "string"
    && Number.isInteger(value.sequence) && typeof value.elapsedTime === "number" && Number.isFinite(value.elapsedTime)
    && typeof value.label === "string" && (value.timing === "before_damage" || value.timing === "after_damage")
    && (value.reportType === undefined || typeof value.reportType === "string");
}

function isRun(value: unknown): value is CompletedRun {
  return isObject(value) && typeof value.runId === "string" && typeof value.episodeId === "string"
    && (value.contentVersion === undefined || (typeof value.contentVersion === "number" && Number.isInteger(value.contentVersion) && value.contentVersion > 1))
    && typeof value.endingId === "string"
    && ["prevented", "interrupted", "contained", "unresolved"].some((result) => result === value.result)
    && Array.isArray(value.damage) && value.damage.every((type) => typeof type === "string" && Object.hasOwn(damageLabels, type))
    && Array.isArray(value.recovery) && value.recovery.every((id) => typeof id === "string")
    && typeof value.contained === "boolean" && typeof value.reported === "boolean"
    && (value.reportType === null || typeof value.reportType === "string")
    && Array.isArray(value.actions) && value.actions.every(isAction)
    && typeof value.durationMs === "number" && Number.isFinite(value.durationMs) && value.durationMs >= 0;
}

function readProgress(storage: StorageAccess) {
  const stored = parse(storage.getItem(STORAGE_KEY));
  const legacy = stringList(parse(storage.getItem(LEGACY_KEY)));
  const supported = isObject(stored) && stored.version === VERSION;
  const runs = supported && Array.isArray(stored.runs) ? stored.runs.filter(isRun) : [];
  const cards = supported ? stringList(stored.cards) : [];
  const progress: Progress = { version: VERSION, runs, cards: [...new Set([...legacy, ...cards])] };
  return { progress, futureVersion: isObject(stored) && Number(stored.version) > VERSION };
}

export function loadProgress(storage?: StorageAccess): Progress {
  try { return readProgress(storage ?? localStorage).progress; }
  catch { return { version: VERSION, runs: [], cards: [] }; }
}

export function loadCollectedCards(): string[] {
  return loadProgress().cards;
}

export function saveCompletedRun(run: CompletedRun, storage?: StorageAccess): boolean {
  try {
    const target = storage ?? localStorage;
    const { progress, futureVersion } = readProgress(target);
    if (futureVersion) return false;
    if (progress.runs.some((entry) => entry.runId === run.runId)) return true;
    target.setItem(STORAGE_KEY, JSON.stringify({
      version: VERSION,
      runs: [...progress.runs, { ...run, completedAt: new Date().toISOString() }],
      cards: [...new Set([...progress.cards, episodeProgressKey(run.episodeId, run.contentVersion)])],
    }));
    return true;
  } catch {
    return false;
  }
}

export function exportRun(run: CompletedRun): string {
  const { episodeId, contentVersion, endingId, result, damage, recovery, contained, reported, reportType, durationMs } = run;
  return JSON.stringify({
    version: VERSION, episodeId, ...(contentVersion === undefined ? {} : { contentVersion }),
    endingId, result, damage, recovery, contained, reported, reportType, durationMs,
    actions: run.actions.map(({ actionId, sceneId, sequence, elapsedTime, timing }) => ({
      actionId, sceneId, sequence, elapsedTime, timing,
    })),
  }, null, 2);
}
