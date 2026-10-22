import type { Day } from "../types/types";

export const day2: Day = {
  id: 2,
  title: "출처 검증",
  goal: "공식처럼 보여도 확인하는 습관",
  cases: [
    {
      id: "d2-c1",
      title: "피싱 메일 의심 신고",
      difficulty: "easy",
      category: "피싱 메일",
      starWeights: ["verification", "threatDetection"],
      starRules: { keyEvidenceNeeded: 2 },
      briefing:
        "은행에서 온 듯한 '계정 정지 안내' 메일을 받은 시민이 신고했습니다. 첨부된 링크를 눌러야 할지 판단해 주세요.",
      victim: {
        format: "email",
        segments: [
          { kind: "text", text: "보낸사람: 국민은행 <" },
          { kind: "clue", text: "security@kb-star.net", evidenceId: "ev-sender" },
          { kind: "text", text: ">\n제목: [긴급] 계정이 일시 정지되었습니다\n\n고객님의 계정에서 비정상 로그인이 감지되어 정지되었습니다. 24시간 내 아래 링크에서 본인 인증을 완료하지 않으면 계정이 영구 삭제됩니다.\n▶ 본인 인증하기: " },
          { kind: "clue", text: "http://kb-star.net/verify", evidenceId: "ev-url" },
        ],
      },
      evidences: [
        {
          id: "ev-sender",
          title: "발신자 이메일 주소",
          type: "text",
          content: "security@kb-star.net — 국민은행 공식 도메인은 kbstar.com입니다. 'kb-star.net'은 사칭 도메인.",
          isKey: true,
        },
        {
          id: "ev-url",
          title: "링크 도메인",
          type: "url",
          content: "http://kb-star.net/verify — 공식 도메인과 미묘하게 다른 사칭 주소.",
          isKey: true,
          meta: { realDomain: "kbstar.com", suspiciousPart: "kb-star.net" },
        },
      ],
      choices: [
        { id: "ch-report", text: "피싱 메일로 신고하고 사용자에게 링크 클릭 금지 안내", isCorrect: true, isBest: true, hint: "" },
        { id: "ch-block", text: "스팸 처리만 함", isCorrect: true, isBest: false, hint: "스팸 차단도 맞지만, 같은 수법에 당하지 않도록 사용자 안내가 필요해요." },
        { id: "ch-normal", text: "은행 공식 메일로 판단", isCorrect: false, isBest: false, hint: "발신 도메인을 다시 확인해 보세요. 공식 도메인과 미묘하게 달라요." },
      ],
      learning: {
        cardTitle: "금융기관 피싱 메일",
        summary: "발신 도메인은 공식 사이트와 글자 단위로 비교",
        realCase: "금융기관 사칭 피싱 메일은 공식과 거의 똑같은 디자인에, 도메인만 미묘하게 다릅니다(kbstar.com vs kb-star.net). 시간 압박 문구로 판단을 흐립니다.",
        prevention: "1) 발신 도메인을 공식 사이트와 글자 단위로 비교  2) 메일 속 링크 대신 공식 앱·홈페이지로 직접 접속  3) '긴급', '정지', '삭제' 같은 압박 문구를 경계",
        reference: "금융보안원 피싱 메일 대응 안내",
      },
    },

    // ===== Case 2: 검찰·경찰 사칭 보이스피싱 =====
    {
      id: "d2-c2",
      title: "검찰청 수사관 사칭 전화",
      difficulty: "medium",
      category: "수사기관 사칭 보이스피싱",
      starWeights: ["threatDetection", "verification"],
      starRules: { keyEvidenceNeeded: 2 },
      briefing:
        "시민이 '검찰청 수사관'이라는 사람에게서 전화를 받고, 본인 계좌가 범죄에 연루돼 조사가 필요하다는 말을 들었다며 신고했습니다. 어떻게 안내해야 할지 판단해 주세요.",
      victim: {
        format: "call",
        segments: [
          { kind: "text", text: "[발신자] 안녕하십니까, 서울중앙지검 금융범죄수사부 김민석 수사관입니다. " },
          { kind: "clue", text: "고객님 명의 계좌가 보이스피싱 사건에 연루되어 확인이 필요합니다", evidenceId: "ev-agency" },
          { kind: "text", text: ".\n[발신자] 지금 바로 조사 협조를 위해 " },
          { kind: "clue", text: "'안전계좌'로 자산을 전부 이전해 주셔야 합니다", evidenceId: "ev-safe-account" },
          { kind: "text", text: ".\n[발신자] " },
          { kind: "clue", text: "이 사실을 가족에게도 알리면 수사 기밀 누설로 처벌받을 수 있습니다", evidenceId: "ev-secrecy" },
          { kind: "text", text: "." },
        ],
      },
      evidences: [
        { id: "ev-agency", title: "소속 확인 불가", type: "text", content: "검찰·경찰은 전화로 소속을 밝혀도 즉시 확인할 방법이 없음. 실제 수사기관은 전화로 사건을 통지하지 않고 출석 요구서(우편)로 진행함.", isKey: true },
        { id: "ev-safe-account", title: "'안전계좌' 요구", type: "text", content: "'안전계좌'라는 개념은 실제 수사·금융 절차에 존재하지 않음. 자산을 특정 계좌로 옮기라는 요구는 사실상 100% 사기.", isKey: true },
        { id: "ev-secrecy", title: "비밀 유지 압박", type: "text", content: "'가족에게 알리면 처벌'이라는 말로 주변에 상담하지 못하게 고립시키는 전형적 수법.", isKey: false },
      ],
      choices: [
        { id: "ch-report", text: "전화를 끊고 112 또는 검찰청 공식 대표번호로 직접 확인하도록 안내하며 보이스피싱 신고", isCorrect: true, isBest: true, hint: "" },
        { id: "ch-record", text: "일단 전화를 끊도록만 안내", isCorrect: true, isBest: false, hint: "끊는 건 맞지만, 다시 걸려올 수 있으니 112 신고와 공식 번호 확인까지 안내하면 더 안전해요." },
        { id: "ch-comply", text: "조사에 협조하도록 안전계좌로 이전을 안내", isCorrect: false, isBest: false, hint: "'안전계좌'는 실존하지 않는 개념이에요. 수사기관은 전화로 계좌 이전을 요구하지 않아요." },
      ],
      learning: {
        cardTitle: "검찰·경찰 사칭 보이스피싱",
        summary: "수사기관은 전화로 돈을 요구하지 않는다",
        realCase: "검찰·경찰·금융감독원 등을 사칭해 '범죄 연루'를 빙자, 자산을 안전계좌로 옮기게 하는 보이스피싱입니다. 실제 수사기관은 전화로 계좌 이전이나 금전을 요구하지 않으며, 출석은 공문으로 통지합니다.",
        prevention: "1) 수사기관은 전화로 돈을 요구하지 않는다는 점을 기억  2) 전화를 끊고 112 또는 해당 기관 공식 대표번호로 직접 확인  3) '비밀 유지', '안전계좌' 같은 단어가 나오면 사기로 간주",
        reference: "경찰청·금융감독원 보이스피싱 지킴이 안내",
      },
    },

    // ===== Case 3: 공공기관 환급금 사칭 =====
    {
      id: "d2-c3",
      title: "건강보험 환급금 안내 문자",
      difficulty: "easy",
      category: "공공기관 환급금 사칭",
      starWeights: ["verification", "threatDetection"],
      starRules: { keyEvidenceNeeded: 2 },
      briefing:
        "'건강보험 환급금이 발생했다'는 문자를 받은 시민이 신고했습니다. 안내된 앱을 설치해야 할지 판단해 주세요.",
      victim: {
        format: "sms",
        segments: [
          { kind: "text", text: "[국민건강보험공단] 고객님께 " },
          { kind: "clue", text: "환급금 213,400원", evidenceId: "ev-amount" },
          { kind: "text", text: "이 발생했습니다. 아래 앱 설치 후 본인인증하여 환급 신청하세요.\n설치: " },
          { kind: "clue", text: "http://nhis-refund.kr/app.apk", evidenceId: "ev-apk" },
          { kind: "text", text: "\n문의: " },
          { kind: "clue", text: "070-4521-9988", evidenceId: "ev-number" },
        ],
      },
      evidences: [
        { id: "ev-amount", title: "출처 불명 환급금", type: "text", content: "공단은 환급금을 문자 속 앱 설치로 신청하게 하지 않음. 실제 환급은 공식 홈페이지·공식 앱·지사 방문으로만 처리.", isKey: false },
        { id: "ev-apk", title: "APK 설치 유도", type: "url", content: "도메인이 공식(nhis.or.kr)이 아닌 'nhis-refund.kr'이며 .apk 설치 파일. 공공기관은 이런 방식으로 앱을 배포하지 않음.", isKey: true, meta: { realDomain: "nhis.or.kr", suspiciousPart: "nhis-refund.kr/app.apk" } },
        { id: "ev-number", title: "070 안내번호", type: "text", content: "발신 070 번호는 인터넷 전화로 추적이 어려움. 공식 문의는 1577-1000(공단 고객센터).", isKey: true },
      ],
      choices: [
        { id: "ch-report", text: "앱 설치를 거부하고 공식 홈페이지에서 직접 확인하도록 안내 후 신고", isCorrect: true, isBest: true, hint: "" },
        { id: "ch-block", text: "차단만 함", isCorrect: true, isBest: false, hint: "차단도 맞지만 공식 확인 경로(nhis.or.kr, 1577-1000)를 안내하면 더 좋아요." },
        { id: "ch-install", text: "환급금 안내이니 앱을 설치해 신청하도록 안내", isCorrect: false, isBest: false, hint: ".apk 설치 파일과 가짜 도메인이 위험 신호예요. 공식 홈페이지로 확인해야 해요." },
      ],
      learning: {
        cardTitle: "공공기관 환급금 사칭",
        summary: "환급금은 공식 홈페이지·앱으로만 확인",
        realCase: "건강보험공단, 국민연금공단 등 공공기관을 사칭해 환급금을 미끼로 악성 앱(APK) 설치를 유도하는 스미싱입니다. 실제 공공기관은 환급을 위해 문자 속 링크나 비공식 앱 설치를 요구하지 않습니다.",
        prevention: "1) 환급금 문자 속 링크·APK는 절대 설치하지 않기  2) 공식 홈페이지나 정부24에서 직접 조회  3) 문의는 안내 문자 속 번호가 아닌 공식 대표번호로",
        reference: "국민건강보험공단·KISA 환급금 사칭 스미싱 주의보",
      },
    },

    // ===== Case 4: 통신사 사칭 ARS =====
    {
      id: "d2-c4",
      title: "통신사 미납요금 안내 전화",
      difficulty: "medium",
      category: "통신사 사칭 ARS",
      starWeights: ["threatDetection", "privacy"],
      starRules: { keyEvidenceNeeded: 2 },
      briefing:
        "'통신요금 미납으로 서비스가 정지된다'는 자동 안내 전화를 받은 시민이, 안내에 따라 번호를 눌러야 할지 신고했습니다.",
      victim: {
        format: "call",
        segments: [
          { kind: "text", text: "[ARS 안내] 고객님은 이동통신 요금 미납으로 " },
          { kind: "clue", text: "내일 오전 서비스가 정지됩니다", evidenceId: "ev-urgency" },
          { kind: "text", text: ". 본인확인 후 즉시 처리를 원하시면 1번을 눌러주세요.\n[1번 선택 후] 본인확인을 위해 " },
          { kind: "clue", text: "주민등록번호 13자리와 카드번호 전체", evidenceId: "ev-info" },
          { kind: "text", text: "를 입력해 주세요." },
        ],
      },
      evidences: [
        { id: "ev-urgency", title: "일방적 서비스 정지 경고", type: "text", content: "실제 통신사는 미납 시 문자·앱 알림으로 먼저 안내하며, 자동 전화로 '내일 정지'처럼 급박하게 압박하지 않음.", isKey: false },
        { id: "ev-info", title: "ARS로 주민번호·카드번호 요구", type: "text", content: "통신사 ARS는 본인확인에 주민번호 전체나 카드번호를 요구하지 않음. 민감정보를 전화 키패드로 입력하게 하는 것은 명백한 사기 수법.", isKey: true },
      ],
      choices: [
        { id: "ch-report", text: "ARS에 정보를 입력하지 말고 통신사 공식 고객센터로 직접 확인하도록 안내하며 신고", isCorrect: true, isBest: true, hint: "" },
        { id: "ch-hangup", text: "일단 전화를 끊도록 안내", isCorrect: true, isBest: false, hint: "끊는 건 맞지만, 통신사 공식 번호로 실제 미납 여부를 확인하도록 안내하면 더 좋아요." },
        { id: "ch-comply", text: "정지되면 안 되니 안내대로 정보를 입력하도록 함", isCorrect: false, isBest: false, hint: "ARS에서 주민번호·카드번호 전체를 요구하는 건 정상적인 통신사 절차가 아니에요." },
      ],
      learning: {
        cardTitle: "통신사 사칭 ARS",
        summary: "ARS로 주민번호·카드번호를 묻는 건 사기",
        realCase: "통신사를 사칭한 자동 음성(ARS)으로 요금 미납·서비스 정지를 경고해 불안을 유발하고, 키패드로 주민번호·카드번호를 입력하게 해 정보를 탈취하는 수법입니다.",
        prevention: "1) 자동 전화의 '정지' 경고에 바로 반응하지 말 것  2) 통신사 공식 고객센터로 직접 미납 여부 확인  3) 전화 키패드로 주민번호·카드번호를 입력하지 않기",
        reference: "방송통신위원회·KISA 통신사 사칭 ARS 주의 안내",
      },
    },

    // ===== Case 5: 투자 리딩방 사기 =====
    {
      id: "d2-c5",
      title: "주식 리딩방 초대 메시지",
      difficulty: "hard",
      category: "투자 리딩방 사기",
      starWeights: ["verification", "criticalThinking", "threatDetection"],
      starRules: { keyEvidenceNeeded: 3 },
      briefing:
        "지인이 초대해준 카카오톡 오픈채팅방에서 '전문가'의 추천을 받고 투자를 고민 중인 시민이 신고했습니다. 참여해도 될지 판단해 주세요.",
      victim: {
        format: "kakao",
        segments: [
          { kind: "text", text: "[OO투자연구소 김OO 애널리스트]\n저희 리딩방은 " },
          { kind: "clue", text: "금융위원회 정식 등록 인증 업체", evidenceId: "ev-fake-auth" },
          { kind: "text", text: "이며, 이번 달 수익률 " },
          { kind: "clue", text: "327%", evidenceId: "ev-return" },
          { kind: "text", text: " 달성했습니다! 지금 들어오시면 " },
          { kind: "clue", text: "선물 받은 비공개 종목", evidenceId: "ev-secret-stock" },
          { kind: "text", text: " 바로 안내드려요. 참여비는 " },
          { kind: "clue", text: "개인 계좌로 30만원 입금", evidenceId: "ev-personal-account" },
          { kind: "text", text: " 후 안내됩니다." },
        ],
      },
      evidences: [
        { id: "ev-fake-auth", title: "검증 안 된 인증 주장", type: "text", content: "'금융위원회 정식 등록'이라는 주장은 금융소비자정보포털 '파인'에서 직접 조회해 확인해야 함. 말로만 하는 주장은 신뢰 근거가 아님.", isKey: true },
        { id: "ev-return", title: "비현실적 수익률", type: "text", content: "월 327% 수익은 정상적인 투자로는 불가능한 수치. 과도한 수익률 제시는 투자 사기의 핵심 신호.", isKey: true },
        { id: "ev-secret-stock", title: "비공개 종목 정보", type: "text", content: "미공개 정보를 이용한 투자 권유는 불법이며, 실제로 그런 정보를 가진 '전문가'는 존재하기 어려움.", isKey: false },
        { id: "ev-personal-account", title: "개인 명의 계좌로 입금 요구", type: "text", content: "정식 투자자문업체는 법인 명의 지정 계좌로만 수수료를 받음. 개인 계좌로 입금을 요구하는 것은 전형적인 사기 수법.", isKey: true },
      ],
      choices: [
        { id: "ch-report", text: "참여를 멈추고 금융위원회 '파인'에서 업체 등록 여부를 확인하도록 안내하며 리딩방 사기로 신고", isCorrect: true, isBest: true, hint: "" },
        { id: "ch-leave", text: "일단 채팅방에서 나가도록 안내", isCorrect: true, isBest: false, hint: "나가는 건 맞지만, 등록 여부를 공식 경로(파인)에서 확인하는 방법까지 안내하면 더 좋아요." },
        { id: "ch-join", text: "수익률이 좋으니 참여비를 입금하도록 안내", isCorrect: false, isBest: false, hint: "비현실적 수익률과 개인 계좌 입금 요구는 투자 사기의 대표 신호예요." },
      ],
      learning: {
        cardTitle: "투자 리딩방 사기",
        summary: "비현실적 수익률과 개인계좌 입금 요구는 사기 신호",
        realCase: "SNS·오픈채팅으로 '전문가'를 자처하며 과도한 수익률을 내세워 참여비·투자금을 개인 계좌로 입금하게 하는 리딩방 사기입니다. 고령층·투자 초보자를 대상으로 지인 추천을 가장해 접근하는 경우가 많습니다.",
        prevention: "1) 금융위원회 '파인(fine.fsc.go.kr)'에서 제도권 금융회사인지 확인  2) 월 수십~수백% 수익률 주장은 사기로 간주  3) 개인 명의 계좌로의 입금 요구는 거절",
        reference: "금융감독원 불법 유사투자자문업 피해주의보",
      },
    },
  ],
};
