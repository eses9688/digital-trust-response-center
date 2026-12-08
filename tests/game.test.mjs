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

const { episodeCatalog, getEpisodeEntry, getEpisodeForRecord } = await import("../src/data/episodeCatalog.ts");
const { advance, evaluateActions, makeCompletedRun, makeInitialState, resolveEnding } =
  await import("../src/engine/gameEngine.ts");
const { validateEpisodes } = await import("../src/engine/validateEpisodes.ts");
const { exportRun, loadProgress, saveCompletedRun } = await import("../src/storage/storage.ts");

const ep1 = getEpisodeEntry("ep1").episode;
const ep2 = getEpisodeEntry("ep2").episode;
const { availableApps, initialNavigation, navigatePhone, notificationReady } = await import("../src/phone/navigation.ts");
const phone = ep2.scenes.find((scene) => scene.kind === "phone");
const ep2Link = ["sms-open:delivery", "sms-link:delivery", "open-suspicious-form"];
const ep3 = getEpisodeEntry("ep3").episode;
const ep4 = getEpisodeEntry("ep4").episode;
const phone4 = ep4.scenes.find((scene) => scene.kind === "phone");
const album4 = ["dm-open:haram", "dm-link:haram", "open-sns-form"];
const exposure4 = [...album4, "submit-sns-credentials"];
const takeover4 = [...exposure4, "approve-sns-session"];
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
  assert.equal(getEpisodeEntry("ep4").episode.title, "친구가 메시지를 보냈습니다");
  assert.equal(getEpisodeEntry("ep5").episode.title, "요약만 부탁했는데");
  assert.equal(getEpisodeEntry("ep6").episode.title, "후기 300개가 전부 좋았다");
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


test("EP.04 distinguishes familiar profiles and in-app replies from independent verification", () => {
  const chat = play(ep4, ["dm-open:club", "dm-reply:club:ack", "dm-open:haram", "dm-profile:haram", "dm-reply:haram:confirm"]);
  assert.equal(chat.state.episode["dm-read:club"], true);
  assert.equal(chat.state.episode["sns:request-seen"], true);
  assert.equal(chat.state.riskEntered, false);
  assert.equal(evaluateActions(ep4, chat).find((item) => item.actionId === "contact-verify:haram").completed, false);
  const verified = play(ep4, ["contact:haram", "contact-verify:haram", "dm-end:haram", "finish-unreported"], chat);
  assert.equal(evaluateActions(ep4, verified).find((item) => item.actionId === "contact-verify:haram").completed, true);
  assert.equal(makeCompletedRun(ep4, verified, "ep4-safe", 120).result, "prevented");
});

test("EP.04 opening and cancelling the simulated submission is interrupted, without exposure", () => {
  const opened = play(ep4, album4);
  assert.equal(opened.state.riskEntered, true);
  assert.equal(opened.state.completed, false);
  assert.deepEqual(opened.state.damage, []);
  assert.equal(completed(ep4, [...album4, "back", "finish-unreported"]).result, "interrupted");
});

test("EP.04 exposed credentials do not imply takeover and need only password replacement", () => {
  const exposed = play(ep4, exposure4);
  assert.deepEqual(exposed.state.damage, ["credentials"]);
  assert.equal(advance(ep4, exposed, "account-end-sessions"), exposed);
  assert.equal(completed(ep4, [...exposure4, "dismiss-sns-session", "finish-unreported"]).result, "unresolved");
  const mitigated = play(ep4, ["account-password"], exposed);
  assert.equal(advance(ep4, mitigated, "approve-sns-session"), mitigated);
  const end = makeCompletedRun(ep4, play(ep4, ["finish-unreported"], mitigated), "cred", 100);
  assert.equal(end.result, "contained");
  assert.deepEqual(end.damage, ["credentials"]);
  assert.equal(end.reported, false);
});

test("EP.04 takeover requires recovery, password replacement and session termination, not MFA alone", () => {
  const compromised = play(ep4, takeover4);
  assert.equal(compromised.state.episode["sns:account-locked"], true);
  assert.equal(advance(ep4, compromised, "account-password"), compromised);
  assert.equal(completed(ep4, [...takeover4, "account-mfa", "finish-unreported"]).result, "unresolved");
  const recovered = play(ep4, ["account-activity", "account-recover", "account-password", "account-end-sessions"], compromised);
  assert.equal(recovered.state.episode["sns:other-session"], false);
  assert.equal(recovered.state.episode["sns:takeover-seen"], true);
  assert.equal(recovered.state.contained, true);
  assert.deepEqual(recovered.state.damage, ["credentials", "accountTakeover"]);
  const result = makeCompletedRun(ep4, play(ep4, ["dm-report:haram", "report:0"], recovered), "takeover", 200);
  assert.equal(result.result, "contained");
  assert.equal(result.reportType, "계정 탈취 및 지인 사칭");
});

test("EP.04 blocking is independent of reporting and prevents further thread links or replies", () => {
  const blocked = play(ep4, ["dm-open:haram", "dm-block:haram"]);
  assert.equal(advance(ep4, blocked, "dm-link:haram"), blocked);
  assert.equal(advance(ep4, blocked, "dm-reply:haram:confirm"), blocked);
  const cancelled = play(ep4, ["dm-report:haram", "back", "finish-unreported"], blocked);
  assert.equal(cancelled.state.reportType, null);
  assert.equal(makeCompletedRun(ep4, cancelled, "block", 100).result, "prevented");
});

test("EP.04 mobile detail navigation and completion storage remain isolated between runs", () => {
  const base = initialNavigation(phone4);
  const chat = navigatePhone(base, { type: "detail", app: "messenger", id: "haram" });
  const contact = navigatePhone(chat, { type: "open", app: "contacts" });
  assert.deepEqual(navigatePhone(contact, { type: "back" }).pages.messenger, ["haram"]);
  assert.deepEqual(initialNavigation(phone4), base);
  assert.ok(!availableApps(phone).includes("messenger"));
  const storage = inMemoryStorage();
  const run = completed(ep4, ["search-other", ...exposure4, "finish-unreported"]);
  assert.equal(saveCompletedRun(run, storage), true);
  assert.equal(saveCompletedRun(run, storage), true);
  assert.deepEqual(loadProgress(storage).cards, ["ep4"]);
  assert.equal(loadProgress(storage).runs.length, 1);
  assert.doesNotMatch(storage.getItem("dtrc.progress"), /0438|haram_campus|sns:pending|체험용 계정/);
  assert.doesNotMatch(exportRun(run), /0438|haram_campus|체험용 계정|runId/);
});

test("EP.04 validator catches dangling thread links, notifications and result observations", () => {
  const entry = structuredClone(getEpisodeEntry("ep4"));
  const device = entry.episode.scenes.find((scene) => scene.kind === "phone");
  device.messenger[1].link.pageId = "missing";
  device.notifications[0].target.threadId = "missing";
  entry.episode.resultObservations[0].actions[0].id = "missing";
  // Reference checks inspect every scene; the registry test covers full reachability.
  entry.episode.startSceneId = "ending";
  entry.episode.endings = entry.episode.endings.filter(({ id }) => id === "fallback");
  const issues = validateEpisodes([entry]).join("\n");
  assert.match(issues, /unknown messenger browser page: missing/);
  assert.match(issues, /invalid phone notification: dm-arrived/);
  assert.match(issues, /unknown result observation action: missing/);
});

const ep5 = getEpisodeForRecord("ep5");
const phone5 = ep5.scenes.find((scene) => scene.kind === "phone");
const received5 = ["call-accept", "call-transcript", "call-end"];
const transfer5 = [...received5, "finance-prepare", "finance-confirm"];

test("EP.05 answering, showing subtitles and hanging up do not cause damage", () => {
  const initial = makeInitialState(ep5);
  assert.equal(initialNavigation(phone5).active, "calls");
  assert.deepEqual(availableApps(phone5), ["calls", "messages", "contacts", "finance"]);
  assert.equal(advance(ep5, initial, "call-transcript"), initial);
  const run = play(ep5, received5);
  assert.deepEqual(run.state.damage, []);
  assert.equal(advance(ep5, run, "call-accept"), run);
  assert.equal(completed(ep5, [...received5, "finish-unreported"]).result, "prevented");
});

test("EP.05 same-number callback and opening a contact never count as independent verification", () => {
  const run = play(ep5, ["call-decline", "call-callback", "call-transcript", "call-end", "contact:yeon"]);
  assert.equal(evaluateActions(ep5, run)[0].completed, false);
  const verified = play(ep5, ["contact-verify:yeon", "call-saved-end:yeon"], run);
  assert.equal(evaluateActions(ep5, verified)[0].completed, true);
  assert.notEqual(run.actions[1].actionId, verified.actions.at(-2).actionId);
});

test("EP.05 preparing and cancelling an unconfirmed transfer is interrupted and never debits", () => {
  const initial = makeInitialState(ep5);
  assert.equal(advance(ep5, initial, "finance-prepare"), initial);
  assert.equal(advance(ep5, initial, "finance-confirm"), initial);
  const cancelled = play(ep5, [...received5, "finance-prepare", "finance-cancel"]);
  assert.equal(advance(ep5, cancelled, "finance-confirm"), cancelled);
  assert.deepEqual(cancelled.state.damage, []);
  assert.equal(makeCompletedRun(ep5, play(ep5, ["finish-unreported"], cancelled), "cancelled", 1500).result, "interrupted");
});

test("EP.05 only a confirmed transfer causes financial loss, and response preserves the loss", () => {
  assert.equal(completed(ep5, [...transfer5, "phone-report", "report:0"]).result, "unresolved");
  const sent = play(ep5, transfer5);
  assert.equal(advance(ep5, sent, "finance-confirm"), sent);
  assert.equal(advance(ep5, sent, "finance-prepare"), sent);
  const run = completed(ep5, [...transfer5, "finance-history", "finance-support", "finance-response", "finish-unreported"]);
  assert.deepEqual(run.damage, ["financialLoss"]);
  assert.deepEqual(run.recovery, ["finance-response"]);
  assert.equal(run.result, "contained");
  assert.equal(run.reported, false);
});

test("EP.05 follow-up notices are gated by virtual elapsed time and explicit actions", () => {
  const ready = (notice, run) => notificationReady(notice, run.state.episode, run.elapsedTime, run.actions.map(({ actionId }) => actionId));
  const [followup, transfer, response] = phone5.notifications;
  const declined = play(ep5, ["call-decline"]);
  assert.equal(ready(followup, declined), false);
  assert.equal(ready(followup, play(ep5, ["call-history"], declined)), true);
  assert.equal(ready(followup, play(ep5, received5)), true);
  assert.equal(ready(transfer, play(ep5, [...received5, "finance-prepare"])), false);
  const sent = play(ep5, transfer5);
  assert.equal(ready(transfer, sent), true);
  assert.equal(ready(response, sent), false);
  assert.equal(ready(response, play(ep5, ["finance-response"], sent)), true);
  assert.equal(new Set(phone5.notifications.map(({ id }) => id)).size, 3);
});

test("EP.05 saves completed outcomes and card without phone data, audio or financial identifiers", () => {
  const storage = inMemoryStorage();
  const run = completed(ep5, [...transfer5, "finish-unreported"], "ep5-loss");
  assert.equal(makeCompletedRun(ep5, play(ep5, transfer5), "active", 300), undefined);
  saveCompletedRun(run, storage);
  assert.deepEqual(loadProgress(storage).cards, ["ep5"]);
  assert.equal(loadProgress(storage).runs.length, 1);
  assert.doesNotMatch(JSON.stringify({ progress: loadProgress(storage), export: exportRun(run) }),
    /7824|3140|0907|2031|80000|한도현|수화기 너머|audioPath/);
  assert.match(JSON.stringify(exportRun(run)), /finance-confirm/);
  const retry = makeInitialState(ep5);
  assert.deepEqual(retry.state.damage, []);
  assert.equal(retry.actions.length, 0);
  assert.deepEqual(makeInitialState(ep4).state.episode, ep4.initialState ?? {});
});

test("EP.05 content validation catches broken call media, finance data and notice references", () => {
  const entry = structuredClone({ ...getEpisodeEntry("ep5"), episode: ep5, title: ep5.title });
  const episode = entry.episode;
  const device = episode.scenes.find(({ kind }) => kind === "phone");
  device.calls.transcript.audioPath = "https://example.test/call.mp3";
  device.contacts[0].verification.call.lines = [];
  device.finance.transfer.amount = device.finance.balance + 1;
  device.notifications[1].afterAction = "missing";
  episode.startSceneId = "ending";
  episode.endings = episode.endings.filter(({ id }) => id === "fallback");
  const issues = validateEpisodes([entry]).join("\n");
  assert.match(issues, /invalid incoming call transcript/);
  assert.match(issues, /invalid saved contact call/);
  assert.match(issues, /invalid phone finance data/);
  assert.match(issues, /invalid phone notification: transfer-result/);
});

const ep6 = getEpisodeForRecord("ep6");
const phone6 = ep6.scenes.find(({ kind }) => kind === "phone");
const offer6 = ["feed-open:clip", "feed-link:clip", "page:offer"];
const paid6 = [...offer6, "finance-prepare", "finance-confirm"];

test("EP.06 feed exploration, saving and blocking are neutral for the investment result", () => {
  assert.equal(initialNavigation(phone6).active, "feed");
  assert.deepEqual(availableApps(phone6), ["feed", "browser", "finance"]);
  assert.equal(phone6.feed.length, 4);
  const run = completed(ep6, [
    "feed-open:campus", "feed-media:campus", "feed-profile:campus", "feed-comments:campus",
    "feed-save:campus", "feed-block:campus", "finish-unreported",
  ]);
  assert.equal(run.result, "prevented");
  assert.deepEqual(run.damage, []);
});

test("EP.06 search results alone do not count as official comparison or registry verification", () => {
  const run = play(ep6, [...offer6, "search-analyst", "search-registry"]);
  assert.equal(advance(ep6, run, "compare-investment-source"), run);
  assert.equal(evaluateActions(ep6, run).find(({ actionId }) => actionId === "page:registry").completed, false);
  const checked = play(ep6, [
    "feed-media:clip", "page:official", "page:original", "compare-investment-source", "page:registry",
  ], run);
  assert.equal(evaluateActions(ep6, checked).find(({ actionId }) => actionId === "compare-investment-source").completed, true);
  assert.equal(evaluateActions(ep6, checked).find(({ actionId }) => actionId === "page:registry").completed, true);
  assert.deepEqual(checked.state.damage, []);
  assert.equal(checked.state.riskEntered, false);
});

test("EP.06 sharing, deleting and correcting are independent of financial results", () => {
  const initial = makeInitialState(ep6);
  assert.equal(advance(ep6, initial, "feed-remove-share:clip"), initial);
  assert.equal(advance(ep6, initial, "feed-correct:clip"), initial);
  assert.equal(evaluateActions(ep6, initial).some(({ actionId }) => actionId === "feed-correct:clip"), false);
  const shared = play(ep6, ["feed-open:clip", "feed-share:clip"]);
  const corrected = play(ep6, ["feed-remove-share:clip", "feed-correct:clip", "finish-unreported"], shared);
  const run = makeCompletedRun(ep6, corrected, "ep6-shared", 1000);
  assert.equal(run.result, "prevented");
  assert.deepEqual(run.damage, []);
  assert.equal(corrected.state.episode["feed-shared:clip"], true);
  assert.equal(corrected.state.episode["feed-share-active:clip"], false);
  assert.equal(evaluateActions(ep6, corrected).find(({ actionId }) => actionId === "feed-correct:clip").completed, true);
  assert.deepEqual(run.actions.map(({ actionId }) => actionId).slice(1, 4),
    ["feed-share:clip", "feed-remove-share:clip", "feed-correct:clip"]);
});

test("EP.06 viewing the offer remains preventive and cancelling investment causes no damage", () => {
  const initial = makeInitialState(ep6);
  assert.equal(advance(ep6, initial, "finance-prepare"), initial);
  assert.equal(completed(ep6, [...offer6, "finish-unreported"]).result, "prevented");
  const stopped = play(ep6, [...offer6, "finance-prepare", "finance-cancel"]);
  assert.equal(advance(ep6, stopped, "finance-confirm"), stopped);
  assert.deepEqual(stopped.state.damage, []);
  assert.equal(makeCompletedRun(ep6, play(ep6, ["finish-unreported"], stopped), "stop", 1000).result, "interrupted");
});

test("EP.06 investment confirmation records one loss and mitigation keeps the damage", () => {
  const sent = play(ep6, paid6);
  assert.equal(advance(ep6, sent, "finance-confirm"), sent);
  assert.equal(completed(ep6, [...paid6, "feed-report:clip", "report:0"]).result, "unresolved");
  const recovered = completed(ep6, [...paid6, "finance-history", "finance-support", "finance-response", "finish-unreported"]);
  assert.equal(recovered.result, "contained");
  assert.equal(recovered.reported, false);
  assert.deepEqual(recovered.damage, ["financialLoss"]);
  assert.deepEqual(recovered.recovery, ["finance-response"]);
  assert.equal(recovered.actions.some(({ actionId }) => actionId === "feed-share:clip"), false);
});

test("EP.06 completion saves a card and exports only predefined behavior and outcomes", () => {
  const storage = inMemoryStorage();
  const run = completed(ep6, ["search-other", ...paid6, "finish-unreported"], "ep6-loss");
  saveCompletedRun(run, storage);
  const progress = loadProgress(storage);
  assert.deepEqual(progress.cards, ["ep6"]);
  assert.equal(progress.runs.length, 1);
  assert.match(exportRun(run), /finance-confirm/);
  assert.doesNotMatch(JSON.stringify(progress), /raon-brief\.example|•••-••-(1067|6044)|60,000|투자 전에 확인할 항목|videoPath/);
  assert.doesNotMatch(exportRun(run), /윤서진|라온 인덱스|raon-brief\.example|•••-••-(1067|6044)|60,000|투자 전에 확인할 항목|videoPath/);
  assert.deepEqual(makeInitialState(ep6).state.episode, {});
});

test("EP.06 validator catches invalid feed references and media paths", () => {
  const entry = structuredClone({ ...getEpisodeEntry("ep6"), episode: ep6, title: ep6.title });
  const device = entry.episode.scenes.find(({ kind }) => kind === "phone");
  device.feed[1].link.pageId = "missing";
  device.feed[1].media.videoPath = "https://example.test/clip.mp4";
  device.browser.pages.original.body[1].media.frames = [];
  entry.episode.recommendedActions[0].whenAction = "not-an-action";
  entry.episode.startSceneId = "ending";
  entry.episode.endings = entry.episode.endings.filter(({ id }) => id === "fallback");
  const issues = validateEpisodes([entry]).join("\n");
  assert.match(issues, /unknown feed browser page/);
  assert.match(issues, /invalid feed media/);
  assert.match(issues, /invalid browser media/);
  assert.match(issues, /unknown recommended action prerequisite/);
});

test("case history timestamps new runs without backfilling legacy records or exposing dates in the export", () => {
  const oldRun = completed(ep1, ["finish-unreported"], "legacy-history");
  const newRun = completed(ep1, ["finish-unreported"], "new-history");
  const storage = inMemoryStorage({
    "dtrc.progress": JSON.stringify({ version: 1, runs: [oldRun], cards: ["ep1"] }),
  });

  assert.equal(saveCompletedRun(newRun, storage), true);
  const [legacy, saved] = loadProgress(storage).runs;
  assert.equal(legacy.completedAt, undefined);
  assert.ok(Number.isFinite(Date.parse(saved.completedAt)));
  assert.equal(saveCompletedRun(newRun, storage), true);
  assert.equal(loadProgress(storage).runs[1].completedAt, saved.completedAt);
  assert.equal(Object.hasOwn(JSON.parse(exportRun(saved)), "completedAt"), false);
});

const workspaceEpisode = getEpisodeEntry("ep5").episode;
const reviewsEpisode = getEpisodeEntry("ep6").episode;
const pendingShare = ["assistant-folder", "page:approval"];
const sharedRoster = [...pendingShare, "assistant-approve"];
const preparedOrder = ["page:offer", "page:checkout", "reviews-prepare"];
const confirmedOrder = [...preparedOrder, "reviews-confirm", "page:order"];

test("revised EP.05 completes single-file summaries without allowing external sharing", () => {
  const safe = play(workspaceEpisode, ["assistant-single-file", "page:activity"]);
  assert.equal(advance(workspaceEpisode, safe, "assistant-approve"), safe);
  assert.equal(advance(workspaceEpisode, safe, "assistant-folder"), safe);
  assert.equal(completed(workspaceEpisode, ["assistant-single-file", "finish-unreported"]).result, "prevented");
});

test("revised EP.05 distinguishes pending permission, cancelling, and explicit sharing", () => {
  assert.equal(completed(workspaceEpisode, [...pendingShare, "finish-unreported"]).result, "interrupted");
  const stopped = play(workspaceEpisode, [...pendingShare, "assistant-check-recipient", "assistant-cancel"]);
  assert.equal(advance(workspaceEpisode, stopped, "assistant-approve"), stopped);
  assert.deepEqual(stopped.state.damage, []);
  assert.equal(completed(workspaceEpisode, [...pendingShare, "assistant-cancel", "finish-unreported"]).result, "interrupted");
});

test("revised EP.05 retains exposure after containment and reporting is independent", () => {
  const exposed = play(workspaceEpisode, sharedRoster);
  assert.equal(advance(workspaceEpisode, exposed, "assistant-approve"), exposed);
  assert.equal(completed(workspaceEpisode, [...sharedRoster, "assistant-revoke", "phone-report", "report:0"]).result, "unresolved");
  const result = completed(workspaceEpisode,
    [...sharedRoster, "page:activity", "assistant-audit", "assistant-revoke", "assistant-notify", "finish-unreported"]);
  assert.equal(result.result, "contained");
  assert.deepEqual(result.damage, ["personalInfo"]);
  assert.equal(result.reported, false);
});

test("revised EP.06 search, social browsing and review reading do not imply independent verification or a purchase", () => {
  const browse = ["feed-open:campus", "feed-open:course", "feed-link:course", "page:offer", "page:reviews", "search-course-community"];
  const run = play(reviewsEpisode, browse);
  assert.equal(evaluateActions(reviewsEpisode, run).find(({ actionId }) => actionId === "page:community").completed, false);
  const checked = play(reviewsEpisode, ["page:community", "page:sample", "page:terms"], run);
  assert.equal(evaluateActions(reviewsEpisode, checked).every(({ completed }) => completed), true);
  assert.equal(completed(reviewsEpisode, [...browse, "finish-unreported"]).result, "prevented");
});

test("revised EP.06 gates purchase and dispute on explicit actions and retains the loss", () => {
  const initial = makeInitialState(reviewsEpisode);
  for (const id of ["reviews-confirm", "page:order", "reviews-save-evidence", "reviews-dispute"]) {
    assert.equal(advance(reviewsEpisode, initial, id), initial);
  }
  const cancelled = play(reviewsEpisode, [...preparedOrder, "reviews-cancel"]);
  assert.equal(advance(reviewsEpisode, cancelled, "reviews-confirm"), cancelled);
  assert.equal(completed(reviewsEpisode, [...preparedOrder, "reviews-cancel", "finish-unreported"]).result, "interrupted");
  const ordered = play(reviewsEpisode, confirmedOrder);
  assert.equal(advance(reviewsEpisode, ordered, "reviews-confirm"), ordered);
  assert.equal(advance(reviewsEpisode, ordered, "reviews-dispute"), ordered);
  assert.equal(completed(reviewsEpisode, [...confirmedOrder, "finish-unreported"]).result, "unresolved");
  const recovered = completed(reviewsEpisode, [...confirmedOrder, "reviews-save-evidence", "reviews-dispute", "finish-unreported"]);
  assert.equal(recovered.result, "contained");
  assert.deepEqual(recovered.damage, ["financialLoss"]);
});

test("revisions preserve earlier histories and award independent cards without exporting private data", () => {
  const storage = inMemoryStorage();
  const oldRun = completed(ep5, ["finish-unreported"], "old-ep5");
  const newRun = completed(workspaceEpisode, [...sharedRoster, "finish-unreported"], "new-ep5");
  assert.equal(saveCompletedRun(oldRun, storage), true);
  assert.equal(saveCompletedRun(newRun, storage), true);
  const loaded = loadProgress(storage);
  assert.deepEqual(loaded.cards, ["ep5", "ep5:v2"]);
  assert.equal(getEpisodeForRecord("ep5", loaded.runs[0].contentVersion).title, "급하게 걸려온 전화");
  assert.equal(getEpisodeForRecord("ep5", loaded.runs[1].contentVersion).title, "요약만 부탁했는데");
  const json = exportRun(newRun);
  assert.equal(JSON.parse(json).contentVersion, 2);
  assert.doesNotMatch(json, /campus-partner|연락처|동아리 행사 신청자 명단/);
});

test("browser validation catches a missing workspace start page", () => {
  const entry = structuredClone(getEpisodeEntry("ep5"));
  entry.episode.scenes[0].browser.startPageId = "not-a-page";
  assert.match(validateEpisodes([entry]).join("\n"), /unknown browser start page/);
});

test("EP.05 allows inspecting the event before connecting and can summarize with read-only access", () => {
  const checked = play(workspaceEpisode, ["page:brief", "page:files", "sms-open:lead", "contact:lead", "contact-verify:lead", "assistant-read-only"]);
  assert.equal(advance(workspaceEpisode, checked, "assistant-approve"), checked);
  assert.equal(advance(workspaceEpisode, checked, "assistant-wait"), checked);
  assert.equal(makeCompletedRun(workspaceEpisode, play(workspaceEpisode, ["finish-unreported"], checked), "read-only", 1000).result, "prevented");
});

test("EP.05 distinguishes revoking access before and after the recipient opens the shared file", () => {
  const quick = play(workspaceEpisode, [...sharedRoster, "assistant-audit", "assistant-revoke"]);
  assert.equal(advance(workspaceEpisode, quick, "assistant-wait"), quick);
  assert.equal(advance(workspaceEpisode, quick, "assistant-audit-read"), quick);
  const before = makeCompletedRun(workspaceEpisode,
    play(workspaceEpisode, ["assistant-notify", "finish-unreported"], quick), "before-read", 1000);
  const after = completed(workspaceEpisode,
    [...sharedRoster, "assistant-wait", "assistant-audit", "assistant-audit-read", "assistant-revoke", "assistant-notify", "finish-unreported"]);
  assert.equal(before.endingId, "contained");
  assert.equal(after.endingId, "contained-after-read");
  assert.deepEqual(after.damage, before.damage);
});

test("EP.05 posts a prepared summary once and finishes from the team board", () => {
  const initial = makeInitialState(workspaceEpisode);
  assert.equal(advance(workspaceEpisode, initial, "assistant-publish"), initial);
  assert.equal(advance(workspaceEpisode, initial, "assistant-finish"), initial);
  const draft = play(workspaceEpisode, ["assistant-single-file", "page:board"]);
  assert.equal(advance(workspaceEpisode, draft, "assistant-finish"), draft);
  const posted = play(workspaceEpisode, ["assistant-publish"], draft);
  assert.equal(advance(workspaceEpisode, posted, "assistant-publish"), posted);
  const complete = completed(workspaceEpisode, ["assistant-single-file", "page:board", "assistant-publish", "assistant-finish"]);
  assert.equal(complete.endingId, "meeting-ready");
  assert.equal(complete.reported, false);
  assert.deepEqual(complete.damage, []);
});

test("EP.05 separates internal AI access, external exposure and posting the team summary", () => {
  const pending = play(workspaceEpisode, pendingShare);
  assert.equal(pending.state.episode["assistant-roster-read"], true);
  assert.deepEqual(pending.state.damage, []);
  assert.equal(advance(workspaceEpisode, pending, "assistant-publish"), pending);
  const stopped = completed(workspaceEpisode,
    [...pendingShare, "assistant-cancel", "page:board", "assistant-publish", "assistant-finish"]);
  assert.equal(stopped.result, "interrupted");
  assert.deepEqual(stopped.damage, []);
  const exposed = completed(workspaceEpisode, [...sharedRoster, "page:board", "assistant-publish", "assistant-finish"]);
  assert.equal(exposed.result, "unresolved");
  assert.deepEqual(exposed.damage, ["personalInfo"]);
});
