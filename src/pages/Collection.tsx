import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { DtrcHeader, DtrcIcon } from "../components/DtrcUi";
import { EpisodeArtwork } from "../components/EpisodeArtwork";
import { episodeCatalog, getEpisodeEntry } from "../data/episodeCatalog";
import { getEpisodePresentation } from "../data/episodePresentation";
import { loadCollectedCards } from "../storage/storage";

function Collection() {
  const [collected] = useState(loadCollectedCards);
  const [openId, setOpenId] = useState<string>();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const playable = episodeCatalog.filter(({ episode }) => episode);
  const count = playable.filter(({ id }) => collected.includes(id)).length;
  const episode = openId ? getEpisodeEntry(openId)?.episode : undefined;
  const presentation = openId ? getEpisodePresentation(openId) : undefined;

  return <div className="dtrc-outer">
    <DtrcHeader />
    <main className="dtrc-catalog">
      <Link className="dtrc-back" to="/dashboard">‹ 에피소드 선택</Link>
      <div className="dtrc-catalog-top"><div><h1>학습 카드 도감</h1>
        <p className="dtrc-muted">수집 {count} / {playable.length}</p></div></div>
      <ul className="dtrc-grid">
        {playable.map((entry) => {
          const owned = collected.includes(entry.id);
          const art = getEpisodePresentation(entry.id);
          return <li className="dtrc-card" key={entry.id}>
            <button className="dtrc-card-link w-full text-left disabled:cursor-default" disabled={!owned}
              onClick={(event) => {
                trigger.current = event.currentTarget;
                setOpenId(entry.id);
                dialog.current?.showModal();
              }}>
              <EpisodeArtwork art={art?.art ?? ""} accent={art?.accent ?? "#78c9fd"} />
              <div className="dtrc-card-content w-full">
                <div className="dtrc-card-meta"><span>LEARNING CARD {String(entry.episodeNumber).padStart(2, "0")}</span>
                  {owned && <span className="dtrc-complete"><DtrcIcon name="check" />획득</span>}
                </div>
                <h2>{owned ? entry.episode?.learningCard.cardTitle : "미획득"}</h2>
                <p>{art?.title ?? entry.title}</p>
              </div>
            </button>
          </li>;
        })}
      </ul>
      <dialog className="dtrc-dialog" ref={dialog} aria-labelledby="card-title" onClose={() => trigger.current?.focus()}>
        <form method="dialog">
          {episode && <>
            <EpisodeArtwork art={presentation?.art ?? ""} accent={presentation?.accent ?? "#78c9fd"} />
            <h2 id="card-title">{episode.learningCard.cardTitle}</h2>
            <section><h3 className="font-semibold">주요 위험</h3>
              <ul className="list-disc pl-5">{episode.learningCard.whyDangerous.map((text) => <li key={text}>{text}</li>)}</ul></section>
            <section><h3 className="font-semibold">예방과 대응</h3>
              <ul className="list-disc pl-5">{episode.learningCard.prevention.map((text) => <li key={text}>{text}</li>)}</ul></section>
            <p className="text-sm">{episode.learningCard.reference}</p>
          </>}
          <button className="dtrc-button dtrc-secondary" autoFocus>닫기</button>
        </form>
      </dialog>
    </main>
  </div>;
}

export default Collection;
