import type { BrowserScene, Episode, Scene } from "../types/types";
import type { SceneAction } from "./types";
import { getPhoneActions } from "./phoneActions";

export function getBrowserActions(scene: BrowserScene): SceneAction[] {
  return [
    { id: "search-other", label: "가상 브라우저에서 검색" },
    { id: "browser-back", label: "브라우저 이전 페이지로 돌아감" },
    ...Object.entries(scene.results).map(([query, result]) => ({
      id: result.actionId, label: `검색: ${query}`, effects: result.effects,
    })),
    ...Object.values(scene.pages).flatMap((page) => [
      { id: `page:${page.id}`, label: `${page.title} 확인`, effects: page.effects, availableWhen: page.availableWhen },
      ...page.body.flatMap((segment) => segment.type === "action"
        ? [{ ...segment, label: segment.actionLabel ?? segment.value }]
        : []),
    ]),
  ];
}

export function getSceneActions(scene: Scene, episode: Episode): SceneAction[] {
  const close: SceneAction[] = episode.hubSceneId
    ? [{ id: "close-window", label: "창을 닫고 홈으로 돌아감", goTo: episode.hubSceneId }]
    : [];
  switch (scene.kind) {
    case "desktop":
      return [
        { id: "open-notification", label: "메일 알림 열기", goTo: scene.notificationGoTo },
        ...scene.apps.map((app) => ({ ...app, label: `${app.label} 열기` })),
        ...(scene.finishGoTo ? [{ id: "finish-unreported", label: "신고 없이 체험 마치기", goTo: scene.finishGoTo }] : []),
      ];
    case "inbox":
      return [
        ...scene.emails.map((mail) => ({
          ...mail, label: `메일 읽기: ${mail.subject}`, unavailableWhen: `mail-deleted:${mail.id}`,
          effects: { ...mail.effects, episode: { ...mail.effects?.episode, [`mail-read:${mail.id}`]: true } },
        })),
        ...close,
      ];
    case "reading":
      return [
        ...scene.body.flatMap((segment) => segment.type === "link" ? [{ ...segment, label: segment.value }] : []),
        ...close,
        { id: "back", label: "메일함으로 돌아감", goTo: scene.backTo },
        { id: "delete", label: `메일 삭제: ${scene.subject}`, goTo: scene.backTo,
          effects: { episode: { [`mail-deleted:${scene.mailId}`]: true } } },
        ...(scene.senderAddress ? [{ id: `sender:${scene.mailId}`, label: `발신자 확인: ${scene.sender}` }] : []),
        ...(scene.reportGoTo ? [
          { id: "block", label: "발신자 차단", goTo: scene.backTo,
            unavailableWhen: `mail-blocked:${scene.mailId}`,
            effects: { episode: { [`mail-blocked:${scene.mailId}`]: true } } },
          { id: "open-report", label: "신고 화면 열기", goTo: scene.reportGoTo },
        ] : []),
        ...(scene.finishGoTo ? [{ id: "finish-unreported", label: "신고 없이 체험 마치기", goTo: scene.finishGoTo }] : []),
      ];
    case "choice":
      return [
        ...scene.body.flatMap((segment) => segment.type === "link" ? [{ ...segment, label: segment.value }] : []),
        ...scene.options.map((option) => ({ ...option, label: option.text })),
      ];
    case "browser":
      return [...close, ...getBrowserActions(scene)];
    case "phone":
      return [...getPhoneActions(scene), ...(scene.browser ? getBrowserActions(scene.browser) : [])];
    case "fakesite":
      return [
        { id: scene.submitActionId, label: scene.submitLabel ?? "모의 정보 제출", goTo: scene.submitGoTo, effects: scene.submitEffects },
        { id: "back", label: scene.backLabel ?? "정보 제출 화면에서 돌아감", goTo: scene.backGoTo, effects: scene.backEffects },
      ];
    case "install":
      return [
        { id: "installation-complete", label: "모의 앱 설치 완료", goTo: scene.goTo, effects: scene.effects },
        ...(scene.cancelGoTo ? [{ id: "cancel-install", label: "모의 앱 설치 취소", goTo: scene.cancelGoTo }] : []),
      ];
    case "damage":
      return [
        { id: "view-damage", label: "피해 알림 확인", goTo: scene.goTo, effects: scene.goToEffects },
        ...(scene.finishGoTo ? [{ id: "finish-unreported", label: "신고 없이 체험 마치기", goTo: scene.finishGoTo }] : []),
      ];
    case "quiz":
      return scene.options.map((option) => ({
        id: option.id, label: option.text, goTo: option.correct ? option.goTo : undefined,
        effects: option.correct ? option.effects : undefined,
      }));
    case "response":
      return [
        ...scene.actions.map((action) => ({ ...action, effects: { recovery: [action.id] } })),
        { id: "complete-response", label: "대응 확인 후 계속", goTo: scene.goTo },
        ...(scene.finishGoTo ? [{ id: "finish-unreported", label: "신고 없이 체험 마치기", goTo: scene.finishGoTo }] : []),
      ];
    case "dtrc":
      return [
        ...(scene.backGoTo ? [{ id: "back", label: "신고 화면에서 돌아감", goTo: scene.backGoTo }] : []),
        ...scene.incidentTypes.map((type, index) => ({
          id: `report:${index}`, label: "모의 신고 제출", goTo: scene.goTo, reportType: type.label,
        })),
        { id: "finish-unreported", label: "신고 없이 체험 마치기", goTo: scene.finishGoTo },
      ];
    case "ending":
      return [];
  }
}
