import type { CallTranscript, Episode, EpisodeCatalogEntry, StoryMedia } from "../types/types";
import { advance, makeInitialState, resolveEnding } from "./gameEngine";
import { getSceneActions } from "./sceneActions";
import { availableApps } from "../phone/navigation";
import { phoneAppKey } from "./phoneActions";
import { damageLabels } from "./types";

function validTranscript({ lines, audioPath }: CallTranscript): boolean {
  return lines.length > 0 && lines.every((line) => line.trim())
    && (!audioPath || /^\/audio\/[\w/-]+\.(mp3|ogg|wav|m4a)$/.test(audioPath));
}

function validStoryMedia({ title, frames, posterPath, videoPath }: StoryMedia): boolean {
  return Boolean(title.trim()) && frames.length > 0
    && frames.every(({ time, scene, caption }) => time.trim() && scene.trim() && caption.trim())
    && new Set(frames.map(({ time }) => time)).size === frames.length
    && (!posterPath || /^\/media\/[\w/-]+\.(png|jpg|jpeg|webp|avif)$/.test(posterPath))
    && (!videoPath || /^\/media\/[\w/-]+\.(mp4|webm|ogv)$/.test(videoPath));
}

function reachableEndings(episode: Episode): Set<string> {
  const sceneById = new Map(episode.scenes.map((scene) => [scene.id, scene]));
  const seen = new Set<string>();
  const scenarioActions = episode.scenes.flatMap((scene) => getSceneActions(scene, episode));
  // Read flags and UI-only values cannot change which endings are reachable.
  const relevantKeys = new Set([
    ...scenarioActions.flatMap((action) => [action.availableWhen, action.unavailableWhen]),
    ...episode.endings.flatMap((ending) => ending.conditions.map(({ key }) => key)),
  ]);
  const reached = new Set<string>();
  const pending = [makeInitialState(episode)];
  const maxTime = Math.max(0, ...(episode.timeEvents ?? []).map((event) => event.minElapsed));
  while (pending.length) {
    const run = pending.pop()!;
    const { damage, recovery, episode: state, ...common } = run.state;
    const key = JSON.stringify([
      run.sceneId, Math.min(run.elapsedTime, maxTime),
      [...run.firedTimeEvents].sort(), [...damage].sort(), [...recovery].sort(),
      Object.entries(state).filter(([key]) => relevantKeys.has(key)).sort(([a], [b]) => a.localeCompare(b)), common,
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

    const actionIds = new Set(episode.scenes.flatMap((scene) => getSceneActions(scene, episode).map((action) => action.id)));
    const recoveryIds = new Set<string>();
    const stateValues = new Map(Object.entries(episode.initialState ?? {}));
    for (const scene of episode.scenes) {
      const localIds = new Set<string>();
      for (const action of getSceneActions(scene, episode)) {
        if (!action.id.trim() || localIds.has(action.id)) issue(`empty or duplicate action in ${scene.id}: ${action.id}`);
        localIds.add(action.id);
        if (action.goTo !== undefined && !scenes.has(action.goTo)) issue(`invalid destination for ${scene.id}/${action.id}: ${action.goTo}`);
        for (const id of action.effects?.recovery ?? []) recoveryIds.add(id);
        for (const [key, value] of Object.entries(action.effects?.episode ?? {})) {
          if (stateValues.has(key) && typeof stateValues.get(key) !== typeof value) issue(`inconsistent episode state: ${key}`);
          stateValues.set(key, value);
        }
        const time = action.effects?.timeCost ?? 0;
        if (!Number.isFinite(time) || time < 0) issue(`invalid time cost for ${action.id}`);
      }
      if (scene.kind === "phone") {
        const apps = availableApps(scene, episode.initialState);
        if (!apps.length || (scene.initialApp && !apps.includes(scene.initialApp))) issue(`invalid phone apps: ${scene.id}`);
        const threads = new Set(scene.messenger?.map((thread) => thread.id));
        const messages = new Set(scene.messages?.map((message) => message.id));
        const contacts = new Set(scene.contacts?.map((contact) => contact.id));
        const notices = new Set(scene.notifications?.map((notice) => notice.id));
        const notificationApps = scene.installable
          ? availableApps(scene, { [phoneAppKey(scene.installable.id, "installed")]: true }) : apps;
        for (const [kind, ids] of [
          ["feed post", scene.feed?.map(({ id }) => id)],
          ["messenger thread", scene.messenger?.map(({ id }) => id)],
          ["account operation", scene.account?.operations.map(({ id }) => id)],
          ["login activity", scene.account?.activity.map(({ id }) => id)],
          ["shipment", scene.delivery?.shipments.map(({ id }) => id)],
          ["store app", scene.store?.apps.map(({ id }) => id)],
          ["permission", scene.installable?.permissions.map(({ id }) => id)],
          ["recovery step", scene.recovery?.map(({ id }) => id)],
        ] as const) {
          if (ids && (new Set(ids).size !== ids.length || ids.some((id) => !id.trim()))) {
            issue(`empty or duplicate phone ${kind}: ${scene.id}`);
          }
        }
        if (scene.calls && !validTranscript(scene.calls.transcript)) issue(`invalid incoming call transcript: ${scene.id}`);
        for (const contact of scene.contacts ?? []) {
          if (contact.verification?.call && (!scene.calls || !validTranscript(contact.verification.call))) {
            issue(`invalid saved contact call: ${contact.id}`);
          }
        }
        if (scene.finance) {
          const { balance, transactions, transfer } = scene.finance;
          const ids = new Set(transactions.map(({ id }) => id));
          if (!Number.isSafeInteger(balance) || !Number.isSafeInteger(transfer.amount)
            || transfer.amount <= 0 || balance < transfer.amount || ids.size !== transactions.length
            || ids.has("") || transactions.some(({ amount }) => !Number.isSafeInteger(amount))) {
            issue(`invalid phone finance data: ${scene.id}`);
          }
        }
        if (scene.installable && !scene.settings) issue(`installable app requires settings: ${scene.id}`);
        if (messages.size !== (scene.messages?.length ?? 0) || messages.has("")) issue(`empty or duplicate phone message: ${scene.id}`);
        if (contacts.size !== (scene.contacts?.length ?? 0) || contacts.has("")) issue(`empty or duplicate phone contact: ${scene.id}`);
        if (notices.size !== (scene.notifications?.length ?? 0) || notices.has("")) issue(`empty or duplicate phone notice: ${scene.id}`);
        for (const post of scene.feed ?? []) {
          if (post.link && !Object.hasOwn(scene.browser?.pages ?? {}, post.link.pageId)) {
            issue(`unknown feed browser page: ${post.link.pageId}`);
          }
          const commentIds = post.comments.map(({ id }) => id);
          if ((post.media && !validStoryMedia(post.media)) || (post.mediaEffects && !post.media)) {
            issue(`invalid feed media: ${post.id}`);
          }
          if (new Set(commentIds).size !== commentIds.length || commentIds.some((id) => !id.trim())
            || [post.views, post.likes].some((count) => !Number.isSafeInteger(count) || count < 0)) {
            issue(`invalid feed engagement data: ${post.id}`);
          }
        }
        for (const thread of scene.messenger ?? []) {
          if (thread.link && (!scene.browser || !Object.hasOwn(scene.browser.pages, thread.link.pageId))) {
            issue(`unknown messenger browser page: ${thread.link.pageId}`);
          }
          const history = thread.history.map(({ id }) => id);
          if (new Set(history).size !== history.length || history.some((id) => !id.trim())) {
            issue(`empty or duplicate messenger history ID: ${thread.id}`);
          }
        }
        if (scene.account?.operations.some(({ id }) => id === "activity")) issue("reserved account operation: activity");
        for (const message of scene.messages ?? []) {
          if (message.link && (!scene.browser || !Object.hasOwn(scene.browser.pages, message.link.pageId))) {
            issue(`unknown phone browser page: ${message.link.pageId}`);
          }
        }
        for (const notice of scene.notifications ?? []) {
          const target = notice.target;
          if (!notificationApps.includes(target.app)
            || (target.app === "messenger" && !threads.has(target.threadId))
            || (target.app === "messages" && !messages.has(target.messageId))
            || (target.app === "contacts" && target.contactId && !contacts.has(target.contactId))
            || (target.app === "browser" && target.pageId && !Object.hasOwn(scene.browser?.pages ?? {}, target.pageId))
            || (target.app === "finance" && target.page !== undefined && !["history", "support"].includes(target.page))
            || (notice.minElapsed !== undefined && (!Number.isFinite(notice.minElapsed) || notice.minElapsed < 0))
            || (notice.afterAction && !actionIds.has(notice.afterAction))) {
            issue(`invalid phone notification: ${notice.id}`);
          }
        }
      }
      const browser = scene.kind === "browser" ? scene : scene.kind === "phone" ? scene.browser : undefined;
      if (!browser) continue;
      if (browser.startPageId && !Object.hasOwn(browser.pages, browser.startPageId)) {
        issue(`unknown browser start page: ${browser.startPageId}`);
      }
      for (const query of browser.suggestedQueries) {
        if (!Object.hasOwn(browser.results, query)) issue(`unknown browser query: ${query}`);
      }
      for (const result of Object.values(browser.results)) {
        for (const item of result.items) {
          if (item.targetPageId && !Object.hasOwn(browser.pages, item.targetPageId)) issue(`unknown browser page: ${item.targetPageId}`);
        }
      }
      for (const [key, page] of Object.entries(browser.pages)) {
        if (key !== page.id) issue(`browser page key does not match ID: ${key}`);
        for (const segment of page.body) {
          if (segment.type === "media" && !validStoryMedia(segment.media)) issue(`invalid browser media: ${page.id}`);
          if (segment.type !== "link") continue;
          const targetsPage = Boolean(segment.targetPageId);
          const targetsQuery = Boolean(segment.targetQuery);
          if (targetsPage === targetsQuery
            || (segment.targetPageId && !Object.hasOwn(browser.pages, segment.targetPageId))
            || (segment.targetQuery && !Object.hasOwn(browser.results, segment.targetQuery))) {
            issue(`invalid browser link in ${page.id}: ${segment.value}`);
          }
        }
      }
    }
    for (const event of episode.timeEvents ?? []) {
      if (!scenes.has(event.checkAtSceneId) || !scenes.has(event.insertSceneId)
        || !Number.isFinite(event.minElapsed) || event.minElapsed < 0) issue(`invalid time event: ${event.id}`);
    }
    for (const observation of episode.resultObservations ?? []) {
      for (const action of observation.actions) {
        if (!actionIds.has(action.id)) issue(`unknown result observation action: ${action.id}`);
      }
    }
    for (const rule of episode.recommendedActions) {
      if (!actionIds.has(rule.actionId)) issue(`unknown recommended action: ${rule.actionId}`);
      if (rule.whenAction && !actionIds.has(rule.whenAction)) issue(`unknown recommended action prerequisite: ${rule.whenAction}`);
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
