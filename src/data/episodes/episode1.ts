import type { Episode, InboxEmail, ReadingScene } from "../../types/types";

const normalMail = [
  {
    id: "campus", sender: "새봄대학교 학사팀", address: "academic@saebom.example",
    subject: "[학사 안내] 수강 정정 기간", date: "오늘 09:00",
    message: "다음 주 월요일 오전 9시부터 수강 정정이 시작됩니다. 세부 일정은 학생 포털 학사 공지에서 확인해주세요.",
  },
  {
    id: "order", sender: "놋데몰 주문센터", address: "orders@notdemall.co.kr",
    subject: "[주문 안내] 주문한 텀블러가 발송되었습니다", date: "오늘 08:51",
    message: "주문하신 스테인리스 텀블러가 발송되었습니다. 배송 현황은 공식 쇼핑몰의 주문 내역에서 확인할 수 있습니다.",
  },
  {
    id: "project", sender: "정하람", address: "haram@saebom.example",
    subject: "조별 발표 자료 정리했어", date: "어제 18:30",
    message: "출처 목록이랑 발표 순서를 정리했어. 내일 점심 먹고 학생회관에서 슬라이드 순서 맞춰 보자!",
  },
  {
    id: "library", sender: "새봄대학교 도서관", address: "library@saebom.example",
    subject: "[도서관] 대출 도서 반납 예정", date: "어제 14:20",
    message: "대출한 '디지털 사회의 이해'가 금요일 반납 예정입니다. 연장은 도서관 앱의 대출 현황에서 확인해주세요.",
  },
];

const normalInbox: InboxEmail[] = normalMail.map((mail) => ({
  id: mail.id, sender: mail.sender, subject: mail.subject, preview: mail.message,
  date: mail.date, goTo: `reading-${mail.id}`,
}));

const normalScenes: ReadingScene[] = normalMail.map((mail) => ({
  id: `reading-${mail.id}`, kind: "reading", mailId: mail.id,
  sender: mail.sender, senderAddress: mail.address, subject: mail.subject,
  date: mail.date, body: [{ type: "text", value: mail.message }], backTo: "inbox",
}));

const episode1: Episode = {
  id: "ep1",
  title: "새 메일이 도착했습니다",
  introNotice: "가상 PC에서 메일과 인터넷을 살펴보세요. 언제든 체험을 마칠 수 있습니다.",
  startSceneId: "desktop",
  hubSceneId: "desktop",
  recommendedActions: [
    { actionId: "check-sender", label: "메일의 실제 발신자 주소 확인", timing: "before_damage" },
    { actionId: "page:official", label: "공식 사이트에서 행사 확인", timing: "before_damage" },
    { actionId: "check-mobile-billing", label: "통신사 공식 경로에서 소액결제 내역 확인", timing: "after_damage", whenDamage: "personalInfo" },
    { actionId: "call-card", label: "카드사에 부정 사용을 알리고 카드 이용 정지 요청", timing: "after_damage", whenDamage: "paymentInfo" },
  ],
  recoveryRequirements: {
    personalInfo: ["check-mobile-billing"],
    paymentInfo: ["call-card"],
    financialLoss: ["call-card"],
  },
  initialState: { moneyLost: 0 },
  scenes: [
    {
      id: "desktop",
      kind: "desktop",
      notificationText: "📧 새 메일이 도착했습니다",
      notificationGoTo: "inbox",
      finishGoTo: "ending",
      apps: [
        { id: "open-mail", icon: "📧", label: "메일", goTo: "inbox" },
        { id: "open-browser", icon: "🌐", label: "인터넷", goTo: "browser" },
      ],
    },
    {
      id: "inbox",
      kind: "inbox",
      emails: [
        normalInbox[0],
        {
          id: "mail-1",
          sender: "놋데몰 이벤트팀",
          subject: "[당첨 안내] 고객 감사 경품에 당첨되셨습니다",
          preview: "20만원 상당의 경품 배송지를 확인해주세요...",
          date: "오늘 08:57",
          goTo: "reading",
          effects: { timeCost: 1 },
        },
        ...normalInbox.slice(1),
      ],
    },
    ...normalScenes,
    {
      id: "reading",
      kind: "reading",
      mailId: "mail-1",
      sender: "놋데몰 이벤트팀",
      subject: "[당첨 안내] 고객 감사 경품에 당첨되셨습니다",
      date: "방금 전",
      backTo: "inbox",
      reportGoTo: "dtrc-safe",
      finishGoTo: "ending",
      body: [
        {
          type: "text",
          value: "안녕하세요, 놋데몰을 이용해주셔서 감사합니다.\n\n고객 감사 행사에서 20만원 상당의 생활가전 경품에 당첨되셨습니다. 배송을 위해 아래에서 수령 정보를 확인해주세요.\n\n",
        },
        {
          type: "link",
          id: "open-suspicious-link",
          value: "[경품 배송지 확인]",
          goTo: "fakesite",
          effects: {
            riskEntered: true,
            timeCost: 1,
          },
        },
        { type: "text", value: "\n\n" },
        {
          type: "link",
          id: "check-sender",
          value: "보낸 사람의 자세한 주소 보기",
          goTo: "sender-check",
          effects: {
            timeCost: 1,
          },
        },
        { type: "text", value: "\n\n※ 오늘 안에 정보를 확인하지 않으면 당첨이 취소됩니다." },
      ],
    },
    {
      id: "sender-check",
      kind: "choice",
      channel: "email",
      sender: "보낸 사람 정보",
      body: [{ type: "text", value: "표시 이름: 놋데몰 이벤트팀\n실제 주소: event@notdemall-notice.com\n\n수신: 지민 <jimin@saebom.example>" }],
      options: [
        { id: "back", text: "메일로 돌아가기", goTo: "reading" },
        { id: "check-official", text: "인터넷에서 공식 행사를 확인하기", goTo: "browser" },
      ],
    },
    {
      id: "browser",
      kind: "browser",
      homeHint: "기관이나 업체 이름을 직접 검색해보세요",
      suggestedQueries: ["놋데몰 공식 사이트", "notdemall-notice.com"],
      results: {
        "놋데몰 공식 사이트": {
          actionId: "search-official",
          items: [{ title: "놋데몰 공식 홈페이지", url: "notdemall.co.kr", snippet: "상품 검색, 주문 내역, 공지사항, 진행 중인 이벤트를 확인할 수 있는 온라인 스토어입니다.", targetPageId: "official" }],
          effects: { timeCost: 2 },
        },
        "notdemall-notice.com": {
          actionId: "search-domain",
          items: [{ title: "도메인 등록 정보 조회", url: "notdemall-notice.com", snippet: "등록일, 운영자 공개 여부 등 등록 정보를 확인할 수 있습니다.", targetPageId: "domain-info" }],
          effects: { timeCost: 2 },
        },
      },
      pages: {
        official: {
          id: "official",
          url: "notdemall.co.kr",
          title: "놋데몰 공식 홈페이지",
          body: [{ type: "text", value: "공지사항\n• 배송 일정 안내\n• 고객센터 이메일: help@notdemall.co.kr\n\n진행 중인 이벤트\n• 여름 세일 20%\n• 리뷰 적립금 이벤트\n\n종료된 이벤트\n• 신학기 문구 할인" }],
        },
        "domain-info": {
          id: "domain-info",
          url: "address-check.example/notdemall-notice.com",
          title: "인터넷 주소 정보",
          body: [{ type: "text", value: "주소: notdemall-notice.com\n만들어진 날짜: 3일 전\n운영자 정보: 공개되지 않음" }],
        },
      },
    },
    {
      id: "fakesite",
      kind: "fakesite",
      domain: "notdemall-notice.com",
      headline: "경품 배송지를 확인해주세요",
      fields: [
        { label: "받는 사람", sample: "한지민 (가상 인물)" },
        { label: "휴대폰 번호", sample: "010-••••-0427" },
        { label: "배송 주소", sample: "새봄시 연습로 ·•• (가상 주소)" },
      ],
      submitGoTo: "delivery-fee-lure",
      submitActionId: "submit-personal-info",
      submitLabel: "모의 배송지 정보 제출",
      backLabel: "배송지 제출 전 돌아가기",
      submitEffects: {
        damage: ["personalInfo"],
        timeCost: 2,
      },
      backGoTo: "reading",
    },
    {
      id: "delivery-fee-lure",
      kind: "choice",
      channel: "app",
      sender: "놋데몰 경품 배송",
      body: [{ type: "text", value: "배송지 확인이 완료되었습니다.\n\n경품 발송을 위해 배송비 1,000원을 결제해주세요. 결제하지 않으면 접수가 취소됩니다." }],
      options: [
        { id: "pay", text: "추가 배송비 요청 확인", goTo: "payment-site" },
        { id: "stop", text: "결제 중단", goTo: "response" },
      ],
    },
    {
      id: "payment-site",
      kind: "fakesite",
      domain: "pay.notdemall-notice.com",
      headline: "배송비 1,000원 결제",
      fields: [
        { label: "카드번호", sample: "•••• •••• •••• 0427" },
        { label: "유효기간", sample: "••/••" },
        { label: "생년월일", sample: "••••••" },
      ],
      submitGoTo: "damage",
      submitActionId: "submit-payment-info",
      submitLabel: "모의 결제정보 제출",
      backLabel: "결제 중단",
      submitEffects: {
        damage: ["paymentInfo", "financialLoss"],
        episode: { moneyLost: 500000 },
        timeCost: 2,
      },
      backGoTo: "response",
    },
    {
      id: "damage",
      kind: "damage",
      events: [
        { channel: "sms", sender: "카드사", text: "해외 온라인 결제 500,000원이 승인되었습니다." },
        { channel: "sms", sender: "알 수 없는 번호", text: "고객님의 개인정보를 확인했습니다. 추가 인증이 필요합니다." },
      ],
      goTo: "response",
    },
    {
      id: "response",
      kind: "response",
      actions: [
        {
          id: "check-mobile-billing", label: "통신사 소액결제 내역 확인", whenDamage: "personalInfo",
          simulation: {
            title: "가상 통신사 · 소액결제 내역",
            description: "이번 달 소액결제 내역: 없음. 의심 거래가 보이면 공식 고객센터에 문의할 수 있습니다.",
            confirmLabel: "소액결제 내역 확인 완료",
            completedLabel: "모의 소액결제 내역을 확인했습니다.",
          },
        },
        {
          id: "call-card", label: "카드사에 연락하고 카드 이용 정지", whenDamage: "paymentInfo",
          simulation: {
            title: "가상 카드사 · 부정 사용 대응",
            description: "해외 온라인 결제 500,000원이 표시됩니다. 본인이 이용하지 않은 거래라면 카드사에 알리고 추가 결제를 막을 수 있습니다.",
            confirmLabel: "부정 사용 알리기 및 모의 카드 정지",
            completedLabel: "모의 카드 이용을 정지했습니다. 이미 발생한 결제는 별도 확인이 필요합니다.",
          },
        },
        { id: "warn-family", label: "가족에게 후속 연락 주의 알리기", whenDamage: "personalInfo" },
      ],
      goTo: "dtrc-damaged",
      finishGoTo: "ending",
    },
    {
      id: "dtrc-safe",
      kind: "dtrc",
      intro: "수상한 메일을 신고하시겠습니까?",
      incidentTypes: [
        { label: "피싱", description: "메일이나 가짜 사이트로 개인정보를 노리는 사기" },
        { label: "스미싱", description: "문자메시지 속 링크를 이용한 사기" },
        { label: "광고 메일", description: "상품이나 서비스를 홍보하는 메일" },
      ],
      goTo: "ending",
      finishGoTo: "ending",
    },
    {
      id: "dtrc-damaged",
      kind: "dtrc",
      intro: "겪은 일을 신고하시겠습니까?",
      incidentTypes: [
        { label: "피싱", description: "메일이나 가짜 사이트로 개인정보를 노리는 사기" },
        { label: "스미싱", description: "문자메시지 속 링크를 이용한 사기" },
        { label: "광고 메일", description: "상품이나 서비스를 홍보하는 메일" },
      ],
      goTo: "ending",
      finishGoTo: "ending",
    },
    { id: "ending", kind: "ending" },
  ],
  endings: [
    {
      id: "prevented",
      title: "피해 예방",
      result: "prevented",
      priority: 1,
      conditions: [],
      incidentSummary: "메일 속 링크를 열지 않아 피해가 발생하지 않았습니다.",
      whyFooledLabel: "사기범이 노린 것",
      whyFooled: ["뜻밖의 경품으로 기대감을 만들었습니다.", "실제 쇼핑몰과 비슷한 이름과 주소를 사용했습니다.", "오늘 안에 취소된다는 말로 판단을 재촉했습니다."],
      tips: ["메일 속 링크 대신 공식 사이트를 직접 검색하세요.", "표시 이름보다 실제 발신자 주소를 확인하세요.", "시간을 재촉할수록 잠시 멈추고 주변에 물어보세요."],
      hypotheticalDamage: ["이름, 전화번호와 주소가 유출될 수 있습니다.", "소액 배송비 결제창에서 카드정보까지 빼앗길 수 있습니다."],
    },
    {
      id: "stopped",
      title: "입력 전 중단",
      result: "interrupted",
      priority: 2,
      conditions: [],
      incidentSummary: "메일의 링크를 열었지만 정보를 입력하기 전에 중단해 피해를 막았습니다.",
      whyFooledLabel: "사기범이 노린 것",
      whyFooled: ["경품 수령처럼 자연스러운 절차로 보이게 했습니다.", "처음에는 평범한 배송 정보만 요구했습니다."],
      tips: ["링크를 열었더라도 수상한 요구가 나오면 바로 중단하세요.", "공식 사이트를 새로 열어 같은 행사가 있는지 확인하세요."],
    },
    {
      id: "contained",
      title: "피해 확산 완화",
      result: "contained",
      priority: 3,
      conditions: [],
      incidentSummary: "정보 노출 이후 필요한 조치를 수행했습니다. 이미 발생한 피해는 이 회차에 남아 있습니다.",
      whyFooledLabel: "어떻게 유도했을까요?",
      whyFooled: ["평범한 배송 정보부터 요구해 경계심을 낮췄습니다."],
      damageExplanation: {
        paymentInfo: "소액 배송비를 내라는 요청으로 결제정보까지 노출됐습니다.",
        financialLoss: "이 체험에서는 이후 50만 원의 부정 결제가 발생했습니다. 카드 정지는 이미 발생한 결제를 취소하지 않습니다.",
      },
      tips: ["연락처를 입력했다면 통신사 공식 경로로 소액결제 내역을 확인하고, 이어지는 인증·결제 요청은 별도로 확인하세요."],
    },
    {
      id: "unresolved",
      title: "추가 대응이 필요합니다",
      result: "unresolved",
      priority: 4,
      conditions: [],
      incidentSummary: "정보가 노출되었으며 추가 피해를 줄이기 위한 대응이 남아 있습니다.",
      whyFooled: ["평범한 경품 배송 절차로 보이도록 꾸몄습니다."],
      damageExplanation: {
        paymentInfo: "결제정보가 노출됐습니다. 카드사 공식 경로로 신속히 연락하세요.",
        financialLoss: "이 체험에서는 50만 원의 부정 결제가 발생했습니다.",
      },
      tips: ["노출된 정보에 맞는 대응을 신속히 진행하세요."],
    },
    {
      id: "fallback",
      title: "체험 완료",
      priority: 99,
      conditions: [],
      incidentSummary: "이 메일은 경품을 미끼로 개인정보와 결제정보를 노린 피싱이었습니다.",
      whyFooled: ["실제 업체와 비슷한 화면과 주소를 사용했습니다."],
      tips: ["메일 속 링크 대신 공식 사이트를 직접 찾아 확인하세요."],
    },
  ],
  learningCard: {
    cardTitle: "뜻밖의 당첨 안내를 받았을 때",
    whyDangerous: ["처음에는 평범한 배송 정보만 요구해 경계심을 낮춥니다.", "이후 배송비나 인증을 이유로 결제정보까지 요구할 수 있습니다."],
    prevention: ["메일 속 링크 대신 업체 이름을 직접 검색해 확인하기", "실제 발신자 주소 확인하기", "연락처를 입력했다면 소액결제 내역 확인하기. 결제정보를 입력했다면 카드사 공식 경로로 연락하기"],
    reference: "출처: 한국인터넷진흥원(KISA) 피싱 후 모바일 결제 확인 안내, KB국민카드 부정 사용 안내",
  },
};

export default episode1;
