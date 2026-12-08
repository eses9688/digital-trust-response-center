import type { FeedPost, MessengerThread, PhoneFinance, PhoneMessage, PhoneScene } from "../types/types";
import type { SceneAction } from "./types";

export const smsRead = (id: string) => `sms-read:${id}`;
export const smsDeleted = (id: string) => `sms-deleted:${id}`;
export const smsBlocked = (sender: string) => `sms-blocked:${sender}`;

function messageActions(message: PhoneMessage, reportGoTo?: string): SceneAction[] {
  const { id, sender, number, link } = message;
  const unavailableWhen = smsDeleted(id);
  return [
    { id: `sms-open:${id}`, label: `문자 열람: ${sender}`, unavailableWhen,
      effects: { episode: { [smsRead(id)]: true } } },
    { id: `sms-sender:${id}`, label: `문자 발신번호 확인: ${sender}`, unavailableWhen },
    { id: `sms-delete:${id}`, label: `문자 삭제: ${sender}`, unavailableWhen,
      effects: { episode: { [unavailableWhen]: true } } },
    { id: `sms-block:${id}`, label: `문자 발신자 차단: ${sender}`, unavailableWhen,
      effects: { episode: { [smsBlocked(number)]: true } } },
    ...(link ? [{ id: `sms-link:${id}`, label: `문자 링크 열기: ${sender}`, unavailableWhen,
      effects: link.effects }] : []),
    ...(reportGoTo ? [{ id: `sms-report:${id}`, label: `모의 신고 화면 열기: ${sender}`, unavailableWhen,
      goTo: reportGoTo }] : []),
  ];
}

export const phoneAppKey = (id: string, property: string) => `phone-app:${id}:${property}`;
export const permissionKey = (appId: string, permissionId: string) => phoneAppKey(appId, `permission:${permissionId}`);

function installedAppActions(scene: PhoneScene): SceneAction[] {
  const app = scene.installable;
  if (!app) return [];
  const installed = phoneAppKey(app.id, "installed");
  const launched = phoneAppKey(app.id, "launched");
  return [
    { id: `app-launch:${app.id}`, label: `모의 앱 실행: ${app.name}`, availableWhen: installed,
      effects: { episode: { [launched]: true } } },
    ...app.permissions.flatMap((permission) => {
      const key = permissionKey(app.id, permission.id);
      return [
        { id: `permission-allow:${permission.id}`, label: `권한 허용: ${permission.label}`, availableWhen: launched,
          effects: { episode: { [key]: 2 }, damage: [permission.risk], resetRecovery: permission.resetRecovery } },
        { id: `permission-deny:${permission.id}`, label: `권한 거부: ${permission.label}`, availableWhen: launched,
          effects: { episode: { [key]: 1 } } },
        { id: `permission-revoke:${permission.id}`, label: `권한 철회: ${permission.label}`, availableWhen: installed,
          effects: { episode: { [key]: 3 } } },
      ];
    }),
    { id: `app-remove:${app.id}`, label: `모의 앱 삭제: ${app.name}`, availableWhen: installed,
      effects: {
        recovery: [`app-remove:${app.id}`],
        episode: {
          [installed]: false, [launched]: false, [phoneAppKey(app.id, "removed")]: true,
          ...Object.fromEntries(app.permissions.map(({ id }) => [permissionKey(app.id, id), 0])),
        },
      } },
  ];
}

export const messengerRead = (id: string) => `dm-read:${id}`;
export const messengerClosed = (id: string) => `dm-closed:${id}`;
export const messengerBlocked = (id: string) => `dm-blocked:${id}`;
export const messengerReply = (threadId: string, replyId: string) => `dm-reply:${threadId}:${replyId}`;

function messengerActions(thread: MessengerThread, reportGoTo?: string): SceneAction[] {
  const { id, name, link } = thread;
  const availableWhen = messengerRead(id);
  const unavailableWhen = messengerClosed(id);
  return [
    { id: `dm-open:${id}`, label: `메신저 대화 열람: ${name}`,
      effects: { ...thread.openEffects, episode: { ...thread.openEffects?.episode, [availableWhen]: true } } },
    { id: `dm-profile:${id}`, label: `메신저 프로필 확인: ${name}`, availableWhen },
    { id: `dm-end:${id}`, label: `메신저 대화 종료: ${name}`, availableWhen, unavailableWhen,
      effects: { episode: { [unavailableWhen]: true } } },
    { id: `dm-block:${id}`, label: `메신저 계정 차단: ${name}`, availableWhen, unavailableWhen: messengerBlocked(id),
      effects: { episode: { [unavailableWhen]: true, [messengerBlocked(id)]: true } } },
    ...(thread.replies ?? []).map((reply) => ({
      id: messengerReply(id, reply.id), label: `같은 메신저에서 답장: ${reply.text}`, availableWhen, unavailableWhen,
    })),
    ...(link ? [{ id: `dm-link:${id}`, label: `메신저 링크 열기: ${name}`, availableWhen, unavailableWhen,
      effects: link.effects }] : []),
    ...(reportGoTo ? [{ id: `dm-report:${id}`, label: `메신저 모의 신고 화면 열기: ${name}`,
      availableWhen, goTo: reportGoTo }] : []),
  ];
}

export const callRinging = "phone:call-ringing";
export const callActive = "phone:call-active";
export const callFollowup = "phone:call-followup";
export const callRequestAvailable = "phone:call-request";
export const transferReady = "phone:transfer-ready";
export const transferSent = "phone:transfer-sent";

function callActions(): SceneAction[] {
  return [
    { id: "call-accept", label: "수신 전화 받기", availableWhen: callRinging,
      effects: { episode: { [callRinging]: false, [callActive]: true }, timeCost: 1 } },
    { id: "call-decline", label: "수신 전화 거절", availableWhen: callRinging,
      effects: { episode: { [callRinging]: false, [callFollowup]: true, [callRequestAvailable]: true }, timeCost: 1 } },
    { id: "call-transcript", label: "수신 번호의 통화 자막 확인", availableWhen: callActive, effects: { episode: { [callRequestAvailable]: true }, timeCost: 1 } },
    { id: "call-end", label: "수신 번호와 통화 종료", availableWhen: callActive,
      effects: { episode: { [callActive]: false, [callFollowup]: true, [callRequestAvailable]: true }, timeCost: 1 } },
    { id: "call-callback", label: "같은 수신 번호로 다시 전화", unavailableWhen: callRinging,
      effects: { episode: { [callActive]: true }, timeCost: 1 } },
    { id: "call-history", label: "통화 기록 확인", effects: { timeCost: 1 } },
  ];
}

function financeActions(data: PhoneFinance): SceneAction[] {
  const transaction = data.transactionKind === "investment" ? "투자" : "송금";
  const availableWhen = data.transfer.availableWhen;
  return [
    { id: "finance-history", label: "가상 계좌 거래 내역 확인" },
    { id: "finance-prepare", label: `모의 ${transaction} 정보 확인`, availableWhen, unavailableWhen: transferSent,
      effects: { riskEntered: true, episode: { [transferReady]: true }, timeCost: 1 } },
    { id: "finance-cancel", label: `모의 ${transaction} 취소`, availableWhen: transferReady,
      effects: { episode: { [transferReady]: false } } },
    { id: "finance-confirm", label: `모의 ${transaction} 최종 확정`, availableWhen: transferReady, unavailableWhen: transferSent,
      effects: { damage: ["financialLoss"], episode: { [transferReady]: false, [transferSent]: true } } },
    { id: "finance-support", label: "가상 금융기관 고객센터 확인" },
    { id: "finance-response", label: "가상 금융기관에 피해 알림 및 지급정지 요청", whenDamage: "financialLoss",
      effects: { recovery: ["finance-response"] } },
  ];
}

export const feedShared = (id: string) => `feed-shared:${id}`;
export const feedShareActive = (id: string) => `feed-share-active:${id}`;

function feedActions(post: FeedPost, reportGoTo?: string): SceneAction[] {
  const { id, title } = post;
  return [
    { id: `feed-open:${id}`, label: `SNS 게시물 열람: ${title}` },
    { id: `feed-profile:${id}`, label: `게시자 프로필 확인: ${title}` },
    { id: `feed-comments:${id}`, label: `댓글 열람: ${title}` },
    { id: `feed-save:${id}`, label: `게시물 저장: ${title}` },
    { id: `feed-share:${id}`, label: `모의 게시물 공유: ${title}`, unavailableWhen: feedShared(id),
      effects: { episode: { [feedShared(id)]: true, [feedShareActive(id)]: true } } },
    { id: `feed-remove-share:${id}`, label: `모의 공유 삭제: ${title}`, availableWhen: feedShareActive(id),
      effects: { episode: { [feedShareActive(id)]: false } } },
    { id: `feed-correct:${id}`, label: `모의 정정 알림 게시: ${title}`, availableWhen: feedShared(id) },
    { id: `feed-block:${id}`, label: `게시자 차단: ${title}` },
    ...(post.media ? [{ id: `feed-media:${id}`, label: `게시물 스토리보드·자막 확인: ${title}`, effects: post.mediaEffects }] : []),
    ...(post.link ? [{ id: `feed-link:${id}`, label: `게시물 관련 링크 열기: ${title}` }] : []),
    ...(reportGoTo ? [{ id: `feed-report:${id}`, label: `SNS 모의 신고 화면 열기: ${title}`, goTo: reportGoTo }] : []),
  ];
}

export function getPhoneActions(scene: PhoneScene): SceneAction[] {
  return [
    { id: "finish-unreported", label: "신고 없이 체험 마치기", goTo: scene.finishGoTo },
    ...(scene.feed ?? []).flatMap((post) => feedActions(post, scene.reportGoTo)),
    ...(scene.calls ? callActions() : []),
    ...(scene.finance ? financeActions(scene.finance) : []),
    ...((scene.finance || scene.browser?.appName) && scene.reportGoTo
      ? [{ id: "phone-report", label: "모의 신고 화면 열기", goTo: scene.reportGoTo }] : []),
    ...(scene.messages ?? []).flatMap((message) => messageActions(message, scene.reportGoTo)),
    ...(scene.delivery?.shipments ?? []).map((item) => ({
      id: `shipment:${item.id}`, label: `공식 배송 정보 확인: ${item.item}`,
    })),
    ...(scene.delivery ? [{ id: "delivery-support", label: "공식 택배 고객센터 확인" }] : []),
    ...(scene.store?.apps ?? []).map((app) => ({ id: `store-app:${app.id}`, label: `공식 앱 정보 확인: ${app.name}` })),
    ...(scene.recovery ?? []).map((step) => ({
      id: step.id, label: step.confirmLabel, whenDamage: step.whenDamage,
      effects: { recovery: [step.id] },
    })),
    ...installedAppActions(scene),
    ...(scene.contacts ?? []).flatMap((contact) => [
      { id: `contact:${contact.id}`, label: `연락처 확인: ${contact.name}` },
      ...(contact.verification ? [{ id: `contact-verify:${contact.id}`,
        label: `기존 연락처로 본인 확인: ${contact.name}`,
        effects: contact.verification.call ? { timeCost: 1, episode: { [callActive]: false } } : undefined }] : []),
      ...(contact.verification?.call ? [{ id: `call-saved-end:${contact.id}`, label: "저장된 번호와 확인 통화 종료" }] : []),
    ]),
    ...(scene.messenger ?? []).flatMap((thread) => messengerActions(thread, scene.reportGoTo)),
    ...(scene.account ? [
      { id: "account-activity", label: "가상 로그인 기록 확인" },
      ...scene.account.operations.map(({ id, label, effects, availableWhen, unavailableWhen }) =>
        ({ id, label, effects, availableWhen, unavailableWhen })),
    ] : []),
  ];
}
