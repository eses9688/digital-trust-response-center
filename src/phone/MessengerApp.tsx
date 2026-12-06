import { useState } from "react";
import { messengerBlocked, messengerClosed, messengerRead, messengerReply } from "../engine/phoneActions";
import type { EpisodeState, UserAction } from "../engine/types";
import type { MessengerThread } from "../types/types";
import { touchButton } from "./PhoneShell";

export function MessengerApp({ threads, thread, state, actions, canReport, onOpen, onList, onLink, onAction }: {
  threads: MessengerThread[];
  thread?: MessengerThread;
  state: EpisodeState;
  actions: UserAction[];
  canReport: boolean;
  onOpen: (id: string) => void;
  onList: () => void;
  onLink: (thread: MessengerThread) => void;
  onAction: (id: string) => void;
}) {
  const [profile, setProfile] = useState(false);
  if (!thread) return <section className="grid gap-2" aria-label="메신저 대화 목록">
    <h2 className="text-lg font-bold">대화 목록</h2>
    {threads.map((entry) => <button key={entry.id} onClick={() => onOpen(entry.id)}
      className={touchButton + " min-w-0 border border-slate-800 bg-slate-900 text-left"}>
      <span className="flex items-center gap-2 font-bold"><span className="device-avatar" aria-hidden="true">{entry.name.slice(0, 1)}</span>{entry.name}</span>
      <span className="block truncate text-slate-300">{entry.preview}</span>
      <span className="block text-xs text-slate-400">{state[messengerRead(entry.id)] ? "읽음" : "읽지 않음"}</span>
    </button>)}
  </section>;

  const { id, history, replies = [], link } = thread;
  const closed = state[messengerClosed(id)] === true;
  const blocked = state[messengerBlocked(id)] === true;
  const replyByAction = new Map(replies.map((reply) => [messengerReply(id, reply.id), reply]));
  const messages = [...history, ...actions.flatMap(({ actionId, sequence }) => {
    const reply = replyByAction.get(actionId);
    return reply ? [
      { id: `sent-${sequence}`, role: "self" as const, text: reply.text },
      { id: `received-${sequence}`, role: "peer" as const, text: reply.response },
    ] : [];
  })];

  return <section aria-label="메신저 대화 상세" className="grid min-w-0 gap-4">
    <div className="flex flex-wrap items-center justify-between gap-1">
      <h2 className="text-lg font-bold">{thread.name}</h2>
      <button className={touchButton} onClick={onList}>대화 목록</button>
    </div>
    <button aria-expanded={profile} className={touchButton + " justify-self-start border border-slate-700"} onClick={() => {
      if (!profile) onAction(`dm-profile:${id}`);
      setProfile(!profile);
    }}>프로필 보기</button>
    {profile && <div className="rounded-xl bg-slate-900 p-3">
      <p className="wrap-anywhere text-cyan-300">{thread.handle}</p><p>{thread.profile}</p>
    </div>}
    <ol className="grid gap-2" aria-label="대화 내역">
      {messages.map((message) => <li key={message.id} className={`max-w-[85%] rounded-2xl px-3 py-2 wrap-anywhere ${
        message.role === "self" ? "justify-self-end bg-cyan-950" : "justify-self-start bg-slate-800"
      }`}>
        <p className="mb-1 text-xs text-slate-300">{message.role === "self" ? "나" : thread.name}{("time" in message && message.time) && ` · ${message.time}`}</p>
        <p>{message.text}</p>
      </li>)}
    </ol>
    {!closed && link && <button className={touchButton + " justify-self-start border border-slate-700 text-cyan-300"}
      onClick={() => onLink(thread)}>{link.label}</button>}
    {!closed && replies.length > 0 && <div className="grid gap-2">
      <p className="text-sm text-slate-300">답장 선택</p>
      {replies.map((reply) => <button key={reply.id} className={touchButton + " border border-slate-700 text-left"}
        onClick={() => onAction(messengerReply(id, reply.id))}>{reply.text}</button>)}
    </div>}
    {closed && <p role="status" className="text-slate-300">{blocked ? "이 계정을 차단했습니다." : "이 대화를 종료했습니다."}</p>}
    <div className="flex flex-wrap gap-1">
      {!closed && <button className={touchButton} onClick={() => onAction(`dm-end:${id}`)}>대화 종료</button>}
      {!blocked && <button className={touchButton} onClick={() => onAction(`dm-block:${id}`)}>계정 차단</button>}
      {canReport && <button className={touchButton} onClick={() => onAction(`dm-report:${id}`)}>모의 신고</button>}
    </div>
  </section>;
}
