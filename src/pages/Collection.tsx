import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { DtrcHeader, DtrcIcon } from "../components/DtrcUi";
import { EpisodeArtwork } from "../components/EpisodeArtwork";
import { archivedEpisodes, episodeCatalog } from "../data/episodeCatalog";
import { getEpisodePresentation } from "../data/episodePresentation";
import { episodeProgressKey, loadCollectedCards } from "../storage/storage";
import type { Episode } from "../types/types";

function Collection() {
  const [collected] = useState(loadCollectedCards);
  const [openEpisode, setOpenEpisode] = useState<Episode>();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const playable = episodeCatalog.filter(({ episode }) => episode);
  const count = playable.filter(({ id, episode }) => collected.includes(episodeProgressKey(id, episode?.contentVersion))).length;
  const pastCards = archivedEpisodes.filter(({ id }) => collected.includes(id));
  const episode = openEpisode;
  const presentation = episode && !archivedEpisodes.includes(episode) ? getEpisodePresentation(episode.id) : undefined;

  return <div className="dtrc-outer">
    <DtrcHeader />
    <main className="dtrc-catalog">
      <Link className="dtrc-back" to="/dashboard">‹ 에피소드 선택</Link>
      <div className="dtrc-catalog-top"><div><h1>학습 카드 도감</h1>
        <p className="dtrc-muted">수집 {count} / {playable.length}</p></div></div>
      <ul className="dtrc-grid">
        {playable.map((entry) => {
          const owned = collected.includes(episodeProgressKey(entry.id, entry.episode?.contentVersion));
          const art = getEpisodePresentation(entry.id);
          return <li className="dtrc-card" key={entry.id}>
            <button className="dtrc-card-link w-full text-left disabled:cursor-default" disabled={!owned}
              onClick={(event) => {
                trigger.current = event.currentTarget;
                setOpenEpisode(entry.episode);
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
      {pastCards.length > 0 && <section className="mt-8" aria-labelledby="past-cards">
        <h2 id="past-cards" className="mb-3 text-xl font-bold">이전 버전에서 획득한 카드</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {pastCards.map((card) => <li key={card.id}><button className="dtrc-button dtrc-secondary w-full"
            onClick={(event) => {
              trigger.current = event.currentTarget;
              setOpenEpisode(card);
              dialog.current?.showModal();
            }}>{card.learningCard.cardTitle}</button></li>)}
        </ul>
      </section>}
      <dialog className="dtrc-dialog" ref={dialog} aria-labelledby="card-title" onClose={() => trigger.current?.focus()}>
        <form method="dialog">
          {episode && <>
            {presentation && <EpisodeArtwork art={presentation.art} accent={presentation.accent} />}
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
