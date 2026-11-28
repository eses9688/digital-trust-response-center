import type { EpisodeState, UserAction } from "../engine/types";
import type { PhoneAccount } from "../types/types";
import { touchButton } from "./PhoneShell";

const row = touchButton + " w-full border border-slate-800 bg-slate-900 text-left";

export function AccountSecurityApp({ account, selected, state, actions, onOpen, onAction }: {
  account: PhoneAccount;
  selected?: string;
  state: EpisodeState;
  actions: UserAction[];
  onOpen: (id: string) => void;
  onAction: (id: string) => void;
}) {
  const operation = account.operations.find((item) => item.id === selected);
  const available = (item: PhoneAccount["operations"][number]) =>
    (!item.availableWhen || state[item.availableWhen] === true)
    && (!item.unavailableWhen || state[item.unavailableWhen] !== true);

  if (operation) return <section className="grid gap-3">
    <h2 className="text-lg font-bold">{operation.label}</h2>
    <p>{operation.description}</p>
    {available(operation) && <button className={row} onClick={() => onAction(operation.id)}>{operation.confirmLabel}</button>}
    {actions.some((action) => action.actionId === operation.id) && <p role="status" className="text-cyan-300">모의 조치를 완료했습니다.</p>}
  </section>;

  if (selected === "activity") return <section className="grid gap-3">
    <h2 className="text-lg font-bold">가상 로그인 기록</h2>
    <ul className="grid gap-2">{account.activity.filter((entry) => !entry.visibleWhen || state[entry.visibleWhen] === true)
      .map((entry) => <li className="rounded-xl border border-slate-800 bg-slate-900 p-3" key={entry.id}>
        <p className="font-bold">{entry.device}</p><p>{entry.detail}</p>
        {entry.activeWhen && <p>{state[entry.activeWhen] === true ? "세션 활성" : "세션 종료됨"}</p>}
      </li>)}</ul>
  </section>;

  return <section className="grid gap-3">
    <h2 className="text-lg font-bold">{account.name}</h2>
    <ul className="grid gap-1 rounded-xl bg-slate-900 p-3">{account.securityFlags.map((flag) =>
      <li key={flag.key}>{state[flag.key] === true ? flag.active : flag.inactive}</li>,
    )}</ul>
    <button className={row} onClick={() => onOpen("activity")}>로그인 기록 보기</button>
    {account.operations.filter(available).map((item) => <button className={row} key={item.id}
      onClick={() => onOpen(item.id)}>{item.label}</button>)}
  </section>;
}
