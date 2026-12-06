import type { CompletedRun } from "../engine/types";

type Source = { label: string; url: string };
type Guidance = { lead: string; next: string; details: string[]; sources: Source[] };

const kisaSources = [
  { label: "KISA 스미싱 예방·대응 안내", url: "https://spam.kisa.or.kr/spam/na/ntt/selectNttInfo.do?bbsId=1001&nttSn=2701" },
  { label: "KISA 118 상담 안내", url: "https://www.kisa.or.kr/118" },
];

const voicePhishingSources = [
  { label: "경찰청 보이스피싱 예방·대응 안내", url: "https://www.counterscam112.go.kr/campaign/index.html" },
  { label: "경찰청 피해구제 절차", url: "https://ecrm.police.go.kr/minwon/crs/quick/vichelp" },
];

const identitySource = { label: "미국 FTC 음성 사칭 대응 안내", url: "https://consumer.ftc.gov/consumer-alerts/2024/04/fighting-back-against-harmful-voice-cloning" };
const suspiciousText = "의심 문자도 받았다면 문자 속 링크를 누르거나 안내받은 앱을 설치하지 마세요. 스미싱 상담은 KISA 118에서 받을 수 있습니다.";
const billing = "통신사 공식 앱이나 고객센터에서 소액결제 내역을 확인하세요. 모르는 결제가 있다면 문자 화면과 결제 내역을 보관하고 통신사에 피해를 알리세요.";

function voiceGuidance(sentMoney: boolean): Guidance {
  if (sentMoney) return {
    lead: "이미 송금했다면 즉시 112 또는 금융회사 공식 고객센터에 연락해 지급정지를 요청하세요.",
    next: "송금 내역과 연락 기록을 보관하고 피해구제 절차를 안내받으세요.",
    details: ["금융회사의 안내에 따라 피해구제 절차를 진행하세요. 요청 접수만으로 환급이 확정되지는 않습니다.", suspiciousText],
    sources: [...voicePhishingSources, ...kisaSources],
  };

  return {
    lead: "아직 송금하지 않았다면 송금을 멈추고 전화를 끊으세요.",
    next: "가족이나 지인의 목소리처럼 들려도 평소 저장해 둔 번호로 직접 연락해 부탁이 사실인지 확인하세요.",
    details: [suspiciousText],
    sources: [
      identitySource,
      ...kisaSources,
    ],
  };
}

function smishingGuidance(run: CompletedRun): Guidance {
  const officialChannel = run.episodeId === "ep2"
    ? "택배사 공식 앱이나 직접 찾은 공식 고객센터에서 배송 상태를 확인하세요."
    : "검진기관의 공식 홈페이지나 직접 찾은 공식 고객센터에서 결과를 확인하세요.";
  const details = ["의심 문자나 기기 상태에 대한 상담이 필요하면 KISA 118에 문의하세요."];

  if (run.damage.includes("maliciousApp")) return {
    lead: "의심 앱을 설치했다면 설정의 앱 목록에서 해당 앱을 확인하고 삭제하세요.",
    next: "통신사의 모바일 결제 내역을 확인하세요. 앱을 삭제하기 어렵거나 감염이 의심되면 KISA 118에 문의하세요.",
    details: [
      ...(run.damage.includes("personalInfo") ? [billing] : []),
      ...(run.damage.includes("smsAccessRisk") ? ["문자 권한을 허용했다면 보낸 문자와 소액결제에 모르는 내역이 있는지 확인하세요."] : []),
      ...(run.damage.includes("contactsAccessRisk") ? ["연락처 권한을 허용했다면 지인에게 내 번호에서 받은 의심 링크를 열지 말라고 알리세요."] : []),
      ...details,
    ],
    sources: kisaSources,
  };

  if (run.damage.includes("personalInfo")) return {
    lead: "의심 페이지에 개인정보를 입력했다면 통신사에서 소액결제 내역을 확인하세요.",
    next: "모르는 결제가 있으면 의심 문자와 결제 내역을 보관하고 통신사 공식 고객센터에 피해를 알리세요.",
    details,
    sources: kisaSources,
  };

  const downloaded = run.actions.some(({ actionId }) => actionId === "download-health-app");
  const lead = downloaded
    ? "앱 설치 파일을 내려받았다면 실행하거나 설치하지 말고 다운로드 목록에서 삭제하세요."
    : run.result === "interrupted"
      ? "의심 링크를 열었다면 페이지를 닫으세요. 정보를 입력하거나 앱을 설치하지 마세요."
      : "의심 문자 속 링크를 열지 마세요.";

  return { lead, next: officialChannel, details, sources: kisaSources };
}

const investmentSource = {
  label: "미국 SEC 투자 사기·딥페이크 안내",
  url: "https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-alerts/artificial-intelligence-fraud",
};
const accountSource = { label: "Google 계정 도용 대응 절차 예시", url: "https://support.google.com/accounts/answer/6294825?hl=ko" };

function getGuidance(run: CompletedRun): Guidance | undefined {
  const { episodeId, damage } = run;
  switch (episodeId) {
    case "ep1":
      if (damage.includes("paymentInfo") || damage.includes("financialLoss")) return {
        lead: "카드 정보를 입력했거나 모르는 결제를 발견했다면 즉시 카드사 공식 고객센터에 알리세요.",
        next: "사용 정지·재발급과 부정사용 신고 절차를 문의하고 결제 내역을 보관하세요.",
        details: [billing],
        sources: [{ label: "금융위원회 금융정보 유출 대응 안내", url: "https://www.korea.kr/news/policyNewsView.do?newsId=148772930" }, ...kisaSources],
      };
      if (damage.includes("personalInfo")) return {
        lead: "의심 페이지에 입력한 정보가 있다면 추가 입력을 멈추세요.",
        next: billing,
        details: ["의심 메일과 관련 내역을 보관하고 후속 연락은 상대가 보낸 링크나 번호를 이용하지 말고 직접 확인하세요."],
        sources: kisaSources,
      };
      return {
        lead: "메일에 포함된 링크나 첨부파일을 이용한 확인을 멈추세요.",
        next: "기존에 알고 있던 공식 사이트나 고객센터에서 행사·주문이 실제로 있는지 확인하세요.",
        details: [suspiciousText],
        sources: kisaSources,
      };
    case "ep2":
    case "ep3":
      return smishingGuidance(run);
    case "ep4":
      return damage.includes("accountTakeover") || damage.includes("credentials") ? {
        lead: "공식 앱이나 사이트에서 비밀번호를 변경하고, 로그인이 어렵다면 공식 계정 복구 절차를 이용하세요.",
        next: "모르는 기기를 로그아웃하고 복구 정보와 2단계 인증 설정을 확인하세요.",
        details: ["같은 비밀번호를 사용한 다른 서비스도 변경하세요. 지인에게 의심 메시지를 전달받았다면 별도 연락수단으로 알리세요."],
        sources: [accountSource],
      } : {
        lead: "친구의 계정에서 연락이 와도 송금이나 인증정보 공유 요청은 일단 멈추세요.",
        next: "답장을 받은 같은 계정 대신 이전에 저장한 번호로 친구에게 직접 확인하세요.",
        details: ["의심 계정은 서비스의 신고 메뉴에서 제보할 수 있습니다."],
        sources: [identitySource, accountSource],
      };
    case "ep5":
      return voiceGuidance(damage.includes("financialLoss"));
    case "ep6":
      return damage.includes("financialLoss") ? {
        lead: "투자 사기로 돈을 보냈다면 추가 입금을 멈추고 금융회사 공식 고객센터나 경찰 112에 즉시 알리세요.",
        next: "송금 내역, 광고와 대화 기록을 보관하고 가능한 피해 차단·구제 조치를 문의하세요.",
        details: ["사건 유형에 따라 지급정지·환급 절차와 적용 여부가 달라질 수 있습니다."],
        sources: [investmentSource, ...voicePhishingSources],
      } : {
        lead: "광고 영상이나 유명인 추천만 보고 송금하지 마세요.",
        next: "공식 채널에서 영상 원본을 찾고, 금융당국의 공식 조회 서비스에서 업체 등록 여부와 연락처를 확인하세요.",
        details: ["내용을 확인하기 전에는 공유를 보류하세요. 이미 알린 내용이 잘못됐음을 확인했다면 정정하세요."],
        sources: [investmentSource],
      };
  }
}

export function RealWorldGuidance({ run }: { run: CompletedRun }) {
  const guidance = getGuidance(run);

  if (!guidance) return null;

  return (
    <section aria-labelledby="real-world-guidance"
      className="rounded-xl border border-cyan-800 bg-slate-900 p-4 sm:p-5">
      <h2 id="real-world-guidance" className="font-bold text-cyan-200">실제 상황이라면</h2>
      <div className="mt-2 space-y-1">
        <p className="font-semibold text-slate-100">{guidance.lead}</p>
        <p className="text-sm leading-relaxed text-slate-300">{guidance.next}</p>
      </div>
      <details className="mt-3 border-t border-slate-700 pt-1 text-sm">
        <summary className="min-h-11 cursor-pointer py-3 text-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300">
          상세 대응 및 공식 출처
        </summary>
        <div className="space-y-3 pb-1 leading-relaxed text-slate-300">
          {guidance.details.map((detail) => <p key={detail}>{detail}</p>)}
          <ul className="space-y-2">
            {guidance.sources.map(({ label, url }) => (
              <li key={url}>
                <a className="text-cyan-200 underline underline-offset-2" target="_blank" rel="noreferrer" href={url}>{label}</a>
              </li>
            ))}
          </ul>
        </div>
      </details>
    </section>
  );
}
