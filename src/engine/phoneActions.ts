import type { PhoneMessage, PhoneScene } from "../types/types";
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

export function getPhoneActions(scene: PhoneScene): SceneAction[] {
  return [
    { id: "finish-unreported", label: "신고 없이 체험 마치기", goTo: scene.finishGoTo },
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
    ...(scene.contacts ?? []).map((contact) => ({
      id: `contact:${contact.id}`, label: `연락처 확인: ${contact.name}`,
    })),
  ];
}
