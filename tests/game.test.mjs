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
const { availableApps, initialNavigation, navigatePhone } = await import("../src/phone/navigation.ts");
const phone = ep2.scenes.find((scene) => scene.kind === "phone");
const ep2Link = ["sms-open:delivery", "sms-link:delivery", "open-suspicious-form"];
const ep3 = getEpisodeEntry("ep3").episode;
const phone3 = ep3.scenes.find((scene) => scene.kind === "phone");
const visitHealth = ["sms-open:screening", "sms-link:screening", "page:health-download"];
const installHealth = [...visitHealth, "download-health-app", "start-health-install", "installation-complete"];
const launchHealth = [...installHealth, "app-launch:health-viewer"];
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
  const deleted = play(ep2, ["sms-open:delivery", "sms-delete:delivery"]);
  const blocked = play(ep2, ["sms-open:delivery", "sms-block:delivery"]);
  assert.equal(deleted.sceneId, blocked.sceneId);
  assert.equal(deleted.actions.at(-1).actionId, "sms-delete:delivery");
  assert.equal(blocked.actions.at(-1).actionId, "sms-block:delivery");
  assert.equal(blocked.state.reportType, null);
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
  assert.equal(completed(ep2, ["sms-open:delivery", "sms-delete:delivery", "finish-unreported"]).result, "prevented");
  assert.equal(completed(ep2, [...ep2Link, "submit-personal-info", "view-damage", "check-mobile-billing", "finish-unreported"]).result, "contained");
  assert.equal(completed(ep3, ["finish-unreported"]).result, "prevented");
  const denied = completed(ep3, [...launchHealth, "permission-deny:sms", "permission-deny:contacts", "finish-unreported"]);
  assert.equal(denied.result, "unresolved");
  assert.deepEqual(denied.damage, ["maliciousApp"]);
  assert.equal(completed(ep3, [...launchHealth, "permission-allow:sms", "app-remove:health-viewer",
    "review-message-activity", "sms-report:screening", "report:0"]).result, "contained");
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


test("phone app and detail navigation preserves state and returns to the previous app", () => {
  assert.deepEqual(availableApps(phone), ["messages", "browser", "contacts", "delivery", "recovery"]);
  const start = initialNavigation(phone);
  assert.equal(start.active, "home");
  const message = navigatePhone(start, { type: "detail", app: "messages", id: "delivery" });
  const web = navigatePhone(message, { type: "open", app: "browser" });
  assert.equal(web.active, "browser");
  let back = navigatePhone(web, { type: "back" });
  assert.equal(back.active, "messages");
  assert.deepEqual(back.pages.messages, ["delivery"]);
  const home = navigatePhone(back, { type: "home" });
  const recents = navigatePhone(home, { type: "recent" });
  const resume = navigatePhone(recents, { type: "open", app: "messages" });
  assert.deepEqual(resume.pages.messages, ["delivery"]);
  assert.deepEqual(resume.openApps, ["messages", "browser"]);
  back = navigatePhone(resume, { type: "back" });
  assert.deepEqual(back.pages.messages, []);
  assert.deepEqual(initialNavigation(phone), start);
  assert.deepEqual(availableApps({ ...phone, contacts: undefined, browser: undefined, delivery: undefined, recovery: undefined }), ["messages"]);
});

test("phone actions distinguish reading, checking, deleting, blocking, contacting and reporting", () => {
  const run = play(ep2, ["sms-open:campus", "sms-delete:campus", "sms-open:delivery",
    "sms-sender:delivery", "sms-block:delivery", "contact:carrier", "sms-report:delivery", "back",
    "page:carrier", "finish-unreported"]);
  assert.deepEqual(run.actions.map(({ actionId }) => actionId), ["sms-open:campus", "sms-delete:campus",
    "sms-open:delivery", "sms-sender:delivery", "sms-block:delivery", "contact:carrier",
    "sms-report:delivery", "back", "page:carrier", "finish-unreported"]);
  assert.equal(run.state.episode["sms-read:delivery"], true);
  assert.equal(run.state.episode["sms-deleted:campus"], true);
  assert.equal(run.state.episode["sms-blocked:010-••••-3084"], true);
  assert.equal(run.state.reportType, null);
  assert.equal(makeCompletedRun(ep2, run, "phone", 100).result, "prevented");
  assert.deepEqual(makeInitialState(ep2).state.episode, {});
  assert.deepEqual(makeInitialState(ep1).state.episode, { moneyLost: 0 });
});

test("phone link and form return keep incident state until the player explicitly finishes", () => {
  const inspected = play(ep2, ep2Link);
  assert.equal(inspected.state.riskEntered, true);
  assert.equal(inspected.state.completed, false);
  assert.deepEqual(inspected.state.damage, []);
  const returned = play(ep2, ["back"], inspected);
  assert.equal(returned.sceneId, "phone");
  assert.equal(returned.state.episode["sms-read:delivery"], true);
  assert.equal(makeCompletedRun(ep2, returned, "unfinished", 100), undefined);
  assert.equal(makeCompletedRun(ep2, play(ep2, ["finish-unreported"], returned), "interrupt", 100).result,
    "interrupted");
});

test("phone content validation finds dangling browser and notification references", () => {
  const entry = structuredClone(getEpisodeEntry("ep2"));
  const device = entry.episode.scenes.find((scene) => scene.kind === "phone");
  device.messages.find((item) => item.link).link.pageId = "missing";
  device.notifications[0].afterAction = "missing";
  assert.match(validateEpisodes([entry]).join("\n"), /unknown phone browser page: missing/);
  assert.match(validateEpisodes([entry]).join("\n"), /invalid phone notification/);
});

test("phone searches store only predefined actions and never contact or search inputs", () => {
  const run = completed(ep2, ["search-other", "contact:friend", "page:carrier", "finish-unreported"]);
  const storage = inMemoryStorage();
  assert.equal(saveCompletedRun(run, storage), true);
  const raw = storage.getItem("dtrc.progress");
  assert.match(raw, /search-other/);
  assert.doesNotMatch(raw, /010-|0618|rawQuery|phoneState/);
  assert.doesNotMatch(exportRun(run), /정하람|0618/);
});


test("EP.02 compares delivery details and uses a response appropriate to delivery information exposure", () => {
  const verified = play(ep2, ["sms-open:campus", "sms-delete:campus", "shipment:tumbler", "delivery-support", "finish-unreported"]);
  assert.equal(makeCompletedRun(ep2, verified, "delivery", 120).result, "prevented");
  assert.ok(evaluateActions(ep2, verified).find((item) => item.actionId === "shipment:tumbler").completed);
  assert.ok(!evaluateActions(ep2, verified).find((item) => item.actionId === "check-mobile-billing"));
  const exposed = play(ep2, [...ep2Link, "submit-personal-info", "view-damage"]);
  assert.deepEqual(exposed.state.damage, ["personalInfo"]);
  assert.equal(advance(ep2, exposed, "change-password"), exposed);
  assert.equal(makeCompletedRun(ep2, play(ep2, ["finish-unreported"], exposed), "unresolved", 100).result, "unresolved");
  assert.equal(makeCompletedRun(ep2, play(ep2, ["check-mobile-billing", "finish-unreported"], exposed), "contained", 100).result, "contained");
  assert.ok(ep2.scenes.every((scene) => scene.kind !== "quiz"));
});

test("EP.03 official publisher and contact checks are safe and logged", () => {
  const official = play(ep3, ["contact:official-health", "search-health", "page:health-official", "store-app:health-official", "finish-unreported"]);
  assert.equal(makeCompletedRun(ep3, official, "official", 200).result, "prevented");
  assert.equal(evaluateActions(ep3, official).find((item) => item.actionId === "store-app:health-official").completed, true);
  assert.ok(!availableApps(phone3, official.state.episode).includes("installed"));
  assert.ok(ep3.scenes.every((scene) => scene.kind !== "quiz"));
});

test("EP.03 download and either form or install cancellation cause no install damage", () => {
  const initial = makeInitialState(ep3);
  assert.equal(advance(ep3, initial, "start-health-install"), initial);
  assert.equal(advance(ep3, initial, "permission-allow:sms"), initial);
  assert.equal(completed(ep3, ["sms-open:screening", "sms-link:screening", "open-health-form", "back", "finish-unreported"]).result, "interrupted");
  const download = play(ep3, [...visitHealth, "download-health-app"]);
  assert.ok(download.state.episode["phone-app:health-viewer:downloaded"]);
  assert.ok(!availableApps(phone3, download.state.episode).includes("installed"));
  const cancelled = play(ep3, ["start-health-install", "cancel-install", "finish-unreported"], download);
  assert.deepEqual(cancelled.state.damage, []);
  assert.equal(makeCompletedRun(ep3, cancelled, "cancelled", 100).result, "interrupted");
});

test("EP.03 permission denial is distinct from granting, app removal retains the damage history", () => {
  const installed = play(ep3, installHealth);
  assert.ok(availableApps(phone3, installed.state.episode).includes("installed"));
  assert.equal(installed.state.episode["phone-app:health-viewer:launched"], false);
  const denied = play(ep3, ["app-launch:health-viewer", "permission-deny:sms", "permission-deny:contacts"], installed);
  assert.equal(denied.state.episode["phone-app:health-viewer:permission:sms"], 1);
  assert.deepEqual(denied.state.damage, ["maliciousApp"]);
  const partiallyGranted = play(ep3, [...launchHealth, "permission-allow:sms", "permission-deny:contacts"]);
  assert.deepEqual(partiallyGranted.state.damage, ["maliciousApp", "smsAccessRisk"]);
  const revoked = play(ep3, ["permission-revoke:sms"], partiallyGranted);
  assert.equal(revoked.state.episode["phone-app:health-viewer:permission:sms"], 3);
  const removed = play(ep3, ["app-remove:health-viewer"], revoked);
  assert.deepEqual(removed.state.damage, ["maliciousApp", "smsAccessRisk"]);
  assert.ok(!availableApps(phone3, removed.state.episode).includes("installed"));
  assert.equal(removed.state.episode["phone-app:health-viewer:removed"], true);
  assert.equal(makeCompletedRun(ep3, play(ep3, ["finish-unreported"], removed), "removed", 100).result, "unresolved");
  assert.equal(makeCompletedRun(ep3, play(ep3, ["review-message-activity", "finish-unreported"], removed), "reviewed", 100).result, "contained");
});

test("EP.03 all exposures require distinct mitigation and reinstall reopens the removal requirement", () => {
  const all = play(ep3, ["sms-open:screening", "sms-link:screening", "open-health-form", "submit-personal-info",
    ...installHealth.slice(2), "app-launch:health-viewer", "permission-allow:sms", "permission-allow:contacts",
    "app-remove:health-viewer", "review-message-activity", "warn-contacts", "check-mobile-billing"]);
  assert.deepEqual(all.state.damage, ["personalInfo", "maliciousApp", "smsAccessRisk", "contactsAccessRisk"]);
  assert.equal(all.state.contained, true);
  const reinstalled = play(ep3, ["start-health-install", "installation-complete"], all);
  assert.equal(reinstalled.state.contained, false);
  assert.deepEqual(reinstalled.state.damage, all.state.damage);
});
