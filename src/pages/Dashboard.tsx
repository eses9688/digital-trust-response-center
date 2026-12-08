import { useState } from "react";
import { Link } from "react-router-dom";
import { DtrcHeader, DtrcIcon } from "../components/DtrcUi";
import { EpisodeArtwork } from "../components/EpisodeArtwork";
import { episodeCatalog } from "../data/episodeCatalog";
import { getEpisodePresentation } from "../data/episodePresentation";
import { episodeProgressKey, loadProgress } from "../storage/storage";

function Dashboard() {
  const [progress] = useState(loadProgress);
  const completed = new Set(progress.runs.map(({ episodeId, contentVersion }) => episodeProgressKey(episodeId, contentVersion)));
  const playable = episodeCatalog.filter(({ episode }) => episode);
  const count = playable.filter(({ id, episode }) => completed.has(episodeProgressKey(id, episode?.contentVersion))).length;

  return <div className="dtrc-outer">
    <DtrcHeader />
    <main className="dtrc-catalog">
      <div className="dtrc-catalog-top">
        <div><h1>에피소드 선택</h1><p className="dtrc-muted">오늘은 어떤 상황을 마주하시겠습니까?</p></div>
        <div className="dtrc-progress">
          <span>체험 완료 <strong>{count} / {playable.length}</strong></span>
          <progress value={count} max={playable.length} aria-label="에피소드 체험 진행률" />
        </div>
      </div>
      <ul className="dtrc-grid">
        {playable.map((entry) => {
          const presentation = getEpisodePresentation(entry.id);
          const done = completed.has(episodeProgressKey(entry.id, entry.episode?.contentVersion));
          const number = String(entry.episodeNumber).padStart(2, "0");
          return <li className="dtrc-card" key={entry.id}>
            <Link to={`/episode/${entry.id}`} className="dtrc-card-link">
              <EpisodeArtwork art={presentation?.art ?? ""} accent={presentation?.accent ?? "#78c9fd"} />
              <div className="dtrc-card-content">
                <div className="dtrc-card-meta">
                  <span>EPISODE {number}</span>
                  {done && <span className="dtrc-complete"><DtrcIcon name="check" />체험 완료</span>}
                </div>
                <h2>{presentation?.title ?? entry.title}</h2>
                {presentation?.teaser && <p>{presentation.teaser}</p>}
                <span className="dtrc-card-action">{done ? "다시 체험하기" : "에피소드 열기"} <DtrcIcon name="arrow" /></span>
              </div>
            </Link>
          </li>;
        })}
      </ul>
    </main>
  </div>;
}

export default Dashboard;
