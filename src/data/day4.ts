import type { Day } from "../types/types";

export const day4: Day = {
  id: 4,
  title: "AI와 디지털 조작",
  goal: "눈에 보이는 정보도 검증하기",
  cases: [
    {
      id: "d4-c1",
      title: "딥페이크 투자 광고 신고",
      difficulty: "medium",
      category: "딥페이크",
      starWeights: ["verification", "criticalThinking"],
      starRules: { keyEvidenceNeeded: 2 },
      briefing:
        "유명 기업인이 투자를 권유하는 영상이 SNS에 퍼지고 있습니다. 공식 영상과 비교해 진짜인지 판단해 주세요.",
      victim: {
        format: "video",
        compare: {
          left: { label: "공식 채널 인터뷰", caption: "[검증된 공식 유튜브 채널의 인터뷰 영상]", isFake: false },
          right: { label: "문제의 광고 영상", caption: "[익명 계정이 올린 투자 권유 영상]", isFake: true },
          clues: [
            { evidenceId: "ev-lipsync", label: "입모양", normalDesc: "말소리와 입모양이 자연스럽게 일치", fakeDesc: "말소리보다 입모양이 미세하게 늦고 어긋남" },
            { evidenceId: "ev-blink", label: "눈 깜빡임", normalDesc: "자연스러운 간격으로 눈을 깜빡임", fakeDesc: "거의 깜빡이지 않거나 부자연스러운 타이밍" },
          ],
        },
      },
      evidences: [
        { id: "ev-lipsync", title: "입모양 불일치", type: "compare", content: "광고 영상은 음성과 입모양이 어긋남. AI 합성 영상의 대표적 흔적.", isKey: true },
        { id: "ev-blink", title: "부자연스러운 눈 깜빡임", type: "compare", content: "딥페이크는 눈 깜빡임을 자연스럽게 재현하지 못하는 경우가 많음.", isKey: true },
        { id: "ev-source", title: "영상 출처", type: "text", content: "공식 인증 없는 개설 3일 된 익명 계정. 유명인 영상이 공식 채널이 아닌 곳에서 나오면 의심.", isKey: false },
      ],
      choices: [
        { id: "ch-report", text: "딥페이크로 신고하고 확산 방지 안내", isCorrect: true, isBest: true, hint: "" },
        { id: "ch-doubt", text: "의심스럽지만 판단 보류", isCorrect: false, isBest: false, hint: "비교에서 이미 조작 흔적이 확인됐어요. 보류보다 적극적인 신고가 필요해요." },
        { id: "ch-normal", text: "유명인이 나오므로 진짜로 판단", isCorrect: false, isBest: false, hint: "유명인 등장이 곧 진짜는 아니에요. 공식 영상과 비교해 보세요." },
      ],
      learning: {
        cardTitle: "딥페이크 투자 사기",
        summary: "입모양·눈 깜빡임의 부자연스러움을 확인하라",
        realCase: "유명인을 사칭한 딥페이크 투자 사기가 급증하고 있습니다. AI로 얼굴과 음성을 합성해 신뢰를 악용하며, 입모양·눈 깜빡임 등에서 미세한 흔적이 남습니다.",
        prevention: "1) 공식 채널에 같은 발언이 있는지 교차 확인  2) 입모양·표정의 부자연스러움 관찰  3) '보장된 고수익'은 일단 의심",
        reference: "방송통신위원회 딥페이크 대응 가이드",
      },
    },

    // ===== Case 2: AI 음성복제 보이스피싱 =====
    {
      id: "d4-c2",
      title: "AI 음성복제 자녀 사칭 전화",
      difficulty: "hard",
      category: "AI 보이스피싱(음성복제)",
      starWeights: ["verification", "criticalThinking", "response"],
      starRules: { keyEvidenceNeeded: 2 },
      briefing:
        "자녀 목소리와 똑같은 전화를 받고 '교통사고 합의금'을 보내달라는 요청에 당황한 시민이 신고했습니다. 목소리가 진짜 같아도 의심해야 할 이유를 판단해 주세요.",
      victim: {
        format: "call",
        segments: [
          { kind: "text", text: "[발신자 - 아들 목소리] 엄마! 나 사고 났어... 상대방이 다쳐서 지금 " },
          { kind: "clue", text: "합의금 500만원을 바로 보내야 한대", evidenceId: "ev-amount" },
          { kind: "text", text: ". 폰 배터리 없어서 112에 수사관님 폰 빌려서 전화하는 거야, 이 번호로 보내줘.\n" },
          { kind: "clue", text: "[수사관이라는 사람이 대신] 계좌 알려드릴게요", evidenceId: "ev-third-party" },
          { kind: "text", text: "." },
        ],
      },
      evidences: [
        { id: "ev-amount", title: "즉시 송금 요구", type: "text", content: "교통사고 합의는 보험사·법적 절차를 거치며, 전화 한 통으로 즉시 거액을 요구하는 경우는 없음. 침착하게 확인할 시간을 빼앗는 압박.", isKey: true },
        { id: "ev-third-party", title: "제3자가 대신 계좌 안내", type: "text", content: "실제 사고라면 자녀가 직접 계좌를 알려주거나 보험 접수 절차를 거침. 낯선 사람이 대신 계좌를 불러주는 것은 보이스피싱의 전형적 패턴.", isKey: true },
        { id: "ev-voice", title: "목소리가 진짜 같아도", type: "text", content: "AI 음성합성 기술은 SNS 영상·통화 녹음 등 짧은 음성 샘플만으로도 목소리를 복제할 수 있음. '목소리가 똑같다'는 더 이상 본인 확인의 근거가 되지 못함.", isKey: false },
      ],
      choices: [
        { id: "ch-report", text: "송금 전 자녀의 원래 번호로 직접 재확인하고, AI 음성합성 보이스피싱으로 신고", isCorrect: true, isBest: true, hint: "" },
        { id: "ch-call-back", text: "통화 중인 번호로 다시 걸어서 확인하도록 안내", isCorrect: false, isBest: false, hint: "같은 번호로 재확인하면 사기범과 다시 연결될 수 있어요. 평소 알던 자녀 번호로 직접 걸어야 해요." },
        { id: "ch-send", text: "목소리가 진짜 같으니 바로 송금하도록 안내", isCorrect: false, isBest: false, hint: "AI로 목소리를 복제할 수 있는 시대예요. 목소리만으로 본인 확인을 하면 안 돼요." },
      ],
      learning: {
        cardTitle: "AI 음성복제 보이스피싱",
        summary: "목소리가 똑같아도 본인 확인은 되지 않는다",
        realCase: "SNS 영상이나 통화 녹음에서 추출한 짧은 음성으로 AI가 목소리를 복제해, 가족을 사칭하는 신종 보이스피싱입니다. 사고·납치 등 급박한 상황을 연출해 판단할 시간을 빼앗습니다.",
        prevention: "1) 급박한 전화일수록 평소 알던 번호로 직접 재확인  2) 전화로 안내받은 번호나 제3자가 불러주는 계좌로 절대 송금하지 않기  3) 가족만 아는 질문으로 재확인하는 습관 만들기",
        reference: "경찰청 AI 음성합성 보이스피싱 주의보",
      },
    },

    // ===== Case 3: AI 이미지 합성 사기 =====
    {
      id: "d4-c3",
      title: "합성된 사고 현장 사진",
      difficulty: "hard",
      category: "AI 이미지 합성 사기",
      starWeights: ["verification", "criticalThinking"],
      starRules: { keyEvidenceNeeded: 2 },
      briefing:
        "자녀가 사고를 당했다며 '사고 현장 사진'까지 보내온 메시지를 받은 시민이 사진이 진짜인지 신고했습니다.",
      victim: {
        format: "photo",
        compare: {
          left: { label: "일반적인 사고 현장 사진 예시", caption: "[실제 사고기록에서 흔히 보이는 정상 사진]", isFake: false },
          right: { label: "메시지로 받은 사고 사진", caption: "[자녀를 사칭한 메시지에 첨부된 사진]", isFake: true },
          clues: [
            { evidenceId: "ev-shadow", label: "그림자 방향", normalDesc: "차량과 인물의 그림자 방향이 일치", fakeDesc: "차량 그림자와 인물 그림자의 방향이 서로 다름" },
            { evidenceId: "ev-plate", label: "번호판", normalDesc: "번호판 글자가 선명하고 규격에 맞음", fakeDesc: "번호판 글자가 뭉개지거나 비정상적으로 왜곡됨" },
          ],
        },
      },
      evidences: [
        { id: "ev-shadow", title: "그림자 불일치", type: "compare", content: "AI로 합성한 이미지는 빛의 방향을 일관되게 처리하지 못해 그림자 방향이 어긋나는 경우가 많음.", isKey: true },
        { id: "ev-plate", title: "번호판 왜곡", type: "compare", content: "AI 이미지 생성 모델은 글자·숫자처럼 세밀한 패턴을 부자연스럽게 표현하는 경우가 많음. 번호판 숫자가 뭉개진 것은 합성의 흔적.", isKey: true },
        { id: "ev-source", title: "사진 출처", type: "text", content: "사진이 메시지로만 전달되고 실제 병원·보험사 서류 등 공식 경로의 확인이 없음.", isKey: false },
      ],
      choices: [
        { id: "ch-report", text: "사진만으로 판단하지 않고 자녀에게 직접 전화로 확인 후, 조작된 사진이면 신고", isCorrect: true, isBest: true, hint: "" },
        { id: "ch-trust", text: "사진이 있으니 사실로 믿고 요구에 따르도록 안내", isCorrect: false, isBest: false, hint: "사진의 그림자와 번호판에서 조작 흔적이 보여요. 사진만으로 믿으면 안 돼요." },
        { id: "ch-doubt", text: "의심스럽지만 일단 지켜보자고 안내", isCorrect: false, isBest: false, hint: "비교에서 이미 조작 흔적이 확인됐어요. 바로 자녀에게 직접 확인해야 해요." },
      ],
      learning: {
        cardTitle: "AI 이미지 합성 사기",
        summary: "사진 속 그림자·글자의 부자연스러움을 확인하라",
        realCase: "AI 이미지 생성 기술로 가짜 사고·병원 현장 사진을 만들어 가족 사칭 사기의 신빙성을 높이는 수법입니다. 그림자 방향, 번호판 같은 세밀한 패턴에서 부자연스러운 흔적이 남는 경우가 많습니다.",
        prevention: "1) 사진은 그림자 방향, 글자·숫자의 왜곡을 자세히 볼 것  2) 사진만 믿지 말고 반드시 본인에게 직접 전화로 확인  3) 실제 사고라면 보험사·병원의 공식 서류로 교차 확인",
        reference: "방송통신위원회·경찰청 AI 이미지 합성 사기 주의보",
      },
    },

    // ===== Case 4: 언론사 로고 도용 사기 =====
    {
      id: "d4-c4",
      title: "유명 언론사 사칭 투자 기사",
      difficulty: "medium",
      category: "언론사 로고 도용 사기",
      starWeights: ["verification", "criticalThinking"],
      starRules: { keyEvidenceNeeded: 2 },
      briefing:
        "유명 경제신문 로고가 박힌 기사 캡처가 SNS로 돌며 특정 투자 상품을 추천한다는 신고가 들어왔습니다. 진짜 보도인지 판단해 주세요.",
      victim: {
        format: "sns",
        segments: [
          { kind: "text", text: "[OO경제] 단독 - 정부 지원 " },
          { kind: "clue", text: "AI 자동매매 플랫폼, 전문가도 깜짝 놀란 월 40% 수익", evidenceId: "ev-claim" },
          { kind: "text", text: "\n기사 원문 확인: " },
          { kind: "clue", text: "oo-economy-news.co", evidenceId: "ev-url" },
          { kind: "text", text: "\n기자: 박OO (문의는 카카오톡 오픈채팅 " },
          { kind: "clue", text: "링크로만 연결", evidenceId: "ev-contact" },
          { kind: "text", text: ")" },
        ],
      },
      evidences: [
        { id: "ev-claim", title: "비현실적 수익률 보도", type: "text", content: "'월 40% 수익'처럼 비현실적인 수치를 '전문가도 놀란'이라는 식으로 포장. 정상적인 언론은 특정 투자 상품의 수익률을 보증하듯 보도하지 않음.", isKey: true },
        { id: "ev-url", title: "유사 도메인", type: "url", content: "실제 경제지 공식 도메인과 다른 유사 주소. 캡처 이미지만으로는 실제 그 언론사가 보도했는지 확인할 수 없음.", isKey: true, meta: { suspiciousPart: "oo-economy-news.co" } },
        { id: "ev-contact", title: "오픈채팅으로만 연결", type: "text", content: "정식 기사라면 언론사 홈페이지에서 직접 검색되어야 함. 문의가 카카오톡 오픈채팅 링크로만 연결되는 것은 투자 유인을 위한 가짜 기사의 전형.", isKey: false },
      ],
      choices: [
        { id: "ch-report", text: "언론사 공식 홈페이지에서 해당 기사를 검색해 존재하지 않음을 확인 후 가짜 뉴스로 신고", isCorrect: true, isBest: true, hint: "" },
        { id: "ch-search", text: "기사 내용이 믿기 어려우니 다른 사람에게 물어보도록 안내", isCorrect: true, isBest: false, hint: "다른 사람에게 물어보는 것도 방법이지만, 언론사 공식 홈페이지에서 직접 검색해 보는 게 가장 확실해요." },
        { id: "ch-trust", text: "유명 언론사 로고가 있으니 믿고 투자 상담을 받도록 안내", isCorrect: false, isBest: false, hint: "로고는 누구나 복제할 수 있어요. 공식 홈페이지에 같은 기사가 있는지 확인해야 해요." },
      ],
      learning: {
        cardTitle: "언론사 로고 도용 사기",
        summary: "로고보다 언론사 공식 홈페이지에서 직접 검색",
        realCase: "유명 언론사의 로고·디자인을 그대로 베낀 가짜 기사 캡처로 투자 상품이나 건강식품의 신뢰도를 높이는 사기입니다. 실제로는 해당 언론사에 그런 기사가 존재하지 않는 경우가 대부분입니다.",
        prevention: "1) 캡처 이미지만 믿지 말고 언론사 공식 홈페이지에서 기사를 직접 검색  2) 비현실적인 수익률·효과를 보도하는 '기사'는 의심  3) 문의가 오픈채팅·개인 메신저로만 연결되면 사기로 간주",
        reference: "한국언론진흥재단·방송통신위원회 가짜 뉴스 주의보",
      },
    },
  ],
};
