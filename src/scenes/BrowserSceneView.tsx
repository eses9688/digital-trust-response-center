import { useImperativeHandle, useRef, useState } from "react";
import type { Ref } from "react";
import type { BrowserScene } from "../types/types";
import type { EpisodeState, UserAction } from "../engine/types";
import Screen from "../components/Screen";
import WindowTitleBar from "../components/WindowTitleBar";
import { MediaStoryboard } from "../components/MediaStoryboard";
import HistoryPanel from "../components/HistoryPanel";

export type BrowserControls = {
  openLinkedPage: (pageId: string) => void;
  back: () => boolean;
};

type Props = {
  embedded?: boolean;
  mediaActive?: boolean;
  episodeState?: EpisodeState;
  ref?: Ref<BrowserControls>;
  scene: BrowserScene;
  onAdvance: (actionId: string) => void;
  onClose: () => void;
  actions: UserAction[];
};

type BrowserEntry =
  | { kind: "search"; query: string; submittedQuery: string | null }
  | { kind: "page"; pageId: string };

type Tab = { id: number; current: BrowserEntry; back: BrowserEntry[] };

const emptySearch: BrowserEntry = { kind: "search", query: "", submittedQuery: null };

function tabLabel(scene: BrowserScene, tab: BrowserEntry): string {
  if (tab.kind === "page") {
    return scene.pages[tab.pageId]?.title ?? tab.pageId;
  }
  return tab.submittedQuery ?? "새 탭";
}

function BrowserSceneView({ scene, onAdvance, onClose, actions, embedded, ref, mediaActive = true, episodeState = {} }: Props) {
  const [tabs, setTabs] = useState<Tab[]>([
    { id: 0, current: scene.startPageId ? { kind: "page", pageId: scene.startPageId } : emptySearch, back: [] },
  ]);
  const nextTabId = useRef(1);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showHistory, setShowHistory] = useState(false);

  const active = tabs[activeIndex];
  const activeTab = active.current;

  function updateActiveTab(updater: (tab: Tab) => Tab) {
    setTabs((prev) =>
      prev.map((tab, i) => (i === activeIndex ? updater(tab) : tab))
    );
  }

  function navigate(entry: BrowserEntry) {
    updateActiveTab((tab) => ({ ...tab, current: entry, back: [...tab.back, tab.current] }));
  }

  function goBack() {
    if (!active.back.length) return false;
    updateActiveTab((tab) => ({ ...tab, current: tab.back[tab.back.length - 1], back: tab.back.slice(0, -1) }));
    onAdvance("browser-back");
    return true;
  }

  function openPage(pageId: string) {
    const page = scene.pages[pageId];
    if (!page || (page.availableWhen && episodeState[page.availableWhen] !== true)) return;
    navigate({ kind: "page", pageId });
    onAdvance(`page:${pageId}`);
  }

  function addTab(current: BrowserEntry) {
    const id = nextTabId.current++;
    setTabs((prev) => [...prev, { id, current, back: [] }]);
    setActiveIndex(tabs.length);
  }

  useImperativeHandle(ref, () => ({
    openLinkedPage(pageId) {
      const page = scene.pages[pageId];
      if (page && (!page.availableWhen || episodeState[page.availableWhen] === true)) {
        addTab({ kind: "page", pageId });
      }
    },
    back: goBack,
  }));

  function closeTab(index: number) {
    if (tabs.length <= 1) return;
    setTabs((prev) => prev.filter((_, i) => i !== index));
    setActiveIndex((prev) => {
      if (index < prev) return prev - 1;
      if (index === prev) return Math.max(0, prev - 1);
      return prev;
    });
  }

  function runSearch(raw: string) {
    const normalized = raw.trim();
    if (!normalized) return;
    if (embedded) {
      const address = normalized.replace(/^https?:\/\//i, "").replace(/\/$/, "").toLowerCase();
      const page = Object.values(scene.pages).find((entry) => entry.url.toLowerCase() === address);
      if (page) {
        openPage(page.id);
        return;
      }
    }
    navigate({ kind: "search", query: normalized, submittedQuery: normalized });
    onAdvance(Object.hasOwn(scene.results, normalized) ? scene.results[normalized].actionId : "search-other");
  }

  const content = (
    <>
      <div className="flex flex-col gap-4 h-full">
        <div className="flex items-center gap-1 flex-wrap flex-shrink-0" aria-label="브라우저 탭">
          {tabs.map((tab, i) => (
            <div
              key={tab.id}
              className={`flex items-center gap-1 text-xs min-h-10 px-2 py-1 sm:min-h-7 rounded-t-md border-b-2 cursor-pointer ${
                i === activeIndex
                  ? "border-cyan-500 text-cyan-300 bg-slate-900"
                  : "border-transparent text-slate-500 hover:text-slate-300"
              }`}
            >
              <button onClick={() => setActiveIndex(i)} aria-pressed={i === activeIndex}
                className="min-h-10 max-w-[8rem] truncate text-left sm:min-h-7">
                {tabLabel(scene, tab.current)}
              </button>
              {tabs.length > 1 && (
                <button onClick={() => closeTab(i)} aria-label={`탭 ${i + 1} 닫기`}
                  className="min-h-10 min-w-8 hover:text-red-400 sm:min-h-7">✕</button>
              )}
            </div>
          ))}
          <button
            onClick={() => addTab(emptySearch)}
            aria-label="새 탭 열기"
            className="text-slate-500 text-xs min-h-10 px-2 py-1 sm:min-h-7 hover:text-slate-300 cursor-pointer"
          >
            +
          </button>
          <button
            onClick={() => setShowHistory(true)}
            className="ml-auto text-slate-500 text-xs min-h-10 px-2 py-1 sm:min-h-7 hover:text-slate-300 cursor-pointer"
          >
            🕘 기록
          </button>
        </div>

        {activeTab.kind === "search" ? (
          <div className="flex flex-col gap-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runSearch(activeTab.query);
              }}
              className="flex min-w-0 gap-2"
            >
              <input
                type="text"
                value={activeTab.query}
                onChange={(e) => {
                  const value = e.target.value;
                  updateActiveTab((t) =>
                    t.current.kind === "search" ? { ...t, current: { ...t.current, query: value } } : t
                  );
                }}
                placeholder={scene.homeHint}
                aria-label={embedded ? "주소 또는 검색어" : undefined}
                autoComplete="off"
                className="w-0 min-w-0 flex-1 bg-slate-900 border border-slate-800 rounded-lg px-4 py-3 text-slate-200 placeholder:text-slate-600 outline-none focus:border-cyan-700"
              />
              <button
                type="submit"
                className="shrink-0 px-2 sm:px-4 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-sm hover:border-slate-500 cursor-pointer"
              >
                🔍 검색
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {scene.suggestedQueries.map((q) => (
                <button
                  key={q}
                  onClick={() => runSearch(q)}
                  className="min-h-10 break-all text-xs px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:border-slate-600 cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            {activeTab.submittedQuery &&
              (() => {
                const resultSet = Object.hasOwn(scene.results, activeTab.submittedQuery)
                  ? scene.results[activeTab.submittedQuery] : undefined;
                return (
                  <div className="flex flex-col gap-4">
                    {resultSet ? (
                      resultSet.items.map((item, i) => (
                        <div key={i} className="flex flex-col gap-0.5">
                          <p className="text-cyan-400 text-sm">{item.url}</p>
                          {item.targetPageId ? (
                            <button
                              onClick={() => openPage(item.targetPageId!)}
                              className="text-cyan-300 font-bold text-left underline underline-offset-2 cursor-pointer"
                            >
                              {item.title}
                            </button>
                          ) : (
                            <p className="text-cyan-300 font-bold">{item.title}</p>
                          )}
                          <p className="text-slate-400 text-sm">{item.snippet}</p>
                        </div>
                      ))
                    ) : (
                      <p className="break-all text-slate-400 text-sm">
                        '{activeTab.submittedQuery}'에 대한 검색 결과가 없습니다.
                      </p>
                    )}
                  </div>
                );
              })()}
          </div>
        ) : (
          (() => {
            const page = scene.pages[activeTab.pageId];
            if (!page) return null;
            return (
              <div className="flex flex-col gap-4">
                <p className="break-all text-slate-400 text-xs bg-slate-900 border border-slate-800 rounded-lg px-3 py-2">
                  🔒 {page.url}
                </p>
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                  <p className="text-slate-100 font-bold mb-3">{page.title}</p>
                  <div className="text-slate-300 whitespace-pre-line leading-relaxed">
                    {page.body.map((segment, i) => {
                      if ((segment.availableWhen && episodeState[segment.availableWhen] !== true)
                        || (segment.unavailableWhen && episodeState[segment.unavailableWhen] === true)) return null;
                      return (
                      segment.type === "panel" ? (
                        <section key={i} role={segment.tone ? "status" : undefined}
                          className={`my-3 rounded-lg border bg-slate-800 p-3 ${segment.tone === "warning"
                            ? "border-amber-500" : segment.tone === "success" ? "border-emerald-600" : "border-slate-700"}`}>
                          <h2 className="mb-1 font-bold text-slate-100">{segment.title}</h2>
                          <p className="break-words">{segment.value}</p>
                        </section>
                      ) : segment.type === "media" ? (
                        mediaActive && <MediaStoryboard key={`${page.id}:${i}`} media={segment.media} />
                      ) : segment.type !== "text" ? (
                        <button
                          key={i}
                          onClick={() =>
                            segment.type === "action" ? onAdvance(segment.id) : segment.targetPageId
                              ? openPage(segment.targetPageId)
                              : segment.targetQuery
                                ? runSearch(segment.targetQuery)
                                : undefined
                          }
                          className={segment.type === "action" && segment.primary
                            ? "my-2 block min-h-11 w-full rounded-lg bg-cyan-700 px-3 py-2 font-bold text-white hover:bg-cyan-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500"
                            : scene.appName
                              ? "my-1 block min-h-11 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-left font-semibold text-cyan-300"
                              : "text-cyan-400 underline underline-offset-2 cursor-pointer"}
                        >
                          {segment.value}
                        </button>
                      ) : (
                        <span key={i}>{segment.value}</span>
                      ));
                    })}
                  </div>
                </div>
              </div>
            );
          })()
        )}
      </div>
      {showHistory && (
        <HistoryPanel
          entries={actions}
          onClose={() => setShowHistory(false)}
        />
      )}
    </>
  );

  if (embedded) return content;
  return <Screen monitor topBar={<WindowTitleBar title="브라우저" onClose={onClose}
    onBack={active.back.length ? goBack : undefined} />}>{content}</Screen>;
}

export default BrowserSceneView;
