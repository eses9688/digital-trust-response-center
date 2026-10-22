import type { Day } from "../types/types";

export const day3: Day = {
  id: 3,
  title: "개인정보 보호",
  goal: "무엇을 제공하면 안 되는지 판단",
  cases: [
    {
      id: "d3-c1",
      title: "자녀 사칭 송금 요청 신고",
      difficulty: "easy",
      category: "가족 사칭 메신저",
      starWeights: ["threatDetection", "response"],
      starRules: { keyEvidenceNeeded: 2 },
      briefing:
        "자녀가 메신저로 급하게 돈을 보내달라고 한다며 한 시민이 신고했습니다. 진짜 자녀가 맞는지 판단해 주세요.",
      victim: {
        format: "kakao",
        segments: [
          { kind: "text", text: "[알 수 없음] 엄마~ 나 동훈이. 폰 액정 깨져서 수리 맡기고 임시폰으로 연락해\n" },
          { kind: "text", text: "[알 수 없음] 지금 급하게 결제할 게 있는데 내 카드가 안 돼서 그래\n" },
          { kind: "text", text: "[알 수 없음] 80만원만 먼저 보내줄 수 있어? 이따 바로 줄게\n" },
          { kind: "text", text: "[알 수 없음] 내 계좌는 지금 막혀서, 친구 계좌로 보내줘. 신한 110-***-****** " },
          { kind: "clue", text: "박철수", evidenceId: "ev-account" },
          { kind: "text", text: "\n\n수신 번호: " },
          { kind: "clue", text: "010-5547-2231 (저장 안 된 번호)", evidenceId: "ev-number" },
        ],
      },
      evidences: [
        {
          id: "ev-number",
          title: "발신 번호",
          type: "text",
          content: "저장된 자녀 번호가 아닌 모르는 번호. '폰이 고장나 임시폰'이라는 설명은 번호 변경을 정당화하는 전형적 수법.",
          isKey: true,
        },
        {
          id: "ev-account",
          title: "송금 계좌 명의",
          type: "text",
          content: "계좌 명의가 본인이 아닌 제3자(박철수). '친구 계좌로 보내달라'는 요구는 대포통장을 이용하는 사기의 전형적 신호.",
          isKey: true,
        },
      ],
      choices: [
        { id: "ch-report", text: "송금 전에 자녀에게 직접 전화로 본인 확인하도록 안내하고 사칭 신고", isCorrect: true, isBest: true, hint: "" },
        { id: "ch-block", text: "수상하니 일단 차단", isCorrect: true, isBest: false, hint: "차단도 필요하지만, 진짜 자녀가 위급할 수도 있으니 '직접 전화로 본인 확인'을 먼저 안내하는 게 핵심이에요." },
        { id: "ch-normal", text: "자녀이니 송금하도록 안내", isCorrect: false, isBest: false, hint: "번호가 평소와 다르고 계좌 명의도 본인이 아니에요. 송금 전 본인 확인이 필요해요." },
      ],
      learning: {
        cardTitle: "자녀 사칭 메신저 피싱",
        summary: "모르는 번호의 급박한 송금 요청은 의심",
        realCase: "메신저로 자녀를 사칭해 '폰 고장'을 핑계로 부모에게 송금을 요구하는 수법입니다. 임시폰·낯선 번호로 접근하며, 검증할 틈을 주지 않으려 급박함을 강조합니다.",
        prevention: "1) 송금 전 반드시 알고 있던 번호로 직접 전화해 본인 확인  2) 계좌 명의가 자녀 본인과 일치하는지 확인  3) '급하다'는 압박일수록 한 박자 멈추고 검증",
        reference: "경찰청 메신저 피싱 예방 안내",
      },
    },

    // ===== Case 2: 원격제어 보이스피싱 =====
    {
      id: "d3-c2",
      title: "은행 직원 사칭 원격제어 앱 설치 전화",
      difficulty: "hard",
      category: "원격제어 보이스피싱",
      starWeights: ["threatDetection", "privacy", "response"],
      starRules: { keyEvidenceNeeded: 2 },
      briefing:
        "은행 보안팀이라며 전화해 '해킹 방지'를 위해 원격제어 앱을 설치하라고 했다는 시민의 신고입니다. 따라야 할지 판단해 주세요.",
      victim: {
        format: "call",
        segments: [
          { kind: "text", text: "[발신자] 안녕하세요, OO은행 보안관리팀입니다. 고객님 계정에서 해킹 시도가 감지되어 긴급 보호조치가 필요합니다. 제가 안내하는 " },
          { kind: "clue", text: "원격제어 앱을 설치", evidenceId: "ev-remote-app" },
          { kind: "text", text: "해 주세요.\n[설치 후] 화면에 보이는 " },
          { kind: "clue", text: "보안카드 번호와 계좌 비밀번호를 그대로 입력", evidenceId: "ev-credentials" },
          { kind: "text", text: "해 주시면 보호조치가 완료됩니다." },
        ],
      },
      evidences: [
        { id: "ev-remote-app", title: "원격제어 앱 설치 요구", type: "text", content: "금융기관은 보안 점검을 이유로 원격제어 앱 설치를 요구하지 않음. 원격제어 앱이 설치되면 상대방이 화면을 보고 직접 조작할 수 있어 매우 위험.", isKey: true },
        { id: "ev-credentials", title: "보안카드 번호·비밀번호 입력 요구", type: "text", content: "어떤 금융기관 직원도 전화로 보안카드 번호나 계좌 비밀번호 전체를 말하거나 입력하게 요구하지 않음.", isKey: true },
      ],
      choices: [
        { id: "ch-report", text: "원격제어 앱 설치와 정보 입력을 거부하고 전화를 끊은 뒤 은행 공식 번호로 확인, 보이스피싱 신고", isCorrect: true, isBest: true, hint: "" },
        { id: "ch-uninstall", text: "이미 설치했다면 앱만 지우라고 안내", isCorrect: true, isBest: false, hint: "삭제도 중요하지만, 이미 입력한 정보가 있다면 은행에 바로 신고하고 계좌를 보호하는 조치까지 안내해야 해요." },
        { id: "ch-comply", text: "보안 조치이니 안내대로 설치하고 정보를 입력하도록 안내", isCorrect: false, isBest: false, hint: "원격제어 앱 설치와 보안카드 번호 요구는 보이스피싱의 핵심 수법이에요." },
      ],
      learning: {
        cardTitle: "원격제어 보이스피싱",
        summary: "원격제어 앱 설치 요구는 사기",
        realCase: "은행·카드사 직원을 사칭해 '보안 점검'을 빙자, 원격제어 앱을 설치시켜 화면을 직접 조작하거나 보안카드 번호·비밀번호를 탈취하는 수법입니다. 설치 즉시 계좌 비밀번호, 공인인증서까지 탈취될 수 있습니다.",
        prevention: "1) 금융기관은 원격제어 앱 설치를 요구하지 않음  2) 보안카드 번호·비밀번호는 절대 말하거나 입력하지 않기  3) 이미 설치했다면 즉시 전원을 끄고 은행·경찰에 신고",
        reference: "금융감독원 원격제어 앱 보이스피싱 주의보",
      },
    },

    // ===== Case 3: 개인정보 수집형 피싱 =====
    {
      id: "d3-c3",
      title: "경품 당첨 안내 설문조사",
      difficulty: "easy",
      category: "개인정보 수집형 피싱",
      starWeights: ["privacy", "threatDetection"],
      starRules: { keyEvidenceNeeded: 2 },
      briefing:
        "SNS에서 '명품 가방 당첨' 이벤트에 참여해 개인정보를 입력해야 한다는 시민이 괜찮은지 물어 신고했습니다.",
      victim: {
        format: "sns",
        segments: [
          { kind: "text", text: "🎉 축하합니다! 랜덤 추첨 이벤트에서 " },
          { kind: "clue", text: "명품 가방 1등 당첨", evidenceId: "ev-prize" },
          { kind: "text", text: "되셨습니다! 수령을 위해 아래 정보를 입력해 주세요.\n이름, " },
          { kind: "clue", text: "주민등록번호 앞 7자리, 집 주소, 계좌번호(배송비 환급용)", evidenceId: "ev-info" },
          { kind: "text", text: "\n입력 후 " },
          { kind: "clue", text: "48시간 내 미입력 시 당첨 취소", evidenceId: "ev-urgency" },
        ],
      },
      evidences: [
        { id: "ev-prize", title: "참여하지 않은 이벤트 당첨", type: "text", content: "응모한 적 없는 이벤트에 당첨됐다는 연락은 전형적인 피싱 미끼.", isKey: false },
        { id: "ev-info", title: "과도한 개인정보 요구", type: "text", content: "경품 수령에 주민등록번호나 계좌번호가 필요하지 않음. 주민번호 전체·계좌 비밀번호급 정보를 요구하는 것은 전형적인 개인정보 탈취 수법.", isKey: true },
        { id: "ev-urgency", title: "48시간 제한", type: "text", content: "짧은 시간 제한으로 검증 없이 서둘러 입력하게 만드는 압박 수법.", isKey: true },
      ],
      choices: [
        { id: "ch-report", text: "정보 입력을 거부하고 이벤트 자체를 사기로 신고, 사용자에게 입력 금지 안내", isCorrect: true, isBest: true, hint: "" },
        { id: "ch-partial", text: "이름과 주소만 입력하도록 안내", isCorrect: false, isBest: false, hint: "경품 수령에 필요한 정보라도 공식 쇼핑몰·브랜드 채널이 아니라면 어떤 정보도 입력하지 않는 게 안전해요." },
        { id: "ch-normal", text: "당첨됐으니 정보를 모두 입력하도록 안내", isCorrect: false, isBest: false, hint: "주민번호·계좌번호까지 요구하는 경품 이벤트는 개인정보 탈취형 피싱이에요." },
      ],
      learning: {
        cardTitle: "개인정보 수집형 피싱",
        summary: "경품에 주민번호·계좌번호는 필요 없다",
        realCase: "SNS·문자로 가짜 경품 당첨을 알리고, 수령을 빙자해 주민등록번호·계좌번호 등 과도한 개인정보를 입력하게 하는 피싱입니다. 수집된 정보는 명의 도용이나 추가 사기에 악용됩니다.",
        prevention: "1) 응모한 적 없는 이벤트 당첨 연락은 의심  2) 경품 수령에 주민번호 전체·계좌 비밀번호는 불필요  3) 공식 브랜드·쇼핑몰 채널이 아니면 정보 입력 금지",
        reference: "개인정보보호위원회 경품 사칭 피싱 주의 안내",
      },
    },

    // ===== Case 4: 중고거래 피싱 =====
    {
      id: "d3-c4",
      title: "중고거래 안전결제 사칭 링크",
      difficulty: "medium",
      category: "중고거래 피싱",
      starWeights: ["threatDetection", "privacy"],
      starRules: { keyEvidenceNeeded: 2 },
      briefing:
        "중고거래 앱에서 물건을 사기로 한 시민이 판매자가 보낸 '안전결제' 링크로 결제해야 할지 신고했습니다.",
      victim: {
        format: "kakao",
        segments: [
          { kind: "text", text: "[판매자] 네고 없이 바로 거래할게요~ 저희는 앱 안전결제 대신 " },
          { kind: "clue", text: "개인 링크로 결제", evidenceId: "ev-fake-link" },
          { kind: "text", text: "해주셔야 안전해요. 아래 링크에서 결제해주세요.\n" },
          { kind: "clue", text: "http://safe-trade-pay.net/order", evidenceId: "ev-url" },
          { kind: "text", text: "\n결제 후 " },
          { kind: "clue", text: "카드 비밀번호 앞 2자리까지 추가 인증 필요", evidenceId: "ev-extra-auth" },
        ],
      },
      evidences: [
        { id: "ev-fake-link", title: "플랫폼 밖 결제 유도", type: "text", content: "실제 중고거래 플랫폼의 안전결제는 앱 안에서 진행됨. '개인 링크로 결제'를 요구하는 것은 플랫폼 보호를 피하려는 사기 수법.", isKey: true },
        { id: "ev-url", title: "가짜 안전결제 도메인", type: "url", content: "공식 서비스가 아닌 유사 도메인. 실제 안전결제는 앱 내 공식 결제창에서만 진행됨.", isKey: true, meta: { suspiciousPart: "safe-trade-pay.net" } },
        { id: "ev-extra-auth", title: "카드 비밀번호 요구", type: "text", content: "정상적인 결제 과정에서는 카드 비밀번호를 판매자나 외부 링크에 입력할 일이 없음.", isKey: true },
      ],
      choices: [
        { id: "ch-report", text: "앱 밖 결제 링크 이용을 거부하고 플랫폼 공식 안전결제만 이용하도록 안내, 사기 의심 신고", isCorrect: true, isBest: true, hint: "" },
        { id: "ch-ask", text: "판매자에게 직거래로 바꿔달라고 요청하도록 안내", isCorrect: true, isBest: false, hint: "직거래 요청도 방법이지만, 링크 자체가 사기이므로 플랫폼에 신고하는 게 더 안전해요." },
        { id: "ch-pay", text: "안전결제라고 하니 링크로 결제하도록 안내", isCorrect: false, isBest: false, hint: "플랫폼 밖 개인 링크 결제와 카드 비밀번호 요구는 명백한 사기 신호예요." },
      ],
      learning: {
        cardTitle: "중고거래 피싱",
        summary: "안전결제는 반드시 플랫폼 안에서",
        realCase: "중고거래 플랫폼의 '안전결제'를 사칭해 외부 가짜 결제 링크로 유도, 카드 정보와 비밀번호까지 탈취하는 피싱입니다. 실제 안전결제는 거래 플랫폼 앱 안에서만 이뤄집니다.",
        prevention: "1) 플랫폼 밖 개인 링크로의 결제 요구는 거절  2) 도메인이 공식 서비스와 다르면 사기로 간주  3) 어떤 결제 과정에서도 카드 비밀번호 전체·추가 인증번호를 입력하지 않기",
        reference: "경찰청·전자상거래센터 중고거래 안전결제 사칭 주의보",
      },
    },

    // ===== Case 5: 신분증 요구 사칭 =====
    {
      id: "d3-c5",
      title: "개인정보 유출 확인 전화",
      difficulty: "medium",
      category: "신분증 요구 사칭",
      starWeights: ["privacy", "verification"],
      starRules: { keyEvidenceNeeded: 2 },
      briefing:
        "'개인정보가 유출된 것 같다'며 신분증 사진을 보내달라는 전화를 받은 시민이 신고했습니다. 요청에 따라야 할지 판단해 주세요.",
      victim: {
        format: "call",
        segments: [
          { kind: "text", text: "[발신자] 안녕하세요, 개인정보보호위원회입니다. 고객님 개인정보가 다크웹에서 유출된 것이 확인되어 본인 확인이 필요합니다. " },
          { kind: "clue", text: "신분증 앞뒤 사진을 문자로 전송", evidenceId: "ev-id-photo" },
          { kind: "text", text: "해주시면 유출 여부와 피해 보상 절차를 안내드리겠습니다. (" },
          { kind: "clue", text: "소속 확인은 어렵지만 상담사 사번은 있다고 주장", evidenceId: "ev-fake-id" },
          { kind: "text", text: ")" },
        ],
      },
      evidences: [
        { id: "ev-id-photo", title: "신분증 사진 요구", type: "text", content: "어떤 공공기관도 전화로 신분증 사진을 요구하지 않음. 신분증 사진은 명의 도용·대출 사기 등에 바로 악용될 수 있는 매우 민감한 정보.", isKey: true },
        { id: "ev-fake-id", title: "확인 불가능한 신분 제시", type: "text", content: "'사번'이나 '직원증'을 말로만 제시하는 것은 신뢰 근거가 되지 않음. 실제 기관인지는 공식 대표번호로 역으로 확인해야 함.", isKey: true },
      ],
      choices: [
        { id: "ch-report", text: "신분증 사진 전송을 거부하고 전화를 끊은 뒤 공식 번호로 확인, 사칭 신고", isCorrect: true, isBest: true, hint: "" },
        { id: "ch-partial", text: "이름만 알려주고 사진은 보내지 않도록 안내", isCorrect: true, isBest: false, hint: "사진을 보내지 않은 건 잘했어요. 다만 전화 자체가 사칭일 가능성이 높으니 공식 번호로 확인하고 신고까지 안내하면 더 좋아요." },
        { id: "ch-comply", text: "유출 확인을 위해 신분증 사진을 보내도록 안내", isCorrect: false, isBest: false, hint: "신분증 사진은 어떤 명목으로도 전화로 요청받아 전송하면 안 돼요." },
      ],
      learning: {
        cardTitle: "신분증 요구 사칭",
        summary: "전화로 신분증 사진을 요구하면 사기",
        realCase: "공공기관·금융기관을 사칭해 '개인정보 유출 확인'을 빙자, 신분증 사진을 전송하게 해 명의 도용·대출 사기에 악용하는 수법입니다. 실제 기관은 전화로 신분증 사진을 요구하지 않습니다.",
        prevention: "1) 전화로 신분증 사진을 요구하면 무조건 거절  2) 전화를 끊고 해당 기관 공식 대표번호로 직접 확인  3) 이미 전송했다면 즉시 명의도용방지서비스로 피해 확산 차단",
        reference: "개인정보보호위원회·KISA 신분증 사칭 피싱 주의보",
      },
    },
  ],
};
