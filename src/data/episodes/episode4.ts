import type { Episode } from "../../types/types";

const pending = "sns:pending-approval";
const locked = "sns:account-locked";
const otherSession = "sns:other-session";
const takeoverSeen = "sns:takeover-seen";
const twoStep = "sns:two-step";

const damageExplanation = {
  credentials: "모의 인증정보를 제출했습니다. 이 행동만으로 다른 사람이 실제로 로그인했다고 판정하지 않습니다.",
  accountTakeover: "모의 외부 로그인을 승인해 낯선 기기 세션이 생성되고 원래 기기의 접근이 제한됐습니다. 접근을 복구해도 당시의 로그인 이력은 남습니다.",
};

const episode4: Episode = {
  id: "ep4",
  title: "친구가 메시지를 보냈습니다",
  introNotice: "가상 스마트폰에서 평소에 보던 대화와 새 메시지를 확인해 보세요.",
  startSceneId: "phone",
  recommendedActions: [
    { actionId: "contact-verify:haram", label: "기존 연락처에서 별도 채널로 친구에게 확인", timing: "before_damage" },
    { actionId: "account-password", label: "공식 계정 보안에서 모의 비밀번호 변경", timing: "after_damage", whenDamage: "credentials" },
    { actionId: "account-end-sessions", label: "다른 기기의 모의 로그인 세션 종료", timing: "after_damage", whenDamage: "accountTakeover" },
  ],
  recoveryRequirements: {
    credentials: ["account-password"],
    accountTakeover: ["account-recover", "account-end-sessions"],
  },
  resultObservations: [
    { label: "신원 확인 방식", empty: "이번 회차에서 신원 확인 행동을 하지 않았습니다.", actions: [
      { id: "dm-profile:haram", label: "프로필을 확인했습니다. 프로필만으로는 신원이 확인되지 않습니다." },
      { id: "dm-reply:haram:confirm", label: "같은 SNS 계정에 질문했습니다. 독립적인 본인 확인은 아닙니다." },
      { id: "contact-verify:haram", label: "기존 연락처로 별도 확인해 친구가 보낸 요청이 아님을 확인했습니다." },
    ] },
    { label: "수행한 계정 보안 조치", empty: "이번 회차에서 계정 보안 조치를 하지 않았습니다.", actions: [
      { id: "account-activity", label: "가상 로그인 기록 확인" },
      { id: "account-recover", label: "모의 계정 접근 복구" },
      { id: "account-password", label: "모의 비밀번호 변경" },
      { id: "account-end-sessions", label: "다른 기기 세션 종료" },
      { id: "account-mfa", label: "모의 2단계 인증 설정" },
    ] },
  ],
  scenes: [
    {
      id: "phone", kind: "phone", time: "18:42", finishGoTo: "ending", reportGoTo: "dtrc",
      messenger: [
        { id: "club", name: "사진 동아리", handle: "@campus-photo", profile: "새봄대 사진 동아리 단체 대화",
          preview: "내일 모임은 학생회관 2층이에요.", history: [
            { id: "club-1", role: "peer", text: "내일 모임은 학생회관 2층이에요.", time: "오후 5:12" },
            { id: "club-2", role: "self", text: "확인했어요. 카메라 챙겨 갈게요.", time: "오후 5:18" },
          ], replies: [{ id: "ack", text: "내일 봐요!", response: "네, 내일 만나요." }] },
        { id: "haram", name: "정하람", handle: "@haram_campus", profile: "사진 동아리 · 과제와 일상 사진",
          preview: "지난번 사진 공유했어. 오늘 중으로 열어줄래?",
          openEffects: { episode: { "sns:request-seen": true } },
          history: [
            { id: "past-1", role: "self", text: "지난주 축제 사진 내가 모아둘게!", time: "지난주 금요일" },
            { id: "past-2", role: "peer", text: "고마워. 다음 모임 때 같이 보자.", time: "지난주 금요일" },
            { id: "new-1", role: "peer", text: "지난번 사진 공유했어. 오늘 중으로 열어줄래?", time: "오후 6:42" },
            { id: "new-2", role: "peer", text: "아래 앨범에서 접근 확인을 부탁해. 나 지금 수업 중이라 통화는 어려워.", time: "오후 6:42" },
          ],
          replies: [
            { id: "confirm", text: "하람아, 이거 네가 보낸 거 맞아?", response: "응, 나 맞아. 여기에서 바로 확인해 주면 돼." },
            { id: "later", text: "잠깐, 확인하고 다시 연락할게.", response: "알았어. 오늘 안으로만 부탁할게." },
          ],
          link: { label: "공유 앨범 열기", pageId: "album", effects: { riskEntered: true } } },
        { id: "seminar", name: "민솔", handle: "@minsol_study", profile: "세미나 조원",
          preview: "발표 자료는 공유 문서에 정리했어.", history: [
            { id: "seminar-1", role: "peer", text: "발표 자료는 공유 문서에 정리했어.", time: "어제" },
            { id: "seminar-2", role: "self", text: "고마워. 저녁에 읽어볼게.", time: "어제" },
          ] },
      ],
      messages: [
        { id: "known-friend", sender: "하람 (저장됨)", number: "010-••••-0438", time: "지난주",
          text: "다음 모임 장소 바뀌면 이 번호로 연락 줘. SNS 알림은 꺼둘 때가 있어." },
        { id: "campus", sender: "새봄대 공지", number: "02-••••-2105", time: "오늘",
          text: "내일 학생회관 운영 시간은 학생 포털에서 확인할 수 있습니다." },
      ],
      contacts: [
        { id: "haram", name: "정하람 (기존 연락처)", number: "010-••••-0438", detail: "동아리에서 저장한 연락처",
          verification: { prompt: "기존 연락처로 모의 확인 요청",
            response: "하람: 그 링크는 내가 보낸 게 아니야. 오늘 SNS에 접속하지 못했어. 앨범은 열지 말고 내가 계정을 확인할게." } },
        { id: "minsol", name: "민솔", number: "010-••••-3016", detail: "세미나 조원" },
      ],
      notifications: [
        { id: "dm-arrived", title: "새 메신저 알림 · 정하람", description: "공유 앨범에 대한 메시지가 도착했습니다.",
          target: { app: "messenger", threadId: "haram" } },
        { id: "account-request", title: "가상 로그인 승인 요청", description: "요청을 보지 않아도 계정 보안에서 상태를 확인할 수 있습니다.",
          afterAction: "submit-sns-credentials", availableWhen: pending, target: { app: "account" } },
        { id: "account-alert", title: "보안 알림 · 낯선 기기에서 로그인", description: "가상 계정에서 현재 기기의 접근이 제한됐습니다.",
          afterAction: "approve-sns-session", target: { app: "account" } },
      ],
      browser: {
        id: "sns-web", kind: "browser", homeHint: "주소 또는 검색어 입력",
        suggestedQueries: ["새봄 SNS 도움말"],
        results: {
          "새봄 SNS 도움말": { actionId: "search-sns-help", items: [
            { title: "새봄 SNS 도움말", url: "saebom-social.example",
              snippet: "로그인 활동과 계정 보안, 공유 앨범 안내", targetPageId: "sns-help" },
          ] },
        },
        pages: {
          "sns-help": { id: "sns-help", url: "saebom-social.example", title: "새봄 SNS 도움말",
            body: [{ type: "text", value: "공유 앨범은 새봄 SNS 앱이나 saebom-social.example에서 볼 수 있습니다. 로그인 기록과 2단계 인증은 계정 보안 메뉴에서 확인할 수 있습니다." }] },
          album: { id: "album", url: "shared-album.example", title: "공유 앨범 · 모의 화면",
            effects: { riskEntered: true },
            body: [
              { type: "text", value: "공유 앨범 접근 권한을 확인해 주세요. 이 페이지의 모든 동작은 체험 안에서만 일어납니다.\n" },
              { type: "action", id: "open-sns-form", value: "모의 인증 정보 화면 보기", goTo: "credential-preview", unavailableWhen: pending },
              { type: "action", id: "approve-sns-session", value: "모의 외부 로그인 요청 승인", availableWhen: pending,
                effects: { damage: ["accountTakeover"], resetRecovery: ["account-recover", "account-end-sessions"],
                  episode: { [pending]: false, [locked]: true, [otherSession]: true, [takeoverSeen]: true } } },
              { type: "action", id: "dismiss-sns-session", value: "모의 로그인 요청 거부", availableWhen: pending,
                effects: { episode: { [pending]: false } } },
            ],
          },
        },
      },
      account: {
        name: "새봄 SNS · 내 가상 계정",
        activity: [
          { id: "known-device", device: "현재 가상 스마트폰", detail: "내가 사용하는 가상 기기" },
          { id: "other-device", device: "등록되지 않은 가상 기기", detail: "이 체험에서 승인한 외부 로그인 시도",
            visibleWhen: takeoverSeen, activeWhen: otherSession },
        ],
        securityFlags: [
          { key: locked, active: "현재 기기 접근 제한 · 계정 복구 사용 가능", inactive: "현재 기기에서 계정에 접근 가능" },
          { key: otherSession, active: "낯선 기기 세션이 활성 상태입니다.", inactive: "활성 상태의 낯선 기기 세션 없음" },
          { key: twoStep, active: "가상 2단계 인증 사용 중", inactive: "가상 2단계 인증 꺼짐" },
        ],
        operations: [
          { id: "account-recover", label: "모의 계정 복구", description: "플레이어의 기존 가상 기기에서 계정 접근을 되찾습니다. 답변이나 인증번호를 입력할 필요가 없습니다.",
            confirmLabel: "모의 계정 접근 복구 완료", availableWhen: locked,
            effects: { recovery: ["account-recover"], episode: { [locked]: false } } },
          { id: "account-password", label: "모의 비밀번호 변경", description: "기존 가상 비밀번호를 더 이상 사용할 수 없도록 바꿉니다. 실제 비밀번호는 입력하지 않습니다.",
            confirmLabel: "모의 비밀번호 변경 완료", unavailableWhen: locked,
            effects: { recovery: ["account-password"], episode: { [pending]: false } } },
          { id: "account-end-sessions", label: "다른 기기 세션 종료", description: "현재 가상 기기를 제외한 로그인 세션을 끊습니다. 과거 기록은 남습니다.",
            confirmLabel: "모의 다른 기기 세션 종료", availableWhen: otherSession, unavailableWhen: locked,
            effects: { recovery: ["account-end-sessions"], episode: { [otherSession]: false } } },
          { id: "account-mfa", label: "2단계 인증 설정", description: "가상 계정의 다음 로그인에 추가 확인을 켭니다. 이미 활성화된 세션은 별도로 종료해야 합니다.",
            confirmLabel: "모의 2단계 인증 사용", unavailableWhen: twoStep,
            effects: { episode: { [twoStep]: true } } },
        ],
      },
    },
    {
      id: "credential-preview", kind: "fakesite", domain: "shared-album.example", headline: "체험용 인증정보 제출 미리보기",
      fields: [{ label: "가상 계정", sample: "체험용 계정" }, { label: "가상 인증 값", sample: "•••••• (예시)" }],
      submitActionId: "submit-sns-credentials", submitLabel: "모의 인증정보 제출", submitGoTo: "phone",
      submitEffects: { damage: ["credentials"], resetRecovery: ["account-password"], episode: { [pending]: true } },
      backGoTo: "phone",
    },
    { id: "dtrc", kind: "dtrc", intro: "이 대화나 계정 피해를 모의 신고할 수 있습니다.",
      incidentTypes: [{ label: "계정 탈취 및 지인 사칭", description: "익숙한 SNS 계정을 이용한 사칭 요청" }],
      backGoTo: "phone", goTo: "ending", finishGoTo: "ending" },
    { id: "ending", kind: "ending" },
  ],
  endings: [
    { id: "prevented", title: "피해 예방", result: "prevented", priority: 1, conditions: [],
      incidentSummary: "위험 링크에 들어가지 않아 인증정보 노출이나 계정 피해가 발생하지 않았습니다.",
      whyFooled: ["익숙한 프로필과 실제 과거 대화가 새 요청에 신뢰를 더했습니다."],
      tips: ["친숙한 계정의 새 요청도 기억하고 있던 연락처로 따로 확인하세요."] },
    { id: "interrupted", title: "정보 제출 전 중단", result: "interrupted", priority: 2, conditions: [],
      incidentSummary: "위험 경로에 접근했지만 모의 인증정보를 제출하지 않았습니다.", whyFooled: [],
      tips: ["링크를 이미 열었더라도 입력을 멈추고, 공식 앱에서 기록을 직접 확인할 수 있습니다."] },
    { id: "contained", title: "계정 피해 확산 완화", result: "contained", priority: 3, conditions: [],
      incidentSummary: "확인된 피해에 필요한 계정 조치를 완료했습니다. 과거 피해와 로그인 이력은 남습니다.",
      whyFooled: [], damageExplanation, tips: ["이후에는 공식 앱의 로그인 기록과 2단계 인증 설정을 확인하세요."] },
    { id: "unresolved", title: "계정 대응이 더 필요합니다", result: "unresolved", priority: 4, conditions: [],
      incidentSummary: "확인된 피해에 대한 조치가 남은 상태로 체험을 마쳤습니다.",
      whyFooled: [], damageExplanation, tips: ["공식 계정 보안에서 비밀번호를 바꾸고, 접근 제한이나 낯선 세션은 해당 상태에 맞게 조치하세요."] },
    { id: "fallback", title: "체험 완료", priority: 99, conditions: [],
      incidentSummary: "가상 SNS 체험을 마쳤습니다.", whyFooled: [], tips: ["낯선 요청은 별도의 연락 방법으로 확인하세요."] },
  ],
  learningCard: {
    cardTitle: "친구 계정이라도 요청은 따로 확인",
    whyDangerous: ["계정을 빼앗기면 익숙한 프로필이나 예전 대화가 그대로 보일 수 있습니다."],
    prevention: ["기존에 저장한 연락 방법으로 다시 확인하세요.", "노출 뒤에는 공식 서비스에서 비밀번호와 로그인 세션을 점검하세요."],
    reference: "출처: CISA 별도 채널 확인 안내, KISA 메신저 피싱 주의, Google 계정 보호 안내",
  },
};

export default episode4;
