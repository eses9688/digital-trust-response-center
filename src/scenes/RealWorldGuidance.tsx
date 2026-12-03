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
      { label: "미국 FTC 음성 사칭 대응 안내", url: "https://consumer.ftc.gov/consumer-alerts/2024/04/fighting-back-against-harmful-voice-cloning" },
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

export function RealWorldGuidance({ run }: { run: CompletedRun }) {
  const guidance = run.episodeId === "ep5" ? voiceGuidance(run.damage.includes("financialLoss"))
    : run.episodeId === "ep2" || run.episodeId === "ep3" ? smishingGuidance(run)
    : undefined;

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
