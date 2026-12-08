import type { Episode } from "../../types/types";

const viewedClip = "ep6:clip-viewed";
const viewedOffer = "ep6:offer-viewed";
const sourceTip = "얼굴, 음성, 조회수와 댓글만으로 신뢰하지 마세요. 게시물의 링크를 거치지 않고 공식 채널을 찾아 원본 전체와 게시 맥락을 비교하세요.";
const serviceTip = "투자 전에 공식 조회처에서 업체의 등록 상태와 공식 주소를 함께 확인하세요. 비슷한 이름만으로 같은 서비스라고 판단할 수 없습니다.";
const sharingTip = "확인 전에는 공유를 보류하세요. 이미 공유했다면 삭제하고 정정을 알리세요. 먼저 전달된 복사본이 남을 수 있습니다.";
const responseTip = "송금 피해가 의심되면 공식 금융기관에 즉시 연락해 거래 내역을 알리고 지급정지 등 피해 대응을 요청하세요. 거래와 게시물 기록을 보관하세요.";

const episode6: Episode = {
  id: "ep6",
  title: "믿을 만한 사람의 추천",
  introNotice: "가상 SNS에 오늘 올라온 소식과 짧은 영상을 둘러보세요.",
  startSceneId: "phone",
  recoveryRequirements: { financialLoss: ["finance-response"] },
  recommendedActions: [
    { actionId: "compare-investment-source", label: "게시물 자막과 공식 원본의 맥락 비교", whenAction: "feed-open:clip" },
    { actionId: "page:registry", label: "공식 조회 기록에서 서비스 이름과 주소 확인", whenAction: "page:offer" },
    { actionId: "feed-correct:clip", label: "게시물을 본 사람에게 모의 정정 알림", whenAction: "feed-share:clip" },
    { actionId: "finance-response", label: "가상 금융기관에 피해를 알리고 대응 요청", timing: "after_damage", whenDamage: "financialLoss" },
  ],
  resultObservations: [
    { label: "게시물과 출처", empty: "이번 회차에는 사건 게시물이나 출처를 열어 본 기록이 없습니다.", actions: [
      { id: "feed-open:clip", label: "투자 추천 게시물을 열었습니다." },
      { id: "feed-profile:clip", label: "게시자 프로필을 확인했습니다." },
      { id: "feed-comments:clip", label: "댓글을 열었습니다. 반응은 출처 확인을 대신할 수 없습니다." },
      { id: "feed-media:clip", label: "게시물에 붙은 스토리보드와 자막을 열었습니다." },
      { id: "page:official", label: "전문가의 가상 공식 채널을 열었습니다." },
      { id: "page:original", label: "전체 인터뷰의 발언 맥락을 확인할 수 있는 원본 페이지를 열었습니다." },
      { id: "compare-investment-source", label: "게시물의 가입 권유와 원본의 일반 투자 점검 안내를 비교했습니다." },
    ] },
    { label: "공유 및 정정", empty: "이번 회차에는 사건 게시물을 모의 공유한 기록이 없습니다.", actions: [
      { id: "feed-share:clip", label: "사건 게시물을 공유했습니다. 금융 피해가 없어도 먼저 본 사람이 다른 곳에 전달했을 수 있습니다." },
      { id: "feed-remove-share:clip", label: "자신의 공유를 삭제했습니다. 이미 전달된 글은 회수되지 않습니다." },
      { id: "feed-correct:clip", label: "이전 공유에 대한 모의 정정 알림을 게시했습니다." },
    ] },
    { label: "투자 서비스와 금융 대응", empty: "서비스를 확인하거나 모의 투자에 참여한 기록이 없습니다.", actions: [
      { id: "page:offer", label: "광고의 가상 투자 서비스 정보를 열었습니다." },
      { id: "page:registry", label: "가상 금융기관의 업체·공식 주소 조회 결과를 열었습니다." },
      { id: "finance-prepare", label: "모의 투자 금액과 받을 계좌를 확인했습니다." },
      { id: "finance-cancel", label: "준비한 모의 투자를 취소했습니다." },
      { id: "finance-confirm", label: "모의 투자를 최종 확정해 금전 피해가 발생했습니다." },
      { id: "finance-history", label: "가상 계좌의 거래 내역을 열었습니다." },
      { id: "finance-support", label: "가상 금융기관 고객센터를 확인했습니다." },
      { id: "finance-response", label: "금융기관에 피해를 알리고 모의 지급정지를 요청했습니다. 지급정지와 환급 결과는 확정되지 않았습니다." },
    ] },
  ],
  scenes: [
    {
      id: "phone", kind: "phone", time: "20:04", initialApp: "feed", reportGoTo: "dtrc", finishGoTo: "ending",
      feed: [
        { id: "campus", title: "저녁 산책길 사진", text: "학생회관 뒤 산책길에 조명이 새로 들어왔어요.",
          author: { name: "새봄대 사진동아리", handle: "@campus-photo", bio: "캠퍼스 일상 기록" },
          published: "3시간 전", views: 324, likes: 56,
          comments: [{ id: "walk", name: "솔", text: "기말 끝나고 한 바퀴 돌아야겠네요." }],
          media: { title: "조명이 켜진 산책길", frames: [
            { time: "사진 1", scene: "나무 사이로 이어지는 학생회관 산책길", caption: "해가 진 직후 켜진 산책로 조명." },
          ] } },
        { id: "clip", title: "윤서진의 오늘 투자 브리핑", text: "출근 전 짧게 보는 브리핑. 영상과 함께 안내 페이지를 확인해 보세요.",
          author: { name: "오늘의 경제 클립", handle: "@today-money-clips", bio: "경제 인터뷰와 시장 뉴스를 짧게 정리합니다." },
          published: "2시간 전", views: 48600, likes: 1320,
          comments: [
            { id: "saved", name: "주말기록", text: "영상이 짧아서 일단 저장했어요." },
            { id: "original", name: "도토리", text: "이 인터뷰 전체 제목 아시는 분 있나요?" },
            { id: "joined", name: "정리하는 밤", text: "저는 오늘 안내 페이지 확인했어요." },
          ],
          mediaEffects: { episode: { [viewedClip]: true } },
          media: { title: "게시물 영상 · 짧은 브리핑", frames: [
            { time: "00:00", scene: "윤서진 · 마이크가 놓인 인터뷰 테이블", caption: "투자 전에 확인할 항목이 있습니다." },
            { time: "00:12", scene: "인터뷰 화면 아래에 가입 안내가 붙음", caption: "이번에는 라온 인덱스의 안내 페이지에서 신청할 수 있습니다." },
          ] },
          link: { label: "영상에 첨부된 안내 열기", pageId: "offer" } },
        { id: "library", title: "도서관 야간 운영 안내", text: "시험 기간 2층 열람실을 오후 11시까지 개방합니다.",
          author: { name: "새봄대 도서관", handle: "@saebom-library", bio: "열람실·자료 대출 안내" },
          published: "오늘 16:00", views: 610, likes: 67,
          comments: [{ id: "time", name: "채이", text: "주말 시간도 도서관 공지에서 확인했어요." }] },
        { id: "club", title: "주말 플리마켓 준비 모임", text: "이번 주 금요일 저녁에 학관 앞에서 진열대를 함께 준비해요.",
          author: { name: "새봄 소모임", handle: "@weekend-market", bio: "교내 플리마켓과 나눔 소식" },
          published: "어제", views: 208, likes: 41, comments: [] },
      ],
      browser: {
        id: "web-ep6", kind: "browser", homeHint: "가상 주소 또는 검색어 입력",
        suggestedQueries: ["윤서진 공식 채널", "금융기관 등록 조회"],
        results: {
          "윤서진 공식 채널": { actionId: "search-analyst", items: [
            { title: "윤서진 경제 노트 · 공식 채널", url: "seojin-notes.example", snippet: "윤서진의 전체 인터뷰와 공지 모음", targetPageId: "official" },
          ] },
          "금융기관 등록 조회": { actionId: "search-registry", items: [
            { title: "새봄 금융정보 · 업체 등록 조회", url: "saebom-registry.example", snippet: "등록명과 공식 주소를 함께 볼 수 있는 가상 조회처", targetPageId: "registry" },
          ] },
        },
        pages: {
          official: { id: "official", url: "seojin-notes.example", title: "윤서진 경제 노트 · 공식 채널", body: [
            { type: "text", value: "윤서진 연구원이 운영하는 가상 공식 채널입니다. 이번 주 전체 인터뷰 · 월요일 공개\n" },
            { type: "link", value: "전체 인터뷰 원본 열기", targetPageId: "original" },
            { type: "text", value: "\n공지 · 이 채널에서는 금융 생활 교육 자료와 강연 일정을 안내합니다." },
          ] },
          original: { id: "original", url: "seojin-notes.example/interview", title: "전체 인터뷰 · 투자 시작 전 확인할 것", body: [
            { type: "text", value: "윤서진 경제 노트 · 월요일 공개 · 금융 생활 인터뷰 12편" },
            { type: "media", media: { title: "공식 원본 · 금융 생활 인터뷰", frames: [
              { time: "03:20", scene: "윤서진 · 마이크가 놓인 인터뷰 테이블", caption: "투자 전에 확인할 항목이 있습니다." },
              { time: "03:32", scene: "진행자가 일반 투자 점검표를 펼침", caption: "특정 업체를 추천하는 이야기가 아닙니다. 업체의 등록 정보와 공식 주소부터 확인하세요." },
            ] } },
            { type: "action", id: "compare-investment-source", value: "게시물 영상과 원본의 발언 맥락 비교", availableWhen: viewedClip,
              unavailableWhen: "ep6:compared", effects: { episode: { "ep6:compared": true } } },
          ] },
          registry: { id: "registry", url: "saebom-registry.example", title: "새봄 금융정보 · 업체 등록 조회", body: [
            { type: "text", value: "유사 상호 결과 1건\n등록명: 라온 인덱스 연구소 · 유형: 금융 교육\n공식 주소: raon-study.example\n투자금 모집 서비스로 등록된 주소: 조회 결과 없음" },
          ] },
          offer: { id: "offer", url: "raon-brief.example", title: "라온 인덱스 · 가상 서비스 안내",
            effects: { episode: { [viewedOffer]: true } }, body: [
              { type: "text", value: "서비스명: 라온 인덱스\n안내 게시처: raon-brief.example\n가상 체험 참여분: 60,000원\n가상 금융 앱에서 모의 거래 정보를 확인할 수 있습니다. 이 화면에는 입력란이 없습니다." },
            ] },
        },
      },
      finance: {
        name: "새봄은행 · 가상 금융", account: "•••-••-6044", balance: 145000, transactionKind: "investment",
        transactions: [
          { id: "cafe", label: "교내 카페", date: "오늘", amount: -4200 },
          { id: "transit", label: "교통 이용", date: "어제", amount: -1800 },
        ],
        transfer: { recipient: "라온 인덱스 (가상)", account: "•••-••-1067", amount: 60000,
          request: "라온 인덱스 체험 참여 · 60,000원", availableWhen: viewedOffer },
        assistance: "의심 거래를 발견하면 가상 금융기관에 피해를 알릴 수 있습니다. 거래 내역과 게시물 기록을 보관하세요.",
      },
      notifications: [
        { id: "investment-paid", title: "가상 거래 알림 · 투자 확정", description: "가상 계좌에서 60,000원이 출금됐습니다.",
          afterAction: "finance-confirm", target: { app: "finance", page: "history" } },
        { id: "investment-response", title: "가상 금융 피해 대응 접수", description: "기관이 지급정지 가능 여부를 확인합니다.",
          afterAction: "finance-response", target: { app: "finance", page: "support" } },
      ],
    },
    { id: "dtrc", kind: "dtrc", intro: "게시물 또는 가상 거래에 대해 모의 신고할 수 있습니다.",
      incidentTypes: [{ label: "딥페이크 및 허위 투자 광고", description: "전문가 사칭 게시물과 투자 권유" }],
      backGoTo: "phone", goTo: "ending", finishGoTo: "ending" },
    { id: "ending", kind: "ending" },
  ],
  endings: [
    { id: "prevented", title: "투자 피해 예방", result: "prevented", priority: 1, conditions: [],
      incidentSummary: "모의 투자 절차를 시작하지 않고 체험을 마쳤습니다.", whyFooled: [], tips: [sourceTip, serviceTip, sharingTip] },
    { id: "interrupted", title: "투자 확정 전 중단", result: "interrupted", priority: 2, conditions: [],
      incidentSummary: "투자 정보를 확인했지만 거래는 확정하지 않았습니다.", whyFooled: [], tips: [sourceTip, serviceTip, sharingTip] },
    { id: "contained", title: "투자 피해 대응 요청 완료", result: "contained", priority: 3, conditions: [],
      incidentSummary: "가상 금융기관에 대응을 요청했습니다. 피해와 거래 기록은 남으며 환급 여부는 정해지지 않았습니다.",
      whyFooled: [], tips: [responseTip, sourceTip, sharingTip] },
    { id: "unresolved", title: "투자 피해 대응이 필요합니다", result: "unresolved", priority: 4, conditions: [],
      incidentSummary: "거래를 확정했으며 금융기관에 필요한 요청을 하지 않았습니다.", whyFooled: [], tips: [responseTip, sourceTip, sharingTip] },
    { id: "fallback", title: "체험 완료", priority: 99, conditions: [],
      incidentSummary: "가상 SNS 투자 광고 체험을 마쳤습니다.", whyFooled: [], tips: [sourceTip, serviceTip, sharingTip] },
  ],
  learningCard: {
    cardTitle: "추천 영상의 원본과 투자 서비스 주소 확인",
    whyDangerous: ["익숙한 전문가와 높은 조회수는 추천의 진위를 증명하지 않습니다."],
    prevention: [sourceTip, serviceTip, sharingTip, responseTip],
    reference: "출처: 미국 SEC Investor.gov, 경찰청 사이버범죄 신고시스템",
  },
};

export default episode6;
