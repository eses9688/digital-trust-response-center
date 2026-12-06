import { useState } from "react";
import { MediaStoryboard } from "../components/MediaStoryboard";
import { feedShareActive, feedShared } from "../engine/phoneActions";
import type { EpisodeState, UserAction } from "../engine/types";
import type { FeedPost } from "../types/types";
import { touchButton } from "./PhoneShell";

const count = new Intl.NumberFormat("ko-KR");
const secondary = touchButton + " border border-slate-700 text-left";

export function FeedApp({ posts, current, state, actions, active, canReport, onOpen, onLink, onAction, onList }: {
  posts: FeedPost[];
  current?: FeedPost;
  state: EpisodeState;
  actions: UserAction[];
  active: boolean;
  canReport: boolean;
  onOpen: (id: string) => void;
  onLink: (post: FeedPost) => void;
  onAction: (id: string) => void;
  onList: () => void;
}) {
  const [savedOnly, setSavedOnly] = useState(false);
  const [panel, setPanel] = useState<"profile" | "comments" | "correction">();
  const performed = new Set(actions.map(({ actionId }) => actionId));
  const blockedAuthors = new Set(posts.filter(({ id }) => performed.has(`feed-block:${id}`)).map(({ author }) => author.handle));
  const visiblePosts = posts.filter(({ id, author }) => !blockedAuthors.has(author.handle)
    && (!savedOnly || performed.has(`feed-save:${id}`)));

  if (!current) return <section aria-label="SNS 게시물 목록" className="grid gap-3">
    <h2 className="text-lg font-bold">둘러보기</h2>
    <button className={secondary + " justify-self-start"} aria-pressed={savedOnly}
      onClick={() => setSavedOnly((value) => !value)}>저장한 게시물만 보기</button>
    {visiblePosts.map((item) => <article key={item.id} className="grid gap-2 rounded-xl border border-slate-800 bg-slate-900 p-3">
      <p className="flex items-center gap-2 text-xs text-slate-300"><span className="device-avatar" aria-hidden="true">{item.author.name.slice(0, 1)}</span>{item.author.name} · {item.published}</p>
      <button className={touchButton + " px-1 text-left font-bold text-cyan-200"}
        onClick={() => onOpen(item.id)}>{item.title}</button>
      <p className="text-sm text-slate-200">{item.text}</p>
      <Statistics post={item} />
    </article>)}
    {!visiblePosts.length && <p className="text-sm text-slate-300">표시할 게시물이 없습니다.</p>}
  </section>;

  const { id, author, media } = current;
  const shared = state[feedShared(id)] === true;
  const shareActive = state[feedShareActive(id)] === true;
  const corrected = performed.has(`feed-correct:${id}`);
  const saved = performed.has(`feed-save:${id}`);

  function show(next: typeof panel, action: string) {
    setPanel(next);
    onAction(`feed-${action}:${id}`);
  }

  return <article className="grid gap-3">
    <button className={touchButton + " justify-self-start text-cyan-200"} onClick={onList}>게시물 목록</button>
    <header className="grid gap-1">
      <h2 className="text-xl font-bold">{current.title}</h2>
      <p className="text-sm text-slate-300">{author.name} · {current.published}</p>
    </header>
    <p>{current.text}</p>
    <Statistics post={current} />
    {media && (performed.has(`feed-media:${id}`)
      ? active && <MediaStoryboard media={media} />
      : <button className={secondary} onClick={() => onAction(`feed-media:${id}`)}>스토리보드와 자막 보기</button>)}
    <div className="grid grid-cols-2 gap-2">
      <button className={secondary} onClick={() => show("profile", "profile")}>게시자 프로필</button>
      <button className={secondary} onClick={() => show("comments", "comments")}>댓글 보기</button>
    </div>
    {panel === "profile" && <section className="rounded-lg bg-slate-900 p-3">
      <h3 className="font-bold">{author.name}</h3>
      <p className="break-all text-sm text-cyan-200">{author.handle}</p>
      <p>{author.bio}</p>
    </section>}
    {panel === "comments" && <section className="rounded-lg bg-slate-900 p-3">
      <h3 className="font-bold">댓글</h3>
      {current.comments.length ? <ul className="mt-2 grid gap-2">
        {current.comments.map((item) => <li key={item.id}><span className="font-semibold">{item.name}</span> · {item.text}</li>)}
      </ul> : <p className="text-sm text-slate-300">댓글이 없습니다.</p>}
    </section>}
    <div className="grid grid-cols-2 gap-2">
      <button className={secondary} disabled={saved} onClick={() => onAction(`feed-save:${id}`)}>
        {saved ? "게시물 저장됨" : "게시물 저장"}
      </button>
      {!shared && <button className={secondary} onClick={() => onAction(`feed-share:${id}`)}>모의 공유</button>}
      {shareActive && <button className={secondary} onClick={() => onAction(`feed-remove-share:${id}`)}>모의 공유 삭제</button>}
      {shared && !corrected && <button className={secondary} onClick={() => setPanel("correction")}>정정 작성</button>}
    </div>
    {shared && <p role="status" className="text-sm text-slate-300">
      {shareActive ? "체험 안에서 공유했습니다." : "체험 안에서 공유를 삭제했습니다. 이미 본 사람에게까지 회수되지는 않습니다."}
      {corrected && " 체험 안에서 정정 알림을 게시했습니다."}
    </p>}
    {panel === "correction" && !corrected && <section className="grid gap-2 rounded-lg bg-slate-900 p-3">
      <h3 className="font-bold">정정 알림 미리보기</h3>
      <p>앞서 공유한 글만으로는 내용을 확인할 수 없습니다. 전달하기 전에 원래 출처를 확인해 주세요.</p>
      <button className={secondary} onClick={() => onAction(`feed-correct:${id}`)}>모의 정정 게시</button>
    </section>}
    {current.link && <button className={secondary} onClick={() => onLink(current)}>{current.link.label}</button>}
    <div className="grid grid-cols-2 gap-2">
      <button className={secondary} onClick={() => { onAction(`feed-block:${id}`); onList(); }}>게시자 차단</button>
      {canReport && <button className={secondary} onClick={() => onAction(`feed-report:${id}`)}>게시물 모의 신고</button>}
    </div>
  </article>;
}

function Statistics({ post }: { post: FeedPost }) {
  return <p className="text-xs text-slate-400">조회 {count.format(post.views)} · 좋아요 {count.format(post.likes)} · 댓글 {post.comments.length}</p>;
}
