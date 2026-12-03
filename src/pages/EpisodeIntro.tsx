import { Link } from "react-router-dom";
import { DtrcHeader, DtrcIcon } from "../components/DtrcUi";
import { EpisodeArtwork } from "../components/EpisodeArtwork";
import { getEpisodePresentation } from "../data/episodePresentation";
import type { EpisodeCatalogEntry } from "../types/types";

export function EpisodeIntro({ entry, onStart }: { entry: EpisodeCatalogEntry; onStart: () => void }) {
  const presentation = getEpisodePresentation(entry.id);
  return <div className="dtrc-outer">
    <DtrcHeader />
    <main className="dtrc-intro">
      <Link className="dtrc-back" to="/dashboard">‹ 에피소드 선택</Link>
      <div className="dtrc-intro-panel">
        <div className="dtrc-intro-art">
          <EpisodeArtwork art={presentation?.art ?? ""} accent={presentation?.accent ?? "#78c9fd"} />
        </div>
        <section className="dtrc-intro-copy">
          <p className="dtrc-eyebrow">Episode {String(entry.episodeNumber).padStart(2, "0")}</p>
          <h1>{presentation?.title ?? entry.title}</h1>
          <div className="dtrc-intro-story">
            {(presentation?.intro ?? [entry.episode?.introNotice]).map((line) =>
              line && <p key={line}>{line}</p>)}
          </div>
          <div className="dtrc-intro-actions">
            <button type="button" className="dtrc-button dtrc-primary" onClick={onStart}>
              체험 시작 <DtrcIcon name="arrow" />
            </button>
            <button type="button" className="dtrc-button dtrc-secondary" onClick={onStart}>도입부 건너뛰기</button>
          </div>
        </section>
      </div>
    </main>
  </div>;
}
