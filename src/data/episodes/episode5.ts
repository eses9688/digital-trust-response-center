import { callFollowup, callRequestAvailable, callRinging } from "../../engine/phoneActions";
import type { Episode } from "../../types/types";

const identityTip = "목소리가 익숙해도 AI 사용 여부나 상대의 신원을 단정할 수 없습니다. 전화를 끊고 이미 알고 있던 연락처로 요청을 확인하세요.";
const moneyTip = "돈을 보냈다면 즉시 공식 금융기관에 연락해 피해 사실을 알리고 지급정지를 요청하세요. 경찰에도 신고하고 송금 내역을 보관하세요.";

const episode5: Episode = {
  id: "ep5",
  title: "급하게 걸려온 전화",
  introNotice: "수업이 끝난 저녁, 가상 스마트폰에 저장되지 않은 번호로 전화가 옵니다.",
  startSceneId: "phone",
  initialState: { [callRinging]: true },
  recoveryRequirements: { financialLoss: ["finance-response"] },
  recommendedActions: [
    { actionId: "contact-verify:yeon", label: "송금 전에 저장된 번호로 직접 확인", timing: "before_damage" },
    { actionId: "finance-response", label: "공식 금융기관에 피해를 알리고 지급정지 요청",
      timing: "after_damage", whenDamage: "financialLoss" },
  ],
  resultObservations: [
    { label: "통화와 신원 확인", empty: "전화를 받거나 신원 확인을 시도한 기록이 없습니다.", actions: [
      { id: "call-accept", label: "수신 전화를 받았습니다." },
      { id: "call-decline", label: "수신 전화를 거절했습니다." },
      { id: "call-transcript", label: "통화 자막에서 상대의 부탁을 확인했습니다." },
      { id: "call-end", label: "수신 번호와의 통화를 종료했습니다." },
      { id: "call-callback", label: "같은 수신 번호로 다시 걸었습니다. 독립적인 확인은 아닙니다." },
      { id: "contact:yeon", label: "저장된 연락처를 열었습니다. 연락처 열람만으로는 신원이 확인되지 않습니다." },
      { id: "contact-verify:yeon", label: "기존에 저장한 번호로 전화를 걸어 본인이 송금을 요청하지 않았음을 확인했습니다." },
    ] },
    { label: "송금 및 금융 피해 대응", empty: "송금을 준비하거나 확정한 기록이 없습니다.", actions: [
      { id: "finance-prepare", label: "가상 송금 정보와 금액을 확인했습니다." },
      { id: "finance-cancel", label: "준비한 송금을 취소했습니다." },
      { id: "finance-confirm", label: "모의 송금을 확정해 금전 피해가 발생했습니다." },
      { id: "finance-history", label: "가상 계좌 거래 내역을 확인했습니다." },
      { id: "finance-support", label: "가상 금융기관의 고객센터를 확인했습니다." },
      { id: "finance-response", label: "공식 금융기관에 모의 지급정지를 요청했습니다. 지급정지 및 환급 결과는 확정되지 않았습니다." },
    ] },
  ],
  scenes: [
    {
      id: "phone", kind: "phone", time: "19:16", initialApp: "calls",
      finishGoTo: "ending", reportGoTo: "dtrc",
      calls: {
        caller: "저장되지 않은 번호", number: "010-••••-7824",
        transcript: { lines: [
          "상황: 수화기 너머 목소리가 익숙하게 들립니다.",
          "전화 상대: 나 서연이야. 지금 휴대폰을 못 써서 다른 번호로 전화했어.",
          "전화 상대: 결제할 일이 생겼는데 지금 바로 8만 원만 대신 보내줄 수 있어? 내가 나중에 설명할게.",
          "전화 상대: 받는 사람 이름은 내 이름과 달라. 잠깐만 도와줘.",
        ] },
      },
      contacts: [
        { id: "yeon", name: "서연 (기존 연락처)", number: "010-••••-3140", detail: "가족 · 이전부터 저장한 번호",
          verification: {
            prompt: "저장된 번호로 모의 전화 걸기",
            response: "서연은 송금을 요청한 적이 없다고 답했습니다.",
            call: { lines: [
              "서연: 어, 나 집이야. 무슨 일이야?",
              "플레이어: 다른 번호에서 네가 급히 돈이 필요하다고 전화가 왔어.",
              "서연: 그 전화는 내가 한 게 아니야. 내 휴대폰도 지금 잘 쓰고 있어. 돈을 보내 달라고 한 적 없어.",
            ] },
          } },
        { id: "jisu", name: "지수", number: "010-••••-2618", detail: "과제 조원" },
      ],
      messages: [
        { id: "yeon-known", sender: "서연 (저장됨)", number: "010-••••-3140", time: "오늘 17:10",
          text: "저녁 먹고 집에 있을 거야. 지난번 책은 현관 쪽에 둘게!" },
        { id: "library", sender: "새봄대 도서관", number: "02-••••-2190", time: "오늘 16:20",
          text: "예약 도서가 준비됐습니다. 이번 주 안에 대출 데스크에서 찾아가세요." },
      ],
      finance: {
        name: "새봄은행 · 가상 금융",
        account: "•••-••-2031",
        balance: 182500,
        transactions: [
          { id: "coffee", label: "교내 카페", date: "오늘", amount: -4500 },
          { id: "book", label: "캠퍼스 서점", date: "어제", amount: -16000 },
          { id: "deposit", label: "가상 계좌 입금", date: "지난주", amount: 120000 },
        ],
        transfer: { recipient: "가상 수취인 한도현", account: "•••-••-0907", amount: 80000,
          request: "최근 전화에서 부탁한 송금 · 80,000원", availableWhen: callRequestAvailable },
        assistance: "공식 고객센터에서 의심 거래를 확인할 수 있습니다. 추가 송금은 멈추고 거래와 통화 기록을 보관하세요.",
      },
      notifications: [
        { id: "call-followup", title: "받은 번호에서 남긴 후속 알림",
          description: "전화로 부탁한 일을 확인해 달라는 알림입니다.",
          minElapsed: 2, availableWhen: callFollowup, target: { app: "calls" } },
        { id: "transfer-result", title: "가상 거래 알림 · 송금 완료",
          description: "가상 계좌에서 80,000원이 이체됐습니다. 거래 내역에서 확인하세요.",
          afterAction: "finance-confirm", target: { app: "finance", page: "history" } },
        { id: "finance-followup", title: "가상 금융 피해 대응 요청 접수",
          description: "지급정지 가능 여부를 확인 중입니다. 환급 결과는 아직 정해지지 않았습니다.",
          afterAction: "finance-response", target: { app: "finance", page: "support" } },
      ],
    },
    { id: "dtrc", kind: "dtrc", intro: "전화 사칭과 송금 피해를 체험 안에서 모의 신고할 수 있습니다.",
      incidentTypes: [{ label: "AI 음성 사칭 및 송금 사기", description: "익숙한 목소리를 이용한 긴급 송금 요청" }],
      backGoTo: "phone", goTo: "ending", finishGoTo: "ending" },
    { id: "ending", kind: "ending" },
  ],
  endings: [
    { id: "prevented", title: "송금 피해 예방", result: "prevented", priority: 1, conditions: [],
      incidentSummary: "위험한 송금 준비를 시작하기 전에 체험을 마쳤습니다.",
      whyFooled: ["친숙한 목소리와 급하다는 말은 상황을 충분히 확인할 시간을 줄일 수 있습니다."], tips: [identityTip] },
    { id: "interrupted", title: "송금 확정 전 중단", result: "interrupted", priority: 2, conditions: [],
      incidentSummary: "송금 정보는 확인했지만 최종 확정은 하지 않아 금전 피해가 발생하지 않았습니다.",
      whyFooled: [], tips: [identityTip] },
    { id: "contained", title: "송금 피해 대응 요청 완료", result: "contained", priority: 3, conditions: [],
      incidentSummary: "가상 금융기관에 피해를 알리고 지급정지를 요청했습니다. 거래와 피해 기록은 유지되며 환급 결과는 확정되지 않았습니다.",
      whyFooled: [], tips: [moneyTip, identityTip] },
    { id: "unresolved", title: "송금 피해 대응이 필요합니다", result: "unresolved", priority: 4, conditions: [],
      incidentSummary: "가상 송금이 완료됐지만 금융기관에 필요한 모의 요청을 하지 않았습니다.",
      whyFooled: [], tips: [moneyTip, identityTip] },
    { id: "fallback", title: "체험 완료", priority: 99, conditions: [],
      incidentSummary: "가상 전화 체험을 마쳤습니다.", whyFooled: [], tips: [identityTip] },
  ],
  learningCard: {
    cardTitle: "익숙한 목소리도 저장된 번호로 확인",
    whyDangerous: ["AI 음성 사칭에서는 익숙한 목소리와 긴급한 부탁으로 송금을 서두르게 만들 수 있습니다."],
    prevention: [identityTip, moneyTip],
    reference: "출처: 미국 FTC 가족 긴급상황 사칭 안내, 경찰청 사이버범죄 신고시스템 피해구제 안내",
  },
};

export default episode5;
