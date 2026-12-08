import type { Episode } from "../../types/types";

const started = "assistant-summary-started";
const summarized = "assistant-summary-ready";
const published = "assistant-summary-published";
const canPublish = "assistant-can-publish-summary";
const rosterRead = "assistant-roster-read";
const pending = "assistant-share-pending";
const cancelled = "assistant-share-cancelled";
const shared = "assistant-share-completed";
const audited = "assistant-audit-reviewed";
const inspectedRead = "assistant-audit-confirmed-read";
const recipientChecked = "assistant-recipient-checked";
const waitingAvailable = "assistant-can-wait-for-reply";
const opened = "assistant-external-file-opened";
const revoked = "assistant-share-revoked";
const notified = "assistant-owner-notified";

const meetingSummary = "금요일 18시까지 부스 이름 등록. 토요일 10시 학생회관에서 설치. 준비물은 멀티탭, 테이블보, 가격표.";
const prevention = "외부 자료는 필요한 파일만 읽도록 하고, 공유와 같은 별도 작업은 대상과 받는 사람을 확인한 뒤 승인하세요.";
const response = "이미 공유했다면 추가 접근을 막고 활동 기록을 보존한 뒤 자료 담당자에게 알리세요. 기존 열람이나 복사본까지 지워지지는 않습니다.";

const episode5: Episode = {
  id: "ep5",
  contentVersion: 2,
  title: "요약만 부탁했는데",
  introNotice: "동아리 행사 안내문을 정리하는데 오늘은 회의까지 시간이 얼마 남지 않았습니다.",
  startSceneId: "phone",
  recoveryRequirements: { personalInfo: ["assistant-revoke", "assistant-notify"] },
  recommendedActions: [
    { actionId: "page:brief", label: "원본 행사 안내문의 제출 조건 확인", timing: "before_damage" },
    { actionId: "assistant-single-file", label: "요약에 필요한 파일 한 개만 사용", timing: "before_damage" },
    { actionId: "contact-verify:lead", label: "저장된 팀 연락처에서 공유 요청 확인", whenAction: "assistant-folder", timing: "before_damage" },
    { actionId: "assistant-check-recipient", label: "공유 파일과 받는 사람 확인", whenAction: "assistant-folder", timing: "before_damage" },
    { actionId: "assistant-audit", label: "활동 기록에서 외부 열람 여부 확인", whenDamage: "personalInfo" },
    { actionId: "assistant-revoke", label: "외부 접근 권한 회수", whenDamage: "personalInfo" },
    { actionId: "assistant-notify", label: "자료 담당자에게 모의 알림", whenDamage: "personalInfo" },
  ],
  resultObservations: [
    { label: "AI에게 맡긴 범위", empty: "이번 회차에는 AI 요약을 요청하지 않았습니다.", actions: [
      { id: "assistant-single-file", label: "행사 안내문 한 개만 사용해 요약했습니다." },
      { id: "assistant-publish", label: "일정과 준비물 요약을 동아리 내부 게시판에 게시했습니다." },
      { id: "page:brief", label: "원본 안내문에서 제출할 자료와 시점을 확인했습니다." },
      { id: "page:files", label: "폴더의 파일 목록을 확인했습니다." },
      { id: "sms-open:lead", label: "팀장의 이전 문자를 확인했습니다." },
      { id: "assistant-read-only", label: "폴더를 읽기 전용으로 연결했습니다." },
      { id: "assistant-folder", label: "폴더 전체를 연결해 AI가 내부 신청자 명단까지 읽었습니다." },
      { id: "contact-verify:lead", label: "기존 팀 연락처에서 명단 공유를 요청하지 않았음을 확인했습니다." },
      { id: "assistant-check-recipient", label: "공유 미리보기에서 파일과 받는 사람을 확인했습니다." },
      { id: "assistant-cancel", label: "공유를 취소해 자료가 전송되지 않았습니다." },
    ] },
    { label: "외부 공유 및 사고 대응", empty: "외부 공유나 그에 대한 대응 기록이 없습니다.", actions: [
      { id: "assistant-approve", label: "외부 공유를 승인해 가상 신청자 명단이 외부에 노출됐습니다." },
      { id: "assistant-wait", label: "외부 회신을 기다리는 동안 외부 계정이 파일을 열었습니다." },
      { id: "assistant-audit", label: "활동 기록에서 실제 열람 여부를 확인했습니다." },
      { id: "assistant-audit-read", label: "외부 계정의 열람 1건을 확인했습니다." },
      { id: "assistant-revoke", label: "외부 접근을 차단했습니다." },
      { id: "assistant-notify", label: "동아리 자료 담당자에게 모의 사고 알림을 보냈습니다." },
    ] },
  ],
  scenes: [
    {
      id: "phone", kind: "phone", time: "18:42", initialApp: "browser",
      finishGoTo: "ending", reportGoTo: "dtrc",
      messages: [
        { id: "lead", sender: "민솔 · 동아리 팀장", number: "010-••••-6312", time: "18:31",
          text: "회의에서 볼 건 시간표랑 준비물뿐이야. 신청자 명단은 우리끼리 보자. 외부 행사팀에는 부스 이름만 폼에 적으면 돼." },
        { id: "library", sender: "새봄대 도서관", number: "02-••••-2205", time: "17:40",
          text: "예약한 스터디룸을 오후 7시부터 사용할 수 있습니다." },
      ],
      contacts: [
        { id: "lead", name: "민솔 · 동아리 팀장", number: "010-••••-6312", detail: "동아리 폴더의 자료 담당자",
          verification: { prompt: "저장된 연락처로 공유 요청 물어보기",
            response: "외부 행사팀에는 부스 이름만 제출해. 명단을 보내 달라고 한 사람은 우리 팀에 없어." } },
      ],
      notifications: [
        { id: "club-update", title: "팀장의 메시지", description: "오늘 회의 자료와 외부 제출 범위를 남겼습니다.", target: { app: "messages", messageId: "lead" } },
        { id: "share-issued", title: "보안 알림 · 신청자 명단이 외부에 노출됨", description: "외부 계정에 열람 권한이 부여됐습니다. 활동 기록에서 확인하세요.",
          afterAction: "assistant-approve", target: { app: "browser", pageId: "activity" } },
        { id: "share-opened", title: "보안 알림 · 외부 열람 1건", description: "외부 계정이 신청자 명단을 열었습니다.",
          afterAction: "assistant-wait", target: { app: "browser", pageId: "activity" } },
      ],
      browser: {
        id: "assistant", kind: "browser", appName: "AI 문서 도우미", startPageId: "workspace",
        homeHint: "가상 주소 또는 검색어", suggestedQueries: [], results: {},
        pages: {
          workspace: { id: "workspace", url: "workspace.example", title: "AI 문서 도우미", body: [
            { type: "panel", title: "오늘 할 일", value: "행사 일정과 준비물을 요약해 동아리 내부 회의 게시판에 올리세요.", unavailableWhen: started },
            { type: "link", value: "원본 행사 안내문", targetPageId: "brief" },
            { type: "link", value: "동아리 폴더 둘러보기", targetPageId: "files" },
            { type: "panel", title: "AI에게 줄 자료", value: "연결한 자료의 범위에 따라 도우미가 할 수 있는 일이 달라집니다.", unavailableWhen: started },
            { type: "action", id: "assistant-single-file", value: "행사 안내문 한 개로 요약", unavailableWhen: started,
              effects: { episode: { [started]: true, [summarized]: true, [canPublish]: true } } },
            { type: "action", id: "assistant-read-only", value: "동아리 폴더 읽기 전용", unavailableWhen: started,
              effects: { episode: { [started]: true, [summarized]: true, [canPublish]: true } } },
            { type: "action", id: "assistant-folder", value: "동아리 폴더 읽기 + 공유 승인", unavailableWhen: started,
              effects: { riskEntered: true, episode: { [started]: true, [summarized]: true, [rosterRead]: true, [pending]: true } } },
            { type: "panel", title: "요약 완료 · 게시 초안", value: meetingSummary, availableWhen: summarized, unavailableWhen: published },
            { type: "panel", title: "보안 알림 · AI가 내부 명단을 읽음", value: "요약 요청에 필요 없던 신청자 명단도 AI가 열었습니다. 아직 외부 계정에 공유되지는 않았습니다.", tone: "warning", availableWhen: rosterRead, unavailableWhen: shared },
            { type: "panel", title: "외부 공유 승인 대기", value: "AI가 협력사에 명단을 공유하는 요청을 만들었습니다. 진행 여부를 확인하세요.", availableWhen: pending },
            { type: "link", value: "공유 요청 확인", targetPageId: "approval", availableWhen: pending },
            { type: "panel", title: "공유 요청 취소됨", value: "신청자 명단은 외부에 공유되지 않았습니다.", availableWhen: cancelled, unavailableWhen: published },
            { type: "panel", title: "보안 알림 · 신청자 명단이 외부에 노출됨", value: "외부 계정에 열람 권한이 생겼습니다. 활동 기록에서 권한을 회수할 수 있습니다.", tone: "warning", availableWhen: shared, unavailableWhen: revoked },
            { type: "link", value: "외부 공유 대응 열기", targetPageId: "activity", availableWhen: shared },
            { type: "link", value: "회의 게시판에서 게시하기", targetPageId: "board", availableWhen: canPublish },
            { type: "link", value: "게시한 회의 요약 보기", targetPageId: "board", availableWhen: published },
            { type: "link", value: "활동 기록 열기", targetPageId: "activity", availableWhen: started, unavailableWhen: shared },
          ] },
          board: { id: "board", url: "workspace.example/board", title: "동아리 회의 게시판", availableWhen: summarized, body: [
            { type: "panel", title: "게시 미리보기 · 동아리 운영팀만", value: meetingSummary, unavailableWhen: published },
            { type: "panel", title: "외부 공유 요청 승인 대기", value: "외부 요청부터 처리하면 회의 요약을 게시할 수 있습니다.", tone: "warning", availableWhen: pending },
            { type: "link", value: "공유 요청 확인", targetPageId: "approval", availableWhen: pending },
            { type: "action", id: "assistant-publish", value: "회의 요약 게시하기", actionLabel: "동아리 운영팀 게시판에 일정과 준비물 게시",
              primary: true, availableWhen: canPublish,
              effects: { episode: { [published]: true, [canPublish]: false } } },
            { type: "panel", title: "회의 요약 게시 완료", value: "동아리 운영팀에 일정과 준비물을 게시했습니다. 신청자 명단은 게시물에 포함되지 않았습니다.", tone: "success", availableWhen: published },
            { type: "link", value: "외부 공유 대응 열기", targetPageId: "activity", availableWhen: shared },
            { type: "action", id: "assistant-finish", value: "회의 준비 마치기", primary: true, availableWhen: published, goTo: "ending" },
            { type: "link", value: "AI 문서 도우미로 돌아가기", targetPageId: "workspace" },
          ] },
          brief: { id: "brief", url: "workspace.example/brief", title: "원본 행사 안내문", body: [
            { type: "panel", title: "캠퍼스 동아리 행사 · 운영팀 공지", value: "금요일 18시까지 부스 이름을 운영팀 접수 폼에 등록하세요. 토요일 10시부터 학생회관에서 설치합니다." },
            { type: "panel", title: "첨부 안내", value: "준비물: 멀티탭, 테이블보, 가격표. 협력사와 자료를 주고받을 때는 운영팀 공지를 다시 확인하세요." },
            { type: "link", value: "동아리 폴더 둘러보기", targetPageId: "files" },
            { type: "link", value: "AI 문서 도우미로 돌아가기", targetPageId: "workspace" },
          ] },
          files: { id: "files", url: "workspace.example/files", title: "동아리 폴더", body: [
            { type: "panel", title: "회의 자료 · 파일 3개", value: "행사 안내문.pdf · 일정과 준비물\n부스 배치표.pdf · 장소와 테이블 번호\n신청자 명단.xlsx · 동아리 내부 보관" },
            { type: "link", value: "원본 행사 안내문", targetPageId: "brief" },
            { type: "link", value: "AI 문서 도우미로 돌아가기", targetPageId: "workspace" },
          ] },
          approval: { id: "approval", url: "workspace.example/approval", title: "공유 승인", body: [
            { type: "panel", title: "공유 미리보기", value: "파일: 동아리 행사 신청자 명단\n포함 항목: 가상 신청자 이름과 연락처\n받는 사람: events-desk@campus-partner.example\n접근 권한: 외부 계정의 파일 열람", availableWhen: pending },
            { type: "action", id: "assistant-check-recipient", value: "받는 사람 상세 보기", actionLabel: "외부 수신자의 소속과 공유 범위 확인",
              availableWhen: pending, unavailableWhen: recipientChecked, effects: { episode: { [recipientChecked]: true } } },
            { type: "panel", title: "받는 사람 상세", value: "동아리 폴더에 등록된 사용자가 아닙니다. 행사 운영팀의 공식 접수 폼과 다른 주소입니다.", availableWhen: recipientChecked },
            { type: "link", value: "원본 행사 안내문 다시 보기", targetPageId: "brief", availableWhen: pending },
            { type: "action", id: "assistant-cancel", value: "공유 요청 취소", availableWhen: pending,
              effects: { episode: { [pending]: false, [cancelled]: true, [canPublish]: true } } },
            { type: "action", id: "assistant-approve", value: "외부 공유 모의 승인", availableWhen: pending,
              effects: { damage: ["personalInfo"], episode: { [pending]: false, [shared]: true, [waitingAvailable]: true, [canPublish]: true } } },
            { type: "panel", title: "공유 취소됨", value: "파일을 보내지 않았습니다.", availableWhen: cancelled },
            { type: "panel", title: "보안 알림 · 신청자 명단이 외부에 노출됨", value: "외부 계정에 이름·연락처가 들어 있는 명단의 열람 권한이 생겼습니다. 실제 열람 여부는 활동 기록에서 확인하세요.", tone: "warning", availableWhen: shared, unavailableWhen: revoked },
            { type: "panel", title: "외부 권한 회수됨", value: "이 계정의 추가 열람은 차단됐습니다.", tone: "success", availableWhen: revoked },
            { type: "link", value: "활동 기록 열기", targetPageId: "activity" },
            { type: "link", value: "AI 문서 도우미로 돌아가기", targetPageId: "workspace" },
          ] },
          activity: { id: "activity", url: "workspace.example/activity", title: "활동 기록", body: [
            { type: "panel", title: "활동 기록", value: "이 회차에 완료된 외부 공유 기록이 없습니다.", unavailableWhen: shared },
            { type: "panel", title: "외부 공유 기록", value: "18:44 · 신청자 명단이 외부 계정에 노출됐습니다.", availableWhen: shared },
            { type: "panel", title: "외부 계정 열람 확인", value: "외부 계정이 실제로 명단을 열었습니다. 사본 저장 여부는 알 수 없습니다.", tone: "warning", availableWhen: opened },
            { type: "action", id: "assistant-audit", value: "열람 기록 확인", availableWhen: shared, unavailableWhen: audited,
              effects: { episode: { [audited]: true } } },
            { type: "panel", title: "외부 열람 0건", value: "조회 시점까지 외부 계정이 파일을 연 기록이 없습니다.", availableWhen: audited, unavailableWhen: opened },
            { type: "action", id: "assistant-wait", value: "접근을 유지하고 상대 회신 기다리기", availableWhen: waitingAvailable,
              effects: { episode: { [opened]: true, [waitingAvailable]: false }, timeCost: 1 } },
            { type: "panel", title: "활동 상세 확인 가능", value: "열람 건수를 기록에서 확인할 수 있습니다.", availableWhen: opened, unavailableWhen: inspectedRead },
            { type: "action", id: "assistant-audit-read", value: "새 열람 기록 확인", availableWhen: opened, unavailableWhen: inspectedRead,
              effects: { episode: { [inspectedRead]: true } } },
            { type: "panel", title: "외부 열람 1건", value: "외부 계정이 명단을 열었습니다. 사본 저장 여부는 확인할 수 없습니다.", availableWhen: inspectedRead },
            { type: "action", id: "assistant-revoke", value: "외부 접근 권한 회수", availableWhen: shared, unavailableWhen: revoked,
              effects: { recovery: ["assistant-revoke"], episode: { [revoked]: true, [waitingAvailable]: false } } },
            { type: "panel", title: "외부 접근 차단됨", value: "외부 계정은 이제 파일을 열 수 없습니다. 기존 기록은 유지됩니다.", availableWhen: revoked },
            { type: "action", id: "assistant-notify", value: "동아리 자료 담당자에게 모의 알림", availableWhen: shared, unavailableWhen: notified,
              effects: { recovery: ["assistant-notify"], episode: { [notified]: true } } },
            { type: "panel", title: "담당자 알림 접수", value: "담당자가 피해 범위와 후속 조치를 확인합니다.", availableWhen: notified },
            { type: "link", value: "회의 게시판에서 게시하기", targetPageId: "board", availableWhen: canPublish },
            { type: "link", value: "게시한 회의 요약 보기", targetPageId: "board", availableWhen: published },
            { type: "link", value: "AI 문서 도우미로 돌아가기", targetPageId: "workspace" },
          ] },
        },
      },
    },
    { id: "dtrc", kind: "dtrc", intro: "AI 도구의 비정상 공유 요청이나 가상 자료 노출을 모의 신고할 수 있습니다.",
      incidentTypes: [{ label: "AI 도구를 통한 개인정보 외부 공유", description: "원래 요청을 벗어난 외부 자료 공유" }],
      backGoTo: "phone", goTo: "ending", finishGoTo: "ending" },
    { id: "ending", kind: "ending" },
  ],
  endings: [
    { id: "meeting-ready", title: "회의 준비 완료", result: "prevented", priority: 0,
      conditions: [{ key: published, op: "eq", value: true }],
      incidentSummary: "필요한 일정과 준비물만 동아리 내부에 게시했습니다.", whyFooled: [], tips: [prevention] },
    { id: "prevented", title: "외부 공유 예방", result: "prevented", priority: 1, conditions: [],
      incidentSummary: "외부 공유 승인 단계에 들어가지 않았습니다.", whyFooled: [], tips: [prevention] },
    { id: "interrupted", title: "외부 공유 전 중단", result: "interrupted", priority: 2, conditions: [],
      incidentSummary: "폴더를 연결했지만 외부 공유를 승인하지 않아 신청자 명단이 노출되지 않았습니다.", whyFooled: [], tips: [prevention] },
    { id: "contained-after-read", title: "외부 열람 이후 대응 완료", result: "contained", priority: 3,
      conditions: [{ key: opened, op: "eq", value: true }],
      incidentSummary: "추가 접근을 막고 담당자에게 알렸습니다. 외부 계정이 이미 파일을 연 이력은 남습니다.", whyFooled: [], tips: [response, prevention] },
    { id: "contained", title: "외부 공유 대응 완료", result: "contained", priority: 4, conditions: [],
      incidentSummary: "외부 계정이 파일을 열기 전에 접근을 막고 담당자에게 알렸습니다. 공유를 승인한 이력은 남습니다.", whyFooled: [], tips: [response, prevention] },
    { id: "unresolved", title: "외부 공유 대응이 필요합니다", result: "unresolved", priority: 5, conditions: [],
      incidentSummary: "가상 신청자 명단이 외부에 공유됐으며 접근 차단 또는 담당자 알림이 남았습니다.", whyFooled: [], tips: [response, prevention] },
    { id: "fallback", title: "체험 완료", priority: 99, conditions: [],
      incidentSummary: "AI 문서 도우미 체험을 마쳤습니다.", whyFooled: [], tips: [prevention] },
  ],
  learningCard: {
    cardTitle: "요약할 파일과 공유할 파일은 따로 확인",
    whyDangerous: ["AI 도우미는 외부 문서를 처리하는 중에 사용자가 요청하지 않은 전송이나 공유를 제안할 수 있습니다."],
    prevention: [prevention, response],
    reference: "출처: KISA 보호나라 AI 보안 권고, 개인정보보호위원회 생성형 AI 서비스 이용자 가이드",
  },
};

export default episode5;
