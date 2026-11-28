import { transferReady, transferSent } from "../engine/phoneActions";
import type { EpisodeState } from "../engine/types";
import type { PhoneFinance } from "../types/types";
import { touchButton } from "./PhoneShell";

const money = new Intl.NumberFormat("ko-KR");

export function FinanceApp({ data, selected, state, responded, onOpen, onBack, onAction }: {
  data: PhoneFinance;
  selected?: string;
  state: EpisodeState;
  responded: boolean;
  onOpen: (id: string) => void;
  onBack: () => void;
  onAction: (id: string) => void;
}) {
  const sent = state[transferSent] === true;
  const { transfer } = data;
  const transaction = data.transactionKind === "investment" ? "투자" : "송금";
  const canPrepare = !sent && (!transfer.availableWhen || state[transfer.availableWhen] === true);
  if (selected === "support") return <section className="grid gap-3">
    <h2 className="text-lg font-bold">{data.name} 고객센터</h2>
    <p>{data.assistance}</p>
    {sent && (responded
      ? <p role="status" className="rounded-xl bg-slate-900 p-3">모의 요청을 접수했습니다. 기관이 지급정지 가능 여부를 확인합니다. 환급 여부는 아직 결정되지 않았습니다.</p>
      : <button className={touchButton + " bg-cyan-900"} onClick={() => onAction("finance-response")}>
          피해 알림 및 모의 지급정지 요청
        </button>)}
  </section>;

  if (selected === "transfer" && state[transferReady] === true) return <section className="grid gap-3">
    <h2 className="text-lg font-bold">모의 {transaction} 확인</h2>
    <dl className="grid gap-1 rounded-xl bg-slate-900 p-3">
      <dt className="text-slate-400">받는 사람</dt><dd>{transfer.recipient}</dd>
      <dt className="text-slate-400">가상 받는 계좌</dt><dd>{transfer.account}</dd>
      <dt className="text-slate-400">금액</dt><dd>{money.format(transfer.amount)}원</dd>
    </dl>
    <div className="grid grid-cols-2 gap-2">
      <button className={touchButton + " border border-slate-700"} onClick={() => {
        onAction("finance-cancel");
        onBack();
      }}>{transaction} 취소</button>
      <button className={touchButton + " bg-cyan-900"} onClick={() => {
        onAction("finance-confirm");
        onOpen("history");
      }}>모의 {transaction} 확정</button>
    </div>
  </section>;

  if (selected === "history") return <section className="grid gap-3">
    <h2 className="text-lg font-bold">가상 계좌 거래 내역</h2>
    <ul className="grid gap-2">
      {sent && <li className="rounded-xl border border-slate-700 bg-slate-900 p-3">
        <p className="font-bold">모의 {transaction} 완료 · {transfer.recipient}</p>
        <p>−{money.format(transfer.amount)}원</p>
        <p className="text-sm text-slate-300">{responded ? "피해 대응 요청 접수" : "거래 내역이 의심되면 고객센터에서 대응할 수 있습니다."}</p>
      </li>}
      {data.transactions.map(({ id, label, date, amount }) => <li key={id} className="rounded-xl bg-slate-900 p-3">
        <p>{label} · {date}</p><p>{money.format(amount)}원</p>
      </li>)}
    </ul>
    <button className={touchButton + " bg-slate-800"} onClick={() => onOpen("support")}>가상 금융기관 고객센터</button>
  </section>;

  return <section className="grid gap-3">
    <h2 className="text-lg font-bold">{data.name}</h2>
    <div className="rounded-xl bg-slate-900 p-3">
      <p className="text-sm text-slate-300">가상 계좌 · {data.account}</p>
      <p className="mt-1 text-xl font-bold">{money.format(data.balance - (sent ? transfer.amount : 0))}원</p>
    </div>
    <button className={touchButton + " bg-slate-800"} onClick={() => onOpen("history")}>거래 내역 보기</button>
    {canPrepare && <div className="grid gap-2 rounded-xl border border-slate-700 p-3">
      <p>{transfer.request}</p>
      <button className={touchButton + " bg-slate-800"} onClick={() => onOpen("transfer")}>모의 {transaction} 준비</button>
    </div>}
    <button className={touchButton + " bg-slate-800"} onClick={() => onOpen("support")}>가상 금융기관 고객센터</button>
  </section>;
}
