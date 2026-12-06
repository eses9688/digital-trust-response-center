import { useState } from "react";
import { smsBlocked, smsRead } from "../engine/phoneActions";
import type { EpisodeState } from "../engine/types";
import type { PhoneMessage } from "../types/types";
import { touchButton } from "./PhoneShell";

export function MessagesApp({ messages, current, state, canReport, onOpen, onList, onLink, onAction }: {
  messages: PhoneMessage[];
  current?: PhoneMessage;
  state: EpisodeState;
  canReport: boolean;
  onOpen: (id: string) => void;
  onList: () => void;
  onLink: (message: PhoneMessage) => void;
  onAction: (id: string) => void;
}) {
  const [numberShown, setNumberShown] = useState(false);

  if (!current) {
    return <section aria-label="문자 목록" className="grid gap-2">
      <h2 className="mb-2 text-lg font-bold">받은 문자</h2>
      {messages.length === 0 && <p className="text-slate-400">남은 문자가 없습니다.</p>}
      {messages.map((message) => <button key={message.id} onClick={() => onOpen(message.id)}
        className={touchButton + " min-w-0 border border-slate-800 bg-slate-900 text-left"}>
        <span className="flex flex-wrap justify-between gap-x-2">
          <span className="flex items-center gap-2 font-bold"><span className="device-avatar" aria-hidden="true">{message.sender.slice(0, 1)}</span>{message.sender}</span>
          <span className="text-xs text-slate-400">{message.time}</span>
        </span>
        <span className="my-1 block truncate text-slate-300">{message.text}</span>
        <span className={state[smsRead(message.id)] ? "text-xs text-slate-400" : "text-xs text-cyan-300"}>
          {state[smsRead(message.id)] ? "읽음" : "읽지 않음"}
        </span>
      </button>)}
    </section>;
  }

  const blocked = Boolean(state[smsBlocked(current.number)]);
  return <section aria-label="문자 상세" className="grid gap-4">
    <div className="flex flex-wrap items-center justify-between gap-1">
      <h2 className="text-lg font-bold">{current.sender}</h2>
      <button className={touchButton} onClick={onList}>문자 목록</button>
    </div>
    <article className="min-w-0 rounded-2xl rounded-tl-sm border border-slate-800 bg-slate-900 p-4">
      <p className="mb-2 text-xs text-slate-400">{current.time}</p>
      <p className="whitespace-pre-line wrap-anywhere leading-relaxed">{current.text}</p>
      {current.link && <button onClick={() => onLink(current)}
        className={touchButton + " mt-2 max-w-full wrap-anywhere text-left text-cyan-300 underline"}>
        {current.link.label}
      </button>}
    </article>
    <div className="flex flex-wrap gap-1">
      <button className={touchButton} aria-expanded={numberShown} onClick={() => {
        if (!numberShown) onAction(`sms-sender:${current.id}`);
        setNumberShown(!numberShown);
      }}>발신번호 확인</button>
      <button className={touchButton} onClick={() => {
        onAction(`sms-delete:${current.id}`);
        onList();
      }}>문자 삭제</button>
      <button className={touchButton + " disabled:text-slate-400"} disabled={blocked}
        onClick={() => onAction(`sms-block:${current.id}`)}>{blocked ? "발신자 차단됨" : "발신자 차단"}</button>
      {canReport && <button className={touchButton} onClick={() => onAction(`sms-report:${current.id}`)}>모의 신고</button>}
    </div>
    {numberShown && <p className="break-all rounded-lg border border-slate-800 p-3">발신번호 {current.number}</p>}
  </section>;
}
