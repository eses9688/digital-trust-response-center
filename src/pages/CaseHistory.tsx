import { useState } from "react";
import { Link } from "react-router-dom";
import { DtrcHeader } from "../components/DtrcUi";
import { getEpisodeEntry, getEpisodeForRecord } from "../data/episodeCatalog";
import { getEpisodePresentation } from "../data/episodePresentation";
import { damageLabels } from "../engine/types";
import { loadProgress } from "../storage/storage";

function formatCompletion(value?: string) {
  if (!value) return "완료 시각 기록 없음";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "완료 시각 기록 없음";
  return new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function CaseHistory() {
  const [progress] = useState(loadProgress);
  return <div className="dtrc-outer">
    <DtrcHeader />
    <main className="dtrc-catalog">
      <Link className="dtrc-back" to="/dashboard">‹ 에피소드 선택</Link>
      <div className="dtrc-catalog-top"><div><h1>사건 기록</h1>
        <p className="dtrc-muted">완료한 회차의 결과와 행동을 돌아보세요.</p></div></div>
      {progress.runs.length === 0
        ? <div className="dtrc-panel"><p>아직 완료한 회차가 없습니다.</p>
            <Link className="dtrc-button dtrc-primary mt-4" to="/dashboard">에피소드 선택</Link></div>
        : <ol className="grid gap-4">
          {[...progress.runs].reverse().map((run) => {
            const entry = getEpisodeEntry(run.episodeId);
            const episode = getEpisodeForRecord(run.episodeId, run.contentVersion);
            const current = episode && episode === entry?.episode;
            const title = (current ? getEpisodePresentation(run.episodeId)?.title : episode?.title) ?? entry?.title ?? run.episodeId;
            const ending = episode?.endings.find(({ id }) => id === run.endingId);
            const actions = episode?.recommendedActions.filter((rule) => run.actions.some((action) =>
              action.actionId === rule.actionId && (!rule.timing || rule.timing === action.timing))) ?? [];
            return <li className="dtrc-panel" key={run.runId}>
              <p className="dtrc-muted text-sm">{formatCompletion(run.completedAt)}</p>
              <h2 className="mt-1 text-xl font-bold">{title}</h2>
              <p className="dtrc-result-status" data-result={run.result}>{ending?.title ?? "체험 완료"}</p>
              <dl className="my-3 grid gap-2 sm:grid-cols-3">
                <div><dt className="font-semibold">피해</dt><dd>{run.damage.map((type) => damageLabels[type]).join(", ") || "없음"}</dd></div>
                <div><dt className="font-semibold">대응</dt><dd>{!run.damage.length ? "해당 없음" : run.contained ? "필요한 대응 완료" : "필요한 대응 남음"}</dd></div>
                <div><dt className="font-semibold">신고</dt><dd>{run.reported ? run.reportType ?? "신고함" : "신고하지 않음"}</dd></div>
              </dl>
              {!!actions.length && <details className="mb-3">
                <summary className="cursor-pointer py-2">수행한 주요 학습 행동</summary>
                <ul className="list-disc pl-5">{actions.map(({ actionId, label }) => <li key={actionId}>{label}</li>)}</ul>
              </details>}
              {current && <Link className="dtrc-button dtrc-secondary" to={`/episode/${run.episodeId}`}>다시 체험하기</Link>}
            </li>;
          })}
        </ol>}
    </main>
  </div>;
}

export default CaseHistory;
