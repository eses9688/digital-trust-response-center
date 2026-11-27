import { phoneAppKey } from "../../engine/phoneActions";
import type { Episode } from "../../types/types";

const appId = "health-viewer";
const downloaded = phoneAppKey(appId, "downloaded");
const installed = phoneAppKey(appId, "installed");
const launched = phoneAppKey(appId, "launched");
const removed = phoneAppKey(appId, "removed");
const removeAction = `app-remove:${appId}`;

const incidentTypes = [
  { label: "스미싱", description: "문자메시지 속 링크를 이용한 사기" },
  { label: "피싱", description: "가짜 사이트에서 정보를 요구하는 사기" },
];

const damageExplanation = {
  personalInfo: "모의 확인 화면에 제공한 이름과 생년월일이 노출됐습니다. 통신사의 공식 경로로 소액결제 내역을 확인할 수 있습니다.",
  maliciousApp: "출처를 확인하지 못한 앱이 설치됐습니다. 설치만으로 문자나 연락처가 유출됐다고 볼 수는 없습니다. 설정에서 앱을 삭제하면 이후 접근을 막을 수 있습니다.",
  smsAccessRisk: "문자 권한을 허용해 앱이 문자 내용을 볼 수 있는 상태였습니다. 실제 읽거나 전송했는지는 확인되지 않았습니다.",
  contactsAccessRisk: "연락처 권한을 허용해 앱이 연락처에 접근할 수 있었습니다. 실제 유출 여부는 확인되지 않았습니다.",
};

const episode3: Episode = {
  id: "ep3",
  title: "건강검진 결과 스미싱",
  introNotice: "가상 스마트폰에서 받은 문자를 확인해 보세요.",
  startSceneId: "phone",
  recommendedActions: [
    { actionId: "store-app:health-official", label: "공식 스토어에서 게시자와 앱 정보 확인", timing: "before_damage" },
    { actionId: removeAction, label: "설정에서 설치된 모의 앱 삭제", timing: "after_damage", whenDamage: "maliciousApp" },
    { actionId: "check-mobile-billing", label: "개인정보 노출 뒤 소액결제 내역 확인", timing: "after_damage", whenDamage: "personalInfo" },
  ],
  recoveryRequirements: {
    personalInfo: ["check-mobile-billing"],
    maliciousApp: [removeAction],
    smsAccessRisk: [removeAction, "review-message-activity"],
    contactsAccessRisk: [removeAction, "warn-contacts"],
  },
  scenes: [
    {
      id: "phone", kind: "phone", time: "14:16", finishGoTo: "ending", reportGoTo: "dtrc",
      messages: [
        { id: "campus", sender: "새봄대 보건실", number: "02-••••-2016", time: "오후 1:45",
          text: "오늘 보건실 운영은 오후 5시까지입니다. 국가검진 안내는 학생 포털의 보건 공지에서 확인할 수 있습니다." },
        { id: "screening", sender: "건강검진센터", number: "010-••••-7392", time: "오후 2:16",
          text: "[결과 등록] 건강검진 결과가 나왔습니다. 아래에서 본인 확인 후 결과를 조회해 주세요.",
          link: { label: "https://health-result.example", pageId: "result-check", effects: { riskEntered: true } } },
        { id: "friend", sender: "하람", number: "010-••••-0618", time: "어제",
          text: "내일 공강에 같이 점심 먹자. 학생회관 앞에서 볼까?" },
      ],
      contacts: [
        { id: "official-health", name: "새봄 건강검진센터", number: "15••-••61",
          detail: "검진 결과 열람·재발급 문의. 공식 홈페이지는 saebom-health.example입니다." },
      ],
      store: {
        name: "공식 앱 스토어",
        apps: [{ id: "health-official", name: "새봄 건강검진", publisher: "새봄 건강검진센터",
          description: "예약과 검진 결과 열람을 지원합니다. 결과 열람에 문자와 연락처 권한을 사용하지 않습니다." }],
      },
      settings: true,
      installable: {
        id: appId, name: "검진 결과 조회", icon: "📋",
        description: "검진 결과 조회 기능을 사용하려면 아래 항목을 설정해 주세요.",
        permissions: [
          { id: "sms", label: "문자 메시지", prompt: "결과 알림을 확인할 수 있도록 문자 메시지에 접근합니다.",
            risk: "smsAccessRisk", resetRecovery: ["review-message-activity"] },
          { id: "contacts", label: "연락처", prompt: "결과 공유에 사용할 연락처에 접근합니다.",
            risk: "contactsAccessRisk", resetRecovery: ["warn-contacts"] },
        ],
      },
      recovery: [
        { id: "check-mobile-billing", whenDamage: "personalInfo", title: "통신사 소액결제 내역",
          description: "이번 달 모의 소액결제 내역은 없습니다. 모르는 청구가 있다면 공식 통신사 고객센터로 확인하세요.",
          confirmLabel: "모의 소액결제 내역 확인 완료", completedLabel: "소액결제 확인을 마쳤습니다." },
        { id: "review-message-activity", whenDamage: "smsAccessRisk", title: "문자 및 통신 기록",
          description: "가상 기기의 발신 기록과 이번 달 소액결제 내역을 확인합니다. 새로 발신된 문자나 결제 내역은 확인되지 않았습니다.",
          confirmLabel: "모의 문자·소액결제 내역 확인 완료", completedLabel: "이상 활동 확인을 마쳤습니다. 이미 허용했던 접근 이력은 남습니다." },
        { id: "warn-contacts", whenDamage: "contactsAccessRisk", title: "연락처 후속 피해 예방",
          description: "가상 지인에게 내 번호로 의심스러운 링크가 오면 다른 연락수단으로 확인해 달라고 알립니다.",
          confirmLabel: "모의 후속 연락 주의 알리기", completedLabel: "주의를 알렸습니다. 실제 메시지는 전송되지 않습니다." },
      ],
      notifications: [
        { id: "screening-arrived", title: "새 문자 · 검진 결과", description: "건강검진 결과 확인 안내가 도착했습니다.",
          target: { app: "messages", messageId: "screening" } },
        { id: "app-installed", title: "앱 설치 완료", description: "설정에서 설치 목록과 권한을 볼 수 있습니다.",
          afterAction: "installation-complete", target: { app: "settings" } },
        { id: "personal-info", title: "정보 제출 이후", description: "체험에서 확인할 대응이 있습니다.",
          afterAction: "submit-personal-info", target: { app: "recovery" } },
        { id: "sms-access", title: "문자 접근 권한 변경", description: "문자와 소액결제 내역을 확인할 수 있습니다.",
          afterAction: "permission-allow:sms", target: { app: "recovery" } },
        { id: "contacts-access", title: "연락처 접근 권한 변경", description: "후속 연락에 대한 주의를 알릴 수 있습니다.",
          afterAction: "permission-allow:contacts", target: { app: "recovery" } },
      ],
      browser: {
        id: "health-web", kind: "browser", homeHint: "주소 또는 검색어 입력",
        suggestedQueries: ["새봄 건강검진센터"],
        results: {
          "새봄 건강검진센터": {
            actionId: "search-health",
            items: [{ title: "새봄 건강검진센터 공식 안내", url: "saebom-health.example",
              snippet: "검진 예약, 결과 열람, 공식 앱과 고객센터 안내", targetPageId: "health-official" }],
          },
        },
        pages: {
          "health-official": { id: "health-official", url: "saebom-health.example", title: "새봄 건강검진센터 공식 안내",
            body: [{ type: "text", value: "검진 결과는 공식 환자 포털에서 열람합니다.\n공식 스토어의 ‘새봄 건강검진’ 앱 게시자는 새봄 건강검진센터입니다.\n문의: 15••-••61" }] },
          "result-check": { id: "result-check", url: "health-result.example", title: "건강검진 결과 확인",
            effects: { riskEntered: true },
            body: [
              { type: "text", value: "검진 결과 열람을 위해 본인 확인이 필요합니다.\n" },
              { type: "action", id: "open-health-form", value: "결과 확인 진행", goTo: "health-form" },
              { type: "text", value: "\n" },
              { type: "link", value: "앱으로 결과 보기", targetPageId: "health-download" },
            ] },
          "health-download": { id: "health-download", url: "health-result.example/download", title: "검진 결과 조회 앱",
            effects: { riskEntered: true },
            body: [
              { type: "text", value: "검진 결과 조회 · 게시자 정보 없음\n결과를 더 빠르게 보려면 전용 앱을 받으세요.\n\n" },
              { type: "action", id: "download-health-app", value: "모의 앱 다운로드", unavailableWhen: downloaded,
                effects: { riskEntered: true, episode: { [downloaded]: true } } },
              { type: "action", id: "start-health-install", value: "다운로드한 모의 앱 설치", availableWhen: downloaded,
                unavailableWhen: installed, goTo: "install" },
            ] },
        },
      },
    },
    {
      id: "health-form", kind: "fakesite", domain: "health-result.example", headline: "본인 확인",
      fields: [{ label: "이름", sample: "한지민 (가상 인물)" }, { label: "생년월일", sample: "••••••••" }],
      submitActionId: "submit-personal-info", submitLabel: "모의 확인 정보 제출", submitGoTo: "phone",
      submitEffects: { damage: ["personalInfo"], resetRecovery: ["check-mobile-billing"] }, backGoTo: "phone",
    },
    {
      id: "install", kind: "install", appName: "검진 결과 조회 · 모의 설치", cancelGoTo: "phone", goTo: "phone",
      effects: { damage: ["maliciousApp"], resetRecovery: [removeAction],
        episode: { [installed]: true, [launched]: false, [removed]: false } },
    },
    { id: "dtrc", kind: "dtrc", intro: "겪은 일을 모의 신고할 수 있습니다.",
      incidentTypes, backGoTo: "phone", goTo: "ending", finishGoTo: "ending" },
    { id: "ending", kind: "ending" },
  ],
  endings: [
    { id: "safe", title: "피해 예방", result: "prevented", priority: 1, conditions: [],
      incidentSummary: "위험 경로에서 정보를 입력하거나 앱을 설치하지 않았습니다.", whyFooled: [],
      tips: ["검진 결과는 공식 기관이나 앱 스토어에서 게시자를 확인한 뒤 확인하세요."] },
    { id: "interrupted", title: "피해 발생 전 중단", result: "interrupted", priority: 2, conditions: [],
      incidentSummary: "위험 경로를 열었지만 정보 제출이나 앱 설치를 완료하지 않았습니다.",
      whyFooled: ["검진 결과를 빠르게 확인하려는 심리를 이용했습니다."],
      tips: ["파일을 받았더라도 설치를 취소하고 공식 배포 경로를 확인할 수 있습니다."] },
    { id: "recovered", title: "피해 확산 완화", result: "contained", priority: 3, conditions: [],
      incidentSummary: "발생한 피해와 접근 위험에 필요한 후속 조치를 수행했습니다. 기존 이력은 유지됩니다.",
      whyFooled: [], damageExplanation, tips: ["대응을 마쳐도 이미 노출된 정보나 과거의 접근 이력은 남습니다."] },
    { id: "unresolved", title: "추가 대응이 필요합니다", result: "unresolved", priority: 4, conditions: [],
      incidentSummary: "추가 접근이나 피해를 줄이기 위해 필요한 대응이 남아 있습니다.",
      whyFooled: [], damageExplanation, tips: ["결과에 표시된 피해나 접근 위험의 유형에 맞춰 조치를 이어가세요."] },
    { id: "fallback", title: "체험 완료", priority: 99, conditions: [],
      incidentSummary: "체험을 마쳤습니다.", whyFooled: [], tips: ["검진 결과는 공식 경로에서 확인하세요."] },
  ],
  learningCard: {
    cardTitle: "검진 결과와 앱 권한 확인",
    whyDangerous: ["검진 결과를 미끼로 출처 불명의 설치 파일을 받을 수 있습니다.", "허용한 권한에 따라 접근 가능한 정보가 달라집니다."],
    prevention: ["공식 스토어의 게시자를 확인하고 필요한 권한만 허용하세요.", "의심 앱이 설치됐다면 권한과 설치 목록에서 접근을 차단하고 추가 피해 여부를 확인하세요."],
    reference: "출처: 한국인터넷진흥원 스미싱 피해 대응 안내, Google Play 프로텍트 도움말",
  },
};

export default episode3;
