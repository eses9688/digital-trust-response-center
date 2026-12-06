import { useState } from "react";
import type { PhoneContact } from "../types/types";
import { touchButton } from "./PhoneShell";

export function ContactsApp({ contacts, current, onOpen, onList, verified, onVerify }: {
  contacts: PhoneContact[];
  current?: PhoneContact;
  onOpen: (id: string) => void;
  onList: () => void;
  verified: boolean;
  onVerify: (id: string) => void;
}) {
  const [query, setQuery] = useState("");

  if (current) return <section className="grid gap-3">
    <h2 className="text-lg font-bold">{current.name}</h2>
    <p>{current.detail}</p>
    <p className="break-all text-cyan-300">{current.number}</p>
    <p className="text-sm text-slate-400">가상 연락처 · 전화 연결 없음</p>
    {current.verification && (verified && !current.verification.call
      ? <p role="status" className="rounded-xl bg-slate-900 p-3">{current.verification.response}</p>
      : <button className={touchButton + " border border-slate-700 text-left"}
          onClick={() => onVerify(current.id)}>{current.verification.prompt}</button>)}
    <button className={touchButton + " justify-self-start"} onClick={onList}>연락처 목록</button>
  </section>;

  const filter = query.trim().toLocaleLowerCase();
  const matches = contacts.filter(({ name, number }) =>
    name.toLocaleLowerCase().includes(filter) || number.includes(filter),
  );
  return <section className="grid gap-3">
    <h2 className="text-lg font-bold">저장된 연락처</h2>
    <label className="grid gap-1 text-sm text-slate-300">
      연락처 검색
      <input value={query} onChange={(event) => setQuery(event.target.value)} autoComplete="off"
        className="min-h-11 w-full min-w-0 rounded-lg border border-slate-700 bg-slate-900 px-3 text-base" />
    </label>
    {matches.length === 0 && <p className="text-slate-400">검색 결과가 없습니다.</p>}
    {matches.map((contact) => <button key={contact.id} onClick={() => onOpen(contact.id)}
      className={touchButton + " flex items-center gap-3 bg-slate-900 text-left"}>
      <span className="device-avatar" aria-hidden="true">{contact.name.slice(0, 1)}</span>{contact.name}</button>)}
  </section>;
}
