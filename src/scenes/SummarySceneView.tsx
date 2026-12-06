import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { CompletedRun, EndingDef, RecommendedAction } from "../engine/types";
import { damageLabels } from "../engine/types";
import { exportRun, loadCollectedCards, saveCompletedRun } from "../storage/storage";
import type { Episode } from "../types/types";
import { getEpisodePresentation } from "../data/episodePresentation";
import { DtrcHeader } from "../components/DtrcUi";
import Button from "../components/Button";
import { RealWorldGuidance } from "./RealWorldGuidance";

type Props = {
  episode: Episode;
  ending: EndingDef;
  run: CompletedRun;
  feedback: (RecommendedAction & { completed: boolean })[];
  onRetry: () => void;
};

function SummarySceneView({ episode, ending, run, feedback, onRetry }: Props) {
  const navigate = useNavigate();
  const heading = useRef<HTMLHeadingElement>(null);
  const [alreadyCollected] = useState(() => loadCollectedCards().includes(run.episodeId));
  const [saved, setSaved] = useState<boolean | null>(null);
  const explanations = [...ending.whyFooled, ...run.damage.flatMap((type) => {
    const detail = ending.damageExplanation?.[type];
    return detail ? [detail] : [];
  })];

  useEffect(() => {
    // Saving is idempotent, including StrictMode's effect replay.
    const success = saveCompletedRun(run);
    const timer = window.setTimeout(() => setSaved(success), 0);
    return () => window.clearTimeout(timer);
  }, [run]);

  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, []);

  function downloadRun() {
    const url = URL.createObjectURL(new Blob([exportRun(run)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `dtrc-${run.episodeId}-result.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="dtrc-outer">
      <DtrcHeader />
      <main className="dtrc-result flex flex-col gap-5">
        <header className="dtrc-result-hero" data-result={run.result}>
          <p className="dtrc-eyebrow">{getEpisodePresentation(episode.id)?.title ?? episode.title}</p>
          <h1 ref={heading} tabIndex={-1} className="text-2xl font-bold text-slate-100">{ending.title}</h1>
          <p>{ending.incidentSummary}</p>
        </header>
        <dl className="grid gap-3 rounded-xl bg-slate-900 p-4 sm:grid-cols-3">
          <div><dt className="font-bold">모의 피해</dt><dd>{run.damage.map((type) => damageLabels[type]).join(", ") || "없음"}</dd></div>
          <div><dt className="font-bold">추가 피해 완화</dt><dd>{run.damage.length === 0 ? "해당 없음" : run.contained ? "필요한 대응 완료" : "필요한 대응 남음"}</dd></div>
          <div><dt className="font-bold">모의 신고</dt><dd>{run.reported ? run.reportType : "신고하지 않음"}</dd></div>
        </dl>

        <RealWorldGuidance run={run} />

        {episode.resultObservations && <dl className="grid gap-3 rounded-xl bg-slate-900 p-4 sm:grid-cols-2">
          {episode.resultObservations.map((item) => {
            const performed = item.actions.filter(({ id }) => run.actions.some((action) => action.actionId === id));
            return <div key={item.label}>
              <dt className="mb-1 font-bold">{item.label}</dt>
              <dd>{performed.length ? <ul className="list-disc pl-5">
                {performed.map(({ id, label }) => <li key={id}>{label}</li>)}
              </ul> : item.empty}</dd>
            </div>;
          })}
        </dl>}

        <div className="grid gap-4 sm:grid-cols-2">
          {[true, false].map((completed) => {
            const items = feedback.filter((item) => item.completed === completed);
            return (
              <section key={String(completed)} className="rounded-xl bg-slate-900 p-4">
                <h2 className="font-bold mb-2">{completed ? "잘한 행동" : "개선할 행동"}</h2>
                {items.length ? <ul className="list-disc pl-5">{items.map((item) =>
                  <li key={item.actionId}>{item.label}</li>,
                )}</ul> : <p className="text-slate-400">{completed ? "이번 회차에 확인된 추천 행동이 없습니다." : "이번 회차의 추천 행동을 모두 수행했습니다."}</p>}
              </section>
            );
          })}
        </div>
        {explanations.length > 0 && <section>
          <h2 className="font-bold mb-2">{ending.whyFooledLabel ?? "사기범이 노린 것"}</h2>
          <ul className="list-disc pl-5">{explanations.map((line) => <li key={line}>{line}</li>)}</ul>
        </section>}
        <section>
          <h2 className="font-bold mb-2">예방 및 대응 수칙</h2>
          <ul className="list-disc pl-5">{ending.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
          {ending.hypotheticalDamage && ending.hypotheticalDamage.length > 0 && (
            <details className="mt-3">
              <summary>위험한 요청에 응했다면?</summary>
              <ul className="list-disc pl-5">{ending.hypotheticalDamage.map((line) => <li key={line}>{line}</li>)}</ul>
            </details>
          )}
        </section>
        <section className={"rounded-xl border border-cyan-800 bg-slate-900 p-4" + (saved && !alreadyCollected ? " dtrc-reward" : "")}>
          <h2 className="font-bold">{episode.learningCard.cardTitle}</h2>
          <p role="status">{saved === false ? "브라우저에 완료 기록과 카드를 저장하지 못했습니다."
            : saved ? (alreadyCollected ? "완료 기록을 저장했습니다. 이미 보유한 학습 카드입니다." : "학습 카드가 도감에 등록되었습니다.")
              : "완료 기록과 학습 카드를 저장하는 중입니다."}</p>
        </section>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => navigate("/dashboard")}>다른 에피소드 체험하기</Button>
          <Button variant="ghost" onClick={onRetry}>다시 체험하기</Button>
          <Button variant="ghost" onClick={() => navigate("/collection")}>학습 카드 도감</Button>
          <Button variant="ghost" onClick={() => navigate("/history")}>사건 기록 확인</Button>
        </div>
        <details className="group rounded-xl border border-slate-700 bg-slate-900/60">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 [&::-webkit-details-marker]:hidden">
            <span className="font-semibold">행동 기록 <span className="ml-1 text-sm font-normal text-slate-400">{run.actions.length}건</span></span>
            <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5"
              className="shrink-0 text-cyan-300 group-open:rotate-180" aria-hidden="true"><path d="m5 8 5 5 5-5" /></svg>
          </summary>
          <div className="border-t border-slate-800 px-4 py-4">
            <ol className="list-decimal pl-5 space-y-1">
              {run.actions.map((action) => (
                <li key={action.sequence}>
                  {action.label}{action.reportType && ` (${action.reportType})`}
                  {run.damage.length > 0 && <span className="text-slate-400 text-sm"> · {action.timing === "after_damage" ? "피해 이후" : "피해 발생 전"}</span>}
                </li>
              ))}
            </ol>
            <Button variant="ghost" className="mt-3" onClick={downloadRun}>익명 기록 JSON 내보내기</Button>
          </div>
        </details>
      </main>
    </div>
  );
}

export default SummarySceneView;
