import type { Episode } from "../../types/types";

const episode2: Episode = {
  id: "ep2",
  title: "택배 배송조회 스미싱",
  startSceneId: "phone",
  introNotice: "문자, 브라우저, 연락처가 있는 가상 스마트폰을 살펴보세요.",
  recommendedActions: [
    { actionId: "sms-sender:delivery", label: "발신 번호 확인", timing: "before_damage" },
    { actionId: "shipment:tumbler", label: "공식 배송 앱에서 배송 상태 확인", timing: "before_damage" },
    { actionId: "check-mobile-billing", label: "통신사 공식 경로에서 소액결제 내역 확인", timing: "after_damage", whenDamage: "personalInfo" },
  ],
  recoveryRequirements: { personalInfo: ["check-mobile-billing"] },
  scenes: [
    {
      id: "phone",
      kind: "phone",
      time: "10:24",
      finishGoTo: "ending",
      reportGoTo: "dtrc-safe",
      delivery: {
        name: "새봄택배",
        shipments: [{
          id: "tumbler", item: "스테인리스 텀블러", order: "ORDER-••42",
          tracking: "SB-••••-0724", status: "배송 중 · 주소 확인 완료",
          address: "새봄시 연습로 •• (가상 주소)",
          updates: ["09:05 지역 배송 거점 도착", "10:10 담당 기사 배송 시작", "오늘 18시 전 도착 예정"],
        }],
        support: { name: "새봄택배 공식 고객센터", number: "15••-••20", hours: "평일 09:00–18:00" },
      },
      recovery: [{
        id: "check-mobile-billing", whenDamage: "personalInfo", title: "통신사 소액결제 내역",
        description: "가상 통신사의 이번 달 내역입니다. 결제된 항목은 없습니다. 모르는 청구가 보이면 문자 속 번호 대신 공식 고객센터에 문의하세요.",
        confirmLabel: "모의 소액결제 내역 확인 완료", completedLabel: "내역 확인을 마쳤습니다. 노출된 배송 정보는 그대로 남습니다.",
      }],
      messages: [
        {
          id: "campus", sender: "새봄대 학생지원팀", number: "02-••••-0701", time: "오전 10:06",
          text: "오늘 오후 장학금 상담은 학생회관 2층에서 진행합니다. 예약 시간은 학생 포털에서 확인해 주세요.",
        },
        {
          id: "delivery", sender: "배송 안내", number: "010-••••-3084", time: "오전 10:24",
          text: "[배송 안내]\n고객님의 택배가 배송 예정입니다. 주소 정보 오류로 인해 배송이 보류되었습니다. 아래 링크에서 배송지를 확인해주세요.",
          link: { label: "https://delivery-check.example", pageId: "delivery-link", effects: { riskEntered: true } },
        },
        {
          id: "friend", sender: "하람", number: "010-••••-0618", time: "어제",
          text: "내일 발표 연습하러 도서관에서 볼까? 나는 오후 2시부터 가능해.",
        },
      ],
      contacts: [
        { id: "carrier", name: "새봄택배 고객센터", number: "15••-••20", detail: "배송 내역과 배송지 변경 문의" },
        { id: "friend", name: "정하람", number: "010-••••-0618", detail: "팀 프로젝트 친구" },
      ],
      notifications: [
        { id: "delivery-arrived", title: "새 문자 · 배송 안내", description: "배송지 확인 안내가 도착했습니다.",
          target: { app: "messages", messageId: "delivery" } },
        { id: "blocked-contact", title: "연락처 · 배송 문의", description: "저장된 배송 문의 연락처를 열 수 있습니다.",
          afterAction: "sms-block:delivery", target: { app: "contacts", contactId: "carrier" } },
        { id: "delivery-followup", title: "배송 정보 제출 이후", description: "체험에서 확인할 대응이 있습니다.",
          afterAction: "submit-personal-info", target: { app: "recovery" } },
      ],
      browser: {
        id: "phone-web", kind: "browser", homeHint: "주소 또는 검색어 입력",
        suggestedQueries: ["새봄택배 배송조회"],
        results: {
          "새봄택배 배송조회": {
            actionId: "search-carrier",
            items: [{ title: "새봄택배 공식 배송조회", url: "saebom-delivery.example",
              snippet: "운송장 번호로 배송 현황을 확인하고 공식 고객센터 안내를 볼 수 있습니다.", targetPageId: "carrier" }],
          },
        },
        pages: {
          carrier: { id: "carrier", url: "saebom-delivery.example", title: "새봄택배 공식 배송조회",
            body: [{ type: "text", value: "운송장 번호로 배송 현황을 확인합니다. 배송지 변경은 공식 고객센터에 문의하세요.\n\n고객센터 15••-••20" }] },
          "delivery-link": { id: "delivery-link", url: "delivery-check.example", title: "배송지 확인",
            effects: { riskEntered: true },
            body: [
              { type: "text", value: "주소 정보가 확인되지 않아 배송이 보류되었습니다. 배송을 계속하려면 정보를 확인해 주세요.\n\n" },
              { type: "action", id: "open-suspicious-form", value: "배송 정보 확인하기", goTo: "fakesite" },
            ] },
        },
      },
    },
    {
      id: "fakesite",
      kind: "fakesite",
      domain: "delivery-check.example",
      headline: "배송을 계속하려면 본인 확인이 필요합니다",
      fields: [
        { label: "이름", sample: "한지민 (가상 인물)" },
        { label: "전화번호", sample: "010-••••-0427" },
        { label: "주소", sample: "새봄시 연습로 ·•• (가상 주소)" },
      ],
      submitActionId: "submit-personal-info",
      submitGoTo: "damage",
      submitEffects: {
        damage: ["personalInfo"],
        resetRecovery: ["check-mobile-billing"],
      },
      backGoTo: "phone",
    },
    {
      id: "damage",
      kind: "damage",
      events: [
        {
          channel: "call",
          sender: "스팸 의심",
          text: "모르는 번호로 스팸 전화가 계속 걸려옵니다.",
        },
        {
          channel: "app",
          sender: "쇼핑몰 알림",
          text: "같은 배송 정보를 언급하며 확인을 요청하는 연락이 도착했습니다.",
        },
      ],
      goTo: "phone",
      finishGoTo: "ending",
    },
    {
      id: "dtrc-safe",
      kind: "dtrc",
      backGoTo: "phone",
      intro: "이 문자를 신고하시겠습니까?",
      incidentTypes: [
        { label: "스미싱", description: "문자메시지 속 링크를 이용한 사기" },
        { label: "피싱", description: "이메일을 이용해 개인정보나 금전을 노리는 사기" },
        { label: "중고거래 사기", description: "중고거래 플랫폼에서 발생하는 사기" },
      ],
      goTo: "ending",
      finishGoTo: "ending",
    },
    {
      id: "ending",
      kind: "ending",
    },
  ],
  endings: [
    {
      id: "safe",
      title: "피해 예방",
      result: "prevented",
      priority: 1,
      conditions: [],
      incidentSummary:
        '이번 사고는 "택배 배송 지연"을 미끼로 한\n스미싱 문자였습니다.',
      whyFooled: [
        "실제 택배를 기다리는 심리를 이용",
        "배송 보류라는 긴급성 강조",
        "가짜 사이트로 유도",
      ],
      tips: [
        "문자 속 링크는 클릭 전 주소부터 확인",
        "택배사는 문자 링크로 개인정보를 요구하지 않음",
        "의심스러운 문자는 신고",
      ],
      hypotheticalDamage: [
        "모르는 번호로 스팸 전화가 계속 걸려왔을 수 있습니다.",
        "노출된 배송 정보를 이용한 후속 스미싱이 올 수 있습니다.",
      ],
    },
    {
      id: "recovered",
      title: "피해 복구 대응",
      result: "contained",
      priority: 2,
      conditions: [],
      incidentSummary:
        '이번 사고는 "택배 배송 지연"을 미끼로 한\n스미싱 문자였습니다.',
      whyFooled: [
        "실제 택배를 기다리는 심리를 이용",
        "배송 보류라는 긴급성 강조",
        "가짜 사이트로 유도",
      ],
      tips: [
        "문자 속 링크는 클릭 전 주소부터 확인",
        "택배사는 문자 링크로 개인정보를 요구하지 않음",
        "의심스러운 문자는 신고",
      ],
    },
    {
      id: "interrupted",
      title: "피해 발생 전 중단",
      result: "interrupted",
      priority: 3,
      conditions: [],
      incidentSummary: "의심스러운 경로에 들어갔지만 피해 발생 전에 중단했습니다.",
      whyFooled: [],
      tips: ["안내된 링크에서 벗어나 공식 경로로 확인하세요."],
    },
    {
      id: "unresolved",
      title: "추가 대응이 필요합니다",
      result: "unresolved",
      priority: 4,
      conditions: [],
      incidentSummary: "피해 이후 필요한 대응이 남아 있습니다.",
      whyFooled: [],
      tips: ["결과에 표시된 피해와 대응 수칙을 확인하세요."],
    },
    {
      id: "fallback",
      title: "체험 완료",
      priority: 99,
      conditions: [],
      incidentSummary: "체험을 마쳤습니다.",
      whyFooled: [],
      tips: ["의심스러운 안내는 공식 경로로 확인하세요."],
    },
  ],
  learningCard: {
    cardTitle: "택배 배송조회 스미싱",
    whyDangerous: [
      "실제 택배를 기다리는 심리를 이용",
      "배송 보류라는 긴급성 강조",
      "가짜 사이트로 유도",
    ],
    prevention: [
      "문자 속 링크는 클릭 전 주소부터 확인",
      "택배사는 문자 링크로 개인정보를 요구하지 않음",
      "의심스러운 문자는 신고",
    ],
    reference: "출처: 한국인터넷진흥원(KISA) 보호나라, 경찰청 사이버수사국",
  },
};

export default episode2;
