import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith(".") && !/\.[a-z]+$/i.test(specifier)) {
      return next(specifier + ".ts", context);
    }
    return next(specifier, context);
  },
});

const { episodeCatalog, getEpisodeEntry } = await import("../src/data/episodeCatalog.ts");
const { advance, evaluateActions, makeCompletedRun, makeInitialState, resolveEnding } =
  await import("../src/engine/gameEngine.ts");
const { validateEpisodes } = await import("../src/engine/validateEpisodes.ts");
const { exportRun, loadProgress, saveCompletedRun } = await import("../src/storage/storage.ts");

const ep1 = getEpisodeEntry("ep1").episode;
const ep2 = getEpisodeEntry("ep2").episode;
const ep3 = getEpisodeEntry("ep3").episode;
const mail = ["open-mail", "mail-1"];
const leak = [...mail, "open-suspicious-link", "submit-personal-info"];
const paid = [...leak, "pay", "submit-payment-info"];

function play(episode, actions, start = makeInitialState(episode)) {
  return actions.reduce((current, id) => {
    const next = advance(episode, current, id);
    assert.notEqual(next, current, `action ${id} was unavailable in ${current.sceneId}`);
    return next;
  }, start);
}

function completed(episode, actions, id = "run-1") {
  const run = makeCompletedRun(episode, play(episode, actions), id, 1500);
  assert.ok(run, "expected a completed run");
  return run;
}

function inMemoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

test("registry passes reference and reachable-ending validation", () => {
  assert.deepEqual(validateEpisodes(episodeCatalog), []);
  assert.equal(getEpisodeEntry("ep4").episode, undefined);
  assert.equal(getEpisodeEntry("ep5"), undefined);
});

test("validation detects broken browser references, conditions and unreachable endings", () => {
  const episode = structuredClone(ep1);
  episode.scenes.find((scene) => scene.kind === "browser").suggestedQueries.push("missing");
  episode.endings[0].conditions.push({ key: "typo", op: "eq", value: true });
  const problems = validateEpisodes([{ ...getEpisodeEntry("ep1"), episode }]).join("\n");
  assert.match(problems, /unknown browser query/);
  assert.match(problems, /invalid ending condition/);
  assert.match(problems, /unreachable ending: prevented/);
});

test("EP.01 can prevent damage without reporting or claiming official verification", () => {
  const run = play(ep1, [...mail, "finish-unreported"]);
  const record = makeCompletedRun(ep1, run, "unreported", 1000);
  assert.equal(record.result, "prevented");
  assert.equal(record.reported, false);
  assert.ok(evaluateActions(ep1, run).every(({ completed }) => !completed));
  assert.doesNotMatch(resolveEnding(run.state, ep1.endings).incidentSummary, /확인해/);
});

test("EP.01 opening a suspicious link and backing out counts as interrupted", () => {
  const run = completed(ep1, [...mail, "open-suspicious-link", "back", "finish-unreported"]);
  assert.equal(run.result, "interrupted");
  assert.deepEqual(run.damage, []);
});

test("EP.01 records distinct exposure types, including when mitigation succeeds", () => {
  const personal = completed(ep1, [...leak, "stop", "check-mobile-billing", "finish-unreported"]);
  const payment = completed(ep1, [...paid, "view-damage", "check-mobile-billing", "call-card", "finish-unreported"]);
  assert.equal(personal.result, "contained");
  assert.equal(payment.result, "contained");
  assert.deepEqual(personal.damage, ["personalInfo"]);
  assert.deepEqual(payment.damage, ["personalInfo", "paymentInfo", "financialLoss"]);
  assert.equal(payment.actions.find((a) => a.actionId === "call-card").timing, "after_damage");
  assert.equal(completed(ep1, [...paid, "view-damage", "warn-family", "finish-unreported"]).result, "unresolved");
});

test("EP.01 unmet response requirements remain unresolved regardless of reporting", () => {
  const noReport = completed(ep1, [...leak, "stop", "finish-unreported"]);
  const reported = completed(ep1, [...leak, "stop", "complete-response", "report:0"]);
  assert.equal(noReport.result, "unresolved");
  assert.equal(reported.result, "unresolved");
  assert.equal(reported.reported, true);
  assert.equal(reported.reportType, "피싱");
  assert.equal(completed(ep1, [...mail, "open-report", "report:2"]).result, "prevented");
});

test("actions sharing a destination remain distinct", () => {
  const deleted = play(ep2, ["check-sender", "block"]);
  const reported = play(ep2, ["check-sender", "report"]);
  assert.equal(deleted.sceneId, reported.sceneId);
  assert.equal(deleted.actions.at(-1).actionId, "block");
  assert.equal(reported.actions.at(-1).actionId, "report");
  assert.equal(reported.state.reportType, null);
  assert.equal(play(ep1, [...mail, "delete"]).actions.at(-1).actionId, "delete");
});

test("browser actions without transitions are ordered and repeated without collecting input", () => {
  const run = play(ep1, ["open-browser", "search-other", "search-official", "search-official", "page:official"]);
  assert.equal(run.sceneId, "browser");
  assert.deepEqual(run.actions.map((action) => action.actionId),
    ["open-browser", "search-other", "search-official", "search-official", "page:official"]);
  assert.deepEqual(run.actions.map((action) => action.sequence), [1, 2, 3, 4, 5]);
  assert.equal(run.elapsedTime, 4);
  assert.equal(evaluateActions(ep1, run).find((item) => item.actionId === "page:official").completed, true);
  assert.equal(advance(ep1, run, "private search input"), run);
});

test("EP.02 and EP.03 support safe and post-damage completion", () => {
  assert.equal(completed(ep2, ["delete", "finish-unreported"]).result, "prevented");
  assert.equal(completed(ep2, ["open-suspicious-link", "submit-personal-info", "view-damage", "change-password", "finish-unreported"]).result, "contained");
  assert.equal(completed(ep3, ["delete", "finish-unreported"]).result, "prevented");
  const damaged = ["open-suspicious-link", "submit-personal-info", "open-install-link", "install", "installation-complete"];
  const denied = completed(ep3, [...damaged, "deny", "finish-unreported"]);
  assert.equal(denied.result, "unresolved");
  assert.ok(denied.damage.includes("maliciousApp"));
  assert.equal(completed(ep3, [...damaged, "allow", "view-damage", "delete-app",
    "change-password", "check-finance", "complete-response", "report:0"]).result, "contained");
});

test("every EP.01 result grants one card and only completed runs are saved", () => {
  const routes = [
    [...mail, "finish-unreported"],
    [...mail, "open-suspicious-link", "back", "finish-unreported"],
    [...leak, "stop", "check-mobile-billing", "finish-unreported"],
    [...leak, "stop", "finish-unreported"],
  ];
  const storage = inMemoryStorage();
  assert.equal(makeCompletedRun(ep1, play(ep1, mail), "unfinished", 100), undefined);
  assert.deepEqual(loadProgress(storage).runs, []);
  for (const [index, actions] of routes.entries()) {
    const record = completed(ep1, actions, `run-${index}`);
    assert.equal(saveCompletedRun(record, storage), true);
    assert.equal(saveCompletedRun(record, storage), true);
  }
  assert.deepEqual(loadProgress(storage).cards, ["ep1"]);
  assert.equal(loadProgress(storage).runs.length, 4);
  assert.deepEqual(makeInitialState(ep1).actions, []);
  assert.deepEqual(makeInitialState(ep1).state.damage, []);
});

test("legacy cards survive storage upgrades and corrupt or inaccessible storage is handled", () => {
  const storage = inMemoryStorage({ "dtrc.collectedCards": '["ep2", null, "ep2"]', "dtrc.progress": "bad json" });
  assert.deepEqual(loadProgress(storage).cards, ["ep2"]);
  const record = completed(ep1, [...mail, "finish-unreported"]);
  assert.equal(saveCompletedRun(record, storage), true);
  assert.deepEqual(loadProgress(storage).cards, ["ep2", "ep1"]);
  const inaccessible = { getItem() { throw Error("blocked"); }, setItem() { throw Error("blocked"); } };
  assert.deepEqual(loadProgress(inaccessible).runs, []);
  assert.equal(saveCompletedRun(record, inaccessible), false);
  assert.equal(saveCompletedRun(record, inMemoryStorage({ "dtrc.progress": '{"version":2}' })), false);
});

test("completed records and JSON exports contain only predefined actions and no raw input", () => {
  const record = completed(ep1, [...leak, "stop", "finish-unreported"]);
  const exportData = JSON.parse(exportRun(record));
  assert.equal(Object.hasOwn(exportData, "runId"), false);
  assert.equal(exportData.actions.some((action) => action.actionId === "submit-personal-info"), true);
  assert.equal(exportData.actions.some((action) => Object.hasOwn(action, "label")), false);
  const run = play(ep1, [...mail, "open-suspicious-link"]);
  const supplied = advance(ep1, run, { id: "submit-personal-info", value: "sensitive-sample" });
  assert.equal(supplied, run);
  const storage = inMemoryStorage();
  saveCompletedRun(record, storage);
  assert.doesNotMatch(storage.getItem("dtrc.progress"), /sensitive-sample|formValue/);
});

test("time events are opt-in and only insert once", () => {
  const timed = { ...ep1, timeEvents: [{ id: "after-read", checkAtSceneId: "sender-check", minElapsed: 2, insertSceneId: "inbox" }] };
  const inserted = play(timed, [...mail, "check-sender"]);
  assert.equal(inserted.sceneId, "inbox");
  assert.equal(play(timed, ["mail-1", "check-sender"], inserted).sceneId, "sender-check");
  assert.equal(play(ep1, [...mail, "check-sender"]).sceneId, "sender-check");
});


test("normal mail is readable and deletable without finishing or hiding the incident", () => {
  const read = play(ep1, ["open-mail", "campus", "sender:campus", "back"]);
  assert.equal(read.state.episode["mail-read:campus"], true);
  assert.equal(read.state.episode["mail-read:mail-1"], undefined);
  assert.equal(evaluateActions(ep1, read).find((item) => item.actionId === "check-sender").completed, false);
  const removed = play(ep1, ["campus", "delete"], read);
  assert.equal(removed.sceneId, "inbox");
  assert.equal(removed.state.completed, false);
  assert.equal(advance(ep1, removed, "campus"), removed);
  const incident = play(ep1, ["mail-1", "block", "mail-1", "finish-unreported"], removed);
  assert.equal(incident.state.episode["mail-blocked:mail-1"], true);
  assert.equal(incident.state.episode["mail-read:mail-1"], true);
  assert.equal(incident.state.riskEntered, false);
  assert.equal(makeCompletedRun(ep1, incident, "normal-mail", 100).result, "prevented");
});

test("sample views change damage only on explicit submit and label the different actions", () => {
  const preview = play(ep1, [...mail, "open-suspicious-link"]);
  assert.deepEqual(preview.state.damage, []);
  assert.deepEqual(play(ep1, ["back"], preview).state.damage, []);
  const payment = play(ep1, [...leak, "pay"]);
  assert.deepEqual(payment.state.damage, ["personalInfo"]);
  const cancelled = play(ep1, ["back"], payment);
  assert.deepEqual(cancelled.state.damage, ["personalInfo"]);
  assert.equal(cancelled.actions.at(-1).label, "결제 중단");
  assert.equal(payment.actions.find((action) => action.actionId === "submit-personal-info").label, "모의 배송지 정보 제출");
  assert.equal(play(ep1, ["submit-payment-info"], payment).actions.at(-1).label, "모의 결제정보 제출");
});

test("optional response does not contain damage and unrelated card response is unavailable", () => {
  const personal = play(ep1, [...leak, "stop"]);
  assert.equal(advance(ep1, personal, "call-card"), personal);
  assert.equal(makeCompletedRun(ep1, play(ep1, ["warn-family", "finish-unreported"], personal),
    "support-only", 100).result, "unresolved");
  assert.equal(completed(ep1, [...paid, "view-damage", "call-card", "finish-unreported"]).result, "unresolved");
  assert.equal(completed(ep1, [...paid, "view-damage", "check-mobile-billing", "finish-unreported"]).result, "unresolved");
});

test("repeated finish actions cannot create another completed record; retry keeps existing data", () => {
  const storage = inMemoryStorage({ "dtrc.collectedCards": '["ep2"]' });
  const end = play(ep1, [...mail, "finish-unreported"]);
  assert.equal(advance(ep1, end, "finish-unreported"), end);
  const first = makeCompletedRun(ep1, end, "first", 100);
  const second = completed(ep1, ["finish-unreported"], "retry");
  assert.equal(makeCompletedRun(ep1, makeInitialState(ep1), "unfinished", 100), undefined);
  for (const run of [first, first, second]) assert.equal(saveCompletedRun(run, storage), true);
  assert.deepEqual(loadProgress(storage).runs.map((run) => run.runId), ["first", "retry"]);
  assert.deepEqual(loadProgress(storage).cards, ["ep2", "ep1"]);
  assert.doesNotMatch(storage.getItem("dtrc.progress"), /0427|새봄시|가상 인물/);
});
