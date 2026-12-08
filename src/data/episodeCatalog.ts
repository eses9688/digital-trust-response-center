import episode1 from "./episodes/episode1";
import episode2 from "./episodes/episode2";
import episode3 from "./episodes/episode3";
import episode4 from "./episodes/episode4";
import episode5 from "./episodes/episode5";
import episode6 from "./episodes/episode6";
import archivedEpisode5 from "./episodes/archivedEpisode5";
import archivedEpisode6 from "./episodes/archivedEpisode6";
import type { EpisodeCatalogEntry } from "../types/types";

export const episodeCatalog: EpisodeCatalogEntry[] = [
  {
    id: "ep1",
    episodeNumber: 1,
    title: "새 메일이 도착했습니다",
    icon: "📧",
    difficulty: 2,
    episode: episode1,
  },
  {
    id: "ep2",
    episodeNumber: 2,
    title: "택배 배송조회 스미싱",
    icon: "📱",
    difficulty: 2,
    episode: episode2,
  },
  {
    id: "ep3",
    episodeNumber: 3,
    title: "건강검진 결과 스미싱",
    icon: "🏥",
    difficulty: 3,
    episode: episode3,
  },
  {
    id: "ep4",
    episodeNumber: 4,
    title: episode4.title,
    icon: "💬",
    difficulty: 3,
    episode: episode4,
  },
  { id: "ep5", episodeNumber: 5, title: episode5.title, icon: "📄", difficulty: 3, episode: episode5 },
  { id: "ep6", episodeNumber: 6, title: episode6.title, icon: "⭐", difficulty: 3, episode: episode6 },
];


export const archivedEpisodes = [archivedEpisode5, archivedEpisode6];

export function getEpisodeForRecord(id: string, contentVersion?: number) {
  const episode = getEpisodeEntry(id)?.episode;
  return episode?.contentVersion === contentVersion
    ? episode
    : archivedEpisodes.find((item) => item.id === id && item.contentVersion === contentVersion);
}

export function getEpisodeEntry(id: string) {
  return episodeCatalog.find((entry) => entry.id === id);
}
