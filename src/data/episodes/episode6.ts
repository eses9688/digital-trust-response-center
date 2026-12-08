import type { Episode } from "../../types/types";

const viewedOffer = "review-offer-viewed";
const pending = "review-payment-pending";
const paid = "review-payment-completed";
const evidence = "review-evidence-saved";
const disputed = "review-dispute-filed";

const checkingTip = "별점과 후기 수만으로 판단하지 말고 판매처 밖의 경험담, 공개 샘플, 주문에 포함되는 항목을 비교하세요.";
const responseTip = "광고와 주문 내역을 보존하고 판매 플랫폼에 분쟁 해결을 요청하세요. 접수는 환불 확정을 뜻하지 않습니다.";

const episode6: Episode = {
  id: "ep6",
  contentVersion: 2,
  title: "후기 300개가 전부 좋았다",
  introNotice: "자격증 시험이 다가오는데 SNS에서 모의고사가 포함된다는 강의 광고를 발견했습니다.",
  startSceneId: "phone",
  recoveryRequirements: { financialLoss: ["reviews-save-evidence", "reviews-dispute"] },
  recommendedActions: [
    { actionId: "page:community", label: "판매처 밖의 수강 경험 확인", whenAction: "page:offer" },
    { actionId: "page:sample", label: "공개 샘플에서 제공 자료 확인", whenAction: "page:offer" },
    { actionId: "page:terms", label: "구매 조건과 환불 규정 확인", whenAction: "page:offer" },
    { actionId: "reviews-save-evidence", label: "광고와 주문 내역 보존", timing: "after_damage", whenDamage: "financialLoss" },
    { actionId: "reviews-dispute", label: "플랫폼에 모의 분쟁 해결 요청", timing: "after_damage", whenDamage: "financialLoss" },
  ],
  resultObservations: [
    { label: "후기와 제공 조건 확인", empty: "강의 광고 또는 후기와 조건을 확인한 기록이 없습니다.", actions: [
      { id: "feed-open:course", label: "SNS에서 강의 광고를 열었습니다." },
      { id: "page:reviews", label: "판매 페이지의 후기를 열었습니다." },
      { id: "page:community", label: "독립 커뮤니티의 수강 경험을 확인했습니다." },
      { id: "page:sample", label: "공개 샘플과 실제 제공 항목을 확인했습니다." },
      { id: "page:terms", label: "구매 조건과 환불 규정을 확인했습니다." },
    ] },
    { label: "결제 및 주문 대응", empty: "모의 결제나 분쟁 대응 기록이 없습니다.", actions: [
      { id: "reviews-prepare", label: "모의 결제를 준비했습니다." },
      { id: "reviews-cancel", label: "모의 결제를 확정 전에 취소했습니다." },
      { id: "reviews-confirm", label: "모의 결제를 확정했습니다. 광고에서 약속한 자료를 받지 못했습니다." },
      { id: "page:order", label: "주문 상세 화면을 확인했습니다." },
      { id: "reviews-save-evidence", label: "가상 광고와 주문 기록을 보존했습니다." },
      { id: "reviews-dispute", label: "플랫폼이 모의 분쟁 요청을 접수했습니다. 환불 결과는 확정되지 않았습니다." },
    ] },
  ],
  scenes: [
    {
      id: "phone", kind: "phone", time: "20:04", initialApp: "feed", finishGoTo: "ending", reportGoTo: "dtrc",
      feed: [
        { id: "campus", title: "시험 기간 공부 공간", text: "학생회관 2층 열람실이 오늘부터 저녁 10시까지 운영됩니다.",
          author: { name: "새봄대 학생회", handle: "@campus", bio: "학생회 공지" }, published: "3시간 전", views: 326, likes: 54, comments: [] },
        { id: "course", title: "시험 전 마지막 일주일", text: "기초부터 실전까지. 수강 후기 300개, 평점 4.9. 실전 모의고사 3회 포함.",
          author: { name: "라온 자격연구소", handle: "@raon-study", bio: "온라인 자격증 준비 강의" }, published: "2시간 전", views: 18200, likes: 935,
          comments: [{ id: "saved", name: "주말공부", text: "시간표 보고 결정하려고 저장해요." },
            { id: "ask", name: "솔", text: "자료가 강의실 어디에 있는지 아는 분?" }],
          link: { label: "강의 소개 열기", pageId: "offer" } },
        { id: "library", title: "자격증 교재 대출 안내", text: "2층 자료실에 시험 대비 교재가 들어왔습니다.",
          author: { name: "새봄대 도서관", handle: "@library", bio: "열람실·대출 안내" }, published: "어제", views: 610, likes: 67, comments: [] },
      ],
      browser: {
        id: "course-browser", kind: "browser", appName: "브라우저", homeHint: "가상 주소 또는 검색어",
        suggestedQueries: ["라온 강의 실제 수강 경험"],
        results: {
          "라온 강의 실제 수강 경험": { actionId: "search-course-community", items: [
            { title: "자격증 공부방 · 라온 강의 이용 경험", url: "study-board.example/raon", snippet: "판매 페이지 밖의 수강 경험과 제공 자료에 관한 토론", targetPageId: "community" },
          ] },
        },
        pages: {
          offer: { id: "offer", url: "raon-study.example/course", title: "라온 자격연구소 · 단기 합격반",
            effects: { episode: { [viewedOffer]: true } }, body: [
              { type: "panel", title: "강의 소개 · 39,000원", value: "기초 강의 5편과 실전 모의고사 3회 포함. 후기 300개 · 평점 4.9/5." },
              { type: "link", value: "수강 후기 보기", targetPageId: "reviews" },
              { type: "link", value: "공개 샘플 보기", targetPageId: "sample" },
              { type: "link", value: "구매 항목과 환불 조건", targetPageId: "terms" },
              { type: "link", value: "판매처 밖의 수강 경험 검색", targetQuery: "라온 강의 실제 수강 경험" },
              { type: "link", value: "모의 결제 화면 열기", targetPageId: "checkout", unavailableWhen: paid },
              { type: "link", value: "내 주문 상세 보기", targetPageId: "order", availableWhen: paid },
            ] },
          reviews: { id: "reviews", url: "raon-study.example/reviews", title: "수강 후기 · 최근 후기", body: [
            { type: "panel", title: "별 5개 · 초코라떼", value: "3회차 모의고사에서 풀었던 유형이 나왔어요. 해설 PDF 덕에 시험 전날 다시 볼 수 있었어요." },
            { type: "panel", title: "별 4개 · 토요일 공부", value: "기초 강의가 짧아서 출퇴근 때 보기 좋았어요. 저는 제공 자료는 아직 안 열어 봤어요." },
            { type: "panel", title: "별 5개 · 새벽열람실", value: "복습용 해설 PDF에 오답 정리까지 들어 있어서 따로 노트 정리할 필요가 없었어요." },
            { type: "link", value: "강의 소개로 돌아가기", targetPageId: "offer" },
          ] },
          sample: { id: "sample", url: "raon-study.example/sample", title: "공개 샘플", body: [
            { type: "panel", title: "샘플 자료 목록", value: "기초 강의 1편 미리보기 · 강의 목차 PDF\n실전 모의고사 및 해설 샘플은 목록에 없습니다." },
            { type: "link", value: "구매 항목과 환불 조건", targetPageId: "terms" },
            { type: "link", value: "강의 소개로 돌아가기", targetPageId: "offer" },
          ] },
          terms: { id: "terms", url: "raon-study.example/terms", title: "구매 항목과 환불 조건", body: [
            { type: "panel", title: "이 상품의 주문 구성", value: "기초 강의 5편. 추가 자료 항목은 주문서에 표시되지 않습니다." },
            { type: "panel", title: "플랫폼 고객지원", value: "광고와 제공 항목이 다르다면 주문 상세에서 광고와 결제 기록을 첨부해 분쟁 해결을 요청할 수 있습니다." },
            { type: "link", value: "강의 소개로 돌아가기", targetPageId: "offer" },
          ] },
          community: { id: "community", url: "study-board.example/raon", title: "자격증 공부방 · 라온 강의 이용 경험", body: [
            { type: "panel", title: "공부방 글 · 지난주 수강자", value: "기초 강의는 열렸는데, 광고에서 본 실전 문제는 찾지 못했어요. 구매 단계에서 자료명까지 확인해 보세요." },
            { type: "panel", title: "댓글 · 다른 수강자", value: "저도 주문 기록에는 기초 강의만 보여요. 고객지원에 주문 내역을 보내 문의했습니다." },
            { type: "link", value: "강의 소개로 돌아가기", targetPageId: "offer" },
          ] },
          checkout: { id: "checkout", url: "raon-study.example/checkout", title: "모의 결제", body: [
            { type: "panel", title: "주문 금액 · 39,000원", value: "가상 결제입니다. 실제 카드나 금융정보를 입력하지 않습니다.", unavailableWhen: paid },
            { type: "action", id: "reviews-prepare", value: "모의 결제 준비", availableWhen: viewedOffer, unavailableWhen: "review-payment-started",
              effects: { riskEntered: true, episode: { "review-payment-started": true, [pending]: true } } },
            { type: "panel", title: "결제 최종 확인", value: "상품: 라온 단기 합격반 · 주문 항목: 기초 강의 5편", availableWhen: pending },
            { type: "action", id: "reviews-cancel", value: "모의 결제 취소", availableWhen: pending, effects: { episode: { [pending]: false, "review-payment-started": false, "review-payment-cancelled": true } } },
            { type: "action", id: "reviews-confirm", value: "39,000원 모의 결제 확정", availableWhen: pending,
              effects: { damage: ["financialLoss"], episode: { [pending]: false, [paid]: true } } },
            { type: "panel", title: "결제 취소됨", value: "결제 금액이 차감되지 않았습니다.", availableWhen: "review-payment-cancelled", unavailableWhen: "review-payment-started" },
            { type: "link", value: "내 주문 상세 보기", targetPageId: "order", availableWhen: paid },
            { type: "link", value: "강의 소개로 돌아가기", targetPageId: "offer" },
          ] },
          order: { id: "order", url: "raon-study.example/order", title: "내 주문 상세", availableWhen: paid, body: [
            { type: "panel", title: "아직 완료된 주문 없음", value: "결제를 확정하기 전에는 주문 기록이 생성되지 않습니다.", unavailableWhen: paid },
            { type: "panel", title: "가상 주문 · 39,000원 결제 완료", value: "수강함: 기초 강의 5편\n실전 모의고사 3회: 미제공\n판매처 답변: 현재 주문에는 별도 문제 자료가 포함되지 않습니다.", availableWhen: paid },
            { type: "action", id: "reviews-save-evidence", value: "광고와 주문 기록 보존", availableWhen: paid, unavailableWhen: evidence,
              effects: { recovery: ["reviews-save-evidence"], episode: { [evidence]: true } } },
            { type: "panel", title: "보존한 기록", value: "강의 광고의 모의고사 포함 문구와 모의 결제·제공 내역을 사건 자료로 보존했습니다.", availableWhen: evidence },
            { type: "action", id: "reviews-dispute", value: "플랫폼에 모의 분쟁 해결 요청", availableWhen: evidence, unavailableWhen: disputed,
              effects: { recovery: ["reviews-dispute"], episode: { [disputed]: true } } },
            { type: "panel", title: "분쟁 요청 접수", value: "플랫폼이 광고와 주문 내역을 확인 중입니다. 환불 여부는 확정되지 않았습니다.", availableWhen: disputed },
            { type: "link", value: "강의 소개로 돌아가기", targetPageId: "offer" },
          ] },
        },
      },
      notifications: [
        { id: "order-paid", title: "가상 주문 완료", description: "주문 상세에서 결제와 제공 항목을 확인할 수 있습니다.",
          afterAction: "reviews-confirm", target: { app: "browser", pageId: "order" } },
      ],
    },
    { id: "dtrc", kind: "dtrc", intro: "강의의 허위 후기와 광고를 모의 신고할 수 있습니다.",
      incidentTypes: [{ label: "AI 생성 허위 후기와 과장 광고", description: "꾸며낸 수강 경험과 실제 제공 항목이 다른 광고" }],
      backGoTo: "phone", goTo: "ending", finishGoTo: "ending" },
    { id: "ending", kind: "ending" },
  ],
  endings: [
    { id: "prevented", title: "허위 후기 피해 예방", result: "prevented", priority: 1, conditions: [],
      incidentSummary: "모의 결제를 준비하지 않고 체험을 마쳤습니다.", whyFooled: ["판매자는 AI로 실제 수강 경험처럼 보이는 후기를 만들어 광고 신뢰도를 높였습니다."], tips: [checkingTip] },
    { id: "interrupted", title: "결제 확정 전 중단", result: "interrupted", priority: 2, conditions: [],
      incidentSummary: "모의 결제를 준비했지만 최종 확정하지 않아 가상 결제 피해가 발생하지 않았습니다.", whyFooled: [], tips: [checkingTip] },
    { id: "contained", title: "거래 피해 대응 요청 완료", result: "contained", priority: 3, conditions: [],
      incidentSummary: "광고와 주문 기록을 보존하고 플랫폼에 분쟁 해결을 요청했습니다. 피해 이력은 남고 환불 여부는 정해지지 않았습니다.", whyFooled: [], tips: [responseTip, checkingTip] },
    { id: "unresolved", title: "거래 피해 대응이 필요합니다", result: "unresolved", priority: 4, conditions: [],
      incidentSummary: "가상 결제를 확정했지만 약속한 자료를 받지 못했고 필요한 분쟁 대응이 남았습니다.", whyFooled: [], tips: [responseTip, checkingTip] },
    { id: "fallback", title: "체험 완료", priority: 99, conditions: [],
      incidentSummary: "강의 후기와 주문 체험을 마쳤습니다.", whyFooled: [], tips: [checkingTip] },
  ],
  learningCard: {
    cardTitle: "후기보다 실제 제공 조건을 확인",
    whyDangerous: ["생성형 AI로 꾸며낸 경험담이 실제 구매자의 후기처럼 보일 수 있습니다. 후기의 말투만으로 진위를 판정하기는 어렵습니다."],
    prevention: [checkingTip, responseTip],
    reference: "출처: 미국 FTC 허위 후기·추천 안내, 한국소비자원 소비자상담 및 피해구제 안내",
  },
};

export default episode6;
