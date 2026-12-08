import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { CompletedRun, EndingDef, RecommendedAction } from "../engine/types";
import { damageLabels } from "../engine/types";
import { episodeProgressKey, exportRun, loadCollectedCards, saveCompletedRun } from "../storage/storage";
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

function ResultDisclosure({ label, count, children }: { label: string; count?: number; children: ReactNode }) {
  return <details className="group rounded-xl border border-slate-700 bg-slate-900/60">
    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 [&::-webkit-details-marker]:hidden">
      <span className="font-semibold">{label} {count !== undefined && <span className="ml-1 text-sm font-normal text-slate-400">{count}건</span>}</span>
      <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5"
        className="shrink-0 text-cyan-300 group-open:rotate-180" aria-hidden="true"><path d="m5 8 5 5 5-5" /></svg>
    </summary>
    <div className="space-y-4 border-t border-slate-800 p-4 text-sm leading-relaxed">{children}</div>
  </details>;
}

function SummarySceneView({ episode, ending, run, feedback, onRetry }: Props) {
  const navigate = useNavigate();
  const heading = useRef<HTMLHeadingElement>(null);
  const [alreadyCollected] = useState(() => loadCollectedCards().includes(episodeProgressKey(run.episodeId, run.contentVersion)));
  const [saved, setSaved] = useState<boolean | null>(null);
  const actionIds = new Set(run.actions.map(({ actionId }) => actionId));
  const observations = (episode.resultObservations ?? []).map(({ label, actions }) => ({
    label, performed: actions.filter(({ id }) => actionIds.has(id)),
  })).filter(({ performed }) => performed.length > 0);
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
        <dl className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-300">
          <div className="flex items-baseline gap-2 rounded-full border border-slate-700 px-3 py-1">
            <dt className="text-slate-400">모의 피해</dt><dd>{run.damage.map((type) => damageLabels[type]).join(", ") || "없음"}</dd>
          </div>
          {run.damage.length > 0 && <div className="flex items-baseline gap-2 rounded-full border border-slate-700 px-3 py-1">
            <dt className="text-slate-400">대응</dt><dd>{run.contained ? "완료" : "필요"}</dd>
          </div>}
          <div className="flex items-baseline gap-2 rounded-full border border-slate-700 px-3 py-1">
            <dt className="text-slate-400">모의 신고</dt><dd>{run.reported ? "접수" : "안 함"}</dd>
          </div>
        </dl>

        <RealWorldGuidance run={run} />

        <div className="flex flex-wrap gap-2">
          <Button onClick={() => navigate("/dashboard")}>다른 에피소드 체험하기</Button>
          <Button variant="ghost" onClick={onRetry}>다시 체험하기</Button>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-300">
          <p role="status" className={saved && !alreadyCollected ? "font-semibold text-cyan-200" : undefined}>
            {saved === false ? "완료 기록과 카드를 저장하지 못했습니다."
              : saved ? (alreadyCollected ? "완료 기록 저장" : `새 학습 카드 · ${episode.learningCard.cardTitle}`)
                : "완료 기록과 학습 카드 저장 중"}
          </p>
          <Link className="inline-flex min-h-11 items-center underline underline-offset-4" to="/collection">학습 카드 도감</Link>
          <Link className="inline-flex min-h-11 items-center underline underline-offset-4" to="/history">사건 기록 확인</Link>
        </div>

        <ResultDisclosure label="플레이 피드백">
          <div className="grid gap-4 sm:grid-cols-2">
            {[true, false].map((completed) => {
              const items = feedback.filter((item) => item.completed === completed);
              if (!items.length) return null;
              return <section key={String(completed)}>
                <h2 className="mb-1 font-bold">{completed ? "잘한 행동" : "다음에 할 행동"}</h2>
                <ul className="list-disc space-y-1 pl-5">{items.map((item) => <li key={item.actionId}>{item.label}</li>)}</ul>
              </section>;
            })}
            {!feedback.length && <p className="text-slate-400">이 회차에 해당하는 추천 행동이 없습니다.</p>}
          </div>
          {explanations.length > 0 && <section>
            <h2 className="mb-1 font-bold">{ending.whyFooledLabel ?? "사건의 단서"}</h2>
            <ul className="list-disc space-y-1 pl-5">{explanations.map((line) => <li key={line}>{line}</li>)}</ul>
          </section>}
          {(ending.tips.length > 0 || Boolean(ending.hypotheticalDamage?.length)) && <details>
            <summary className="cursor-pointer py-2 font-semibold">예방 및 대응 수칙</summary>
            <ul className="list-disc space-y-1 pl-5">{ending.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
            {!!ending.hypotheticalDamage?.length && <section className="mt-3">
              <h2 className="mb-1 font-semibold">위험한 요청에 응했다면?</h2>
              <ul className="list-disc space-y-1 pl-5">{ending.hypotheticalDamage.map((line) => <li key={line}>{line}</li>)}</ul>
            </section>}
          </details>}
        </ResultDisclosure>

        <ResultDisclosure label="행동 기록" count={run.actions.length}>
          {observations.length > 0 && <dl className="grid gap-4 sm:grid-cols-2">
            {observations.map(({ label, performed }) => <div key={label}>
              <dt className="mb-1 font-bold">{label}</dt>
              <dd><ul className="list-disc space-y-1 pl-5">
                {performed.map(({ id, label: detail }) => <li key={id}>{detail}</li>)}
              </ul></dd>
            </div>)}
          </dl>}
          {run.reported && run.reportType && <p>모의 신고 유형 · {run.reportType}</p>}
          <details className="rounded-lg border border-slate-700">
            <summary className="cursor-pointer px-3 py-2 font-semibold">전체 행동 보기</summary>
            <div role="region" aria-label="시간순 행동 목록" tabIndex={0}
              className="max-h-64 overflow-y-auto border-t border-slate-700 px-4 py-3 focus-visible:outline-2 focus-visible:outline-cyan-300">
              <ol className="list-decimal space-y-1 pl-5">
                {run.actions.map((action) => (
                  <li key={action.sequence}>
                    {action.label}{action.reportType && ` (${action.reportType})`}
                  </li>
                ))}
              </ol>
            </div>
          </details>
          <Button variant="ghost" onClick={downloadRun}>익명 기록 JSON 내보내기</Button>
        </ResultDisclosure>
      </main>
    </div>
  );
}

export default SummarySceneView;
