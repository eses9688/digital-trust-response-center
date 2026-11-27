import episode1 from "./episodes/episode1";
import episode2 from "./episodes/episode2";
import episode3 from "./episodes/episode3";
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
    title: "중고거래 사기",
    icon: "🛒",
    difficulty: 3,
  },
];


export function getEpisodeEntry(id: string) {
  return episodeCatalog.find((entry) => entry.id === id);
}
