import { permissionKey } from "../engine/phoneActions";
import type { DamageType, EpisodeState } from "../engine/types";
import type { PhoneDelivery, PhoneInstallable, PhoneRecovery, PhoneStore } from "../types/types";
import { touchButton } from "./PhoneShell";

const tile = touchButton + " w-full border border-slate-800 bg-slate-900 text-left";
const heading = "text-lg font-bold";

export function DeliveryApp({ data, selected, onOpen }: {
  data: PhoneDelivery;
  selected?: string;
  onOpen: (id: string) => void;
}) {
  const shipment = data.shipments.find((item) => item.id === selected);
  const { support } = data;
  return <section className="grid gap-3">
    <h2 className={heading}>{data.name}</h2>
    {selected === "support" ? <div className="grid gap-2 rounded-xl bg-slate-900 p-4">
      <h3 className="font-bold">{support.name}</h3>
      <p>{support.number}</p>
      <p>{support.hours}</p>
      <p className="text-sm text-slate-400">가상 연락처 · 전화 연결 없음</p>
    </div> : shipment ? <>
      <h3 className="font-bold">{shipment.item}</h3>
      <p className="text-cyan-300">{shipment.status}</p>
      <dl className="grid gap-2 rounded-xl bg-slate-900 p-4">
        <div><dt className="text-slate-400">운송장</dt><dd>{shipment.tracking}</dd></div>
        <div><dt className="text-slate-400">주문 번호</dt><dd>{shipment.order}</dd></div>
        <div><dt className="text-slate-400">가상 배송지</dt><dd>{shipment.address}</dd></div>
      </dl>
      <ol className="list-disc space-y-1 pl-5">{shipment.updates.map((item) => <li key={item}>{item}</li>)}</ol>
    </> : <>
      <h3 className="font-bold">배송 중인 상품</h3>
      {data.shipments.map((item) => <button key={item.id} className={tile} onClick={() => onOpen(item.id)}>
        <span className="block font-bold">{item.item}</span><span>{item.status}</span>
      </button>)}
    </>}
    {selected !== "support" && <button className={tile} onClick={() => onOpen("support")}>공식 고객센터 보기</button>}
  </section>;
}

export function AppStore({ data, selected, onOpen }: {
  data: PhoneStore;
  selected?: string;
  onOpen: (id: string) => void;
}) {
  const app = data.apps.find((item) => item.id === selected);
  return <section className="grid gap-3">
    <h2 className={heading}>{data.name}</h2>
    {app ? <article className="grid gap-2 rounded-xl bg-slate-900 p-4">
      <h3 className="font-bold">{app.name}</h3>
      <p>게시자: {app.publisher}</p>
      <p>{app.description}</p>
      <p className="text-sm text-slate-300">공식 배포 목록 · 체험용 정보</p>
    </article> : data.apps.map((item) => <button className={tile} key={item.id} onClick={() => onOpen(item.id)}>
      <span className="block font-bold">{item.name}</span><span>{item.publisher}</span>
    </button>)}
  </section>;
}

function permissionStatus(value: number | boolean | undefined) {
  if (value === 2) return "허용됨";
  if (value === 1) return "거부됨";
  if (value === 3) return "철회됨";
  return "미결정";
}

export function InstalledApp({ app, state, onAction }: {
  app: PhoneInstallable;
  state: EpisodeState;
  onAction: (id: string) => void;
}) {
  return <section className="grid gap-4">
    <h2 className={heading}>{app.name}</h2>
    <p>{app.description}</p>
    <h3 className="font-bold">앱 권한 요청</h3>
    {app.permissions.map((permission) => {
      const status = state[permissionKey(app.id, permission.id)];
      return <div key={permission.id} className="grid gap-2 rounded-xl bg-slate-900 p-4">
        <p className="font-bold">{permission.label} · {permissionStatus(status)}</p>
        <p>{permission.prompt}</p>
        {status !== 2 && status !== 1 && <div className="flex flex-wrap gap-2">
          <button className={touchButton + " border border-slate-700"} onClick={() => onAction(`permission-allow:${permission.id}`)}>
            {permission.label} 허용
          </button>
          <button className={touchButton + " border border-slate-700"} onClick={() => onAction(`permission-deny:${permission.id}`)}>
            {permission.label} 거부
          </button>
        </div>}
      </div>;
    })}
  </section>;
}

export function SettingsApp({ apps, selected, installable, state, onOpen, onAction }: {
  apps: { id: string; label: string }[];
  selected?: string;
  installable?: PhoneInstallable;
  state: EpisodeState;
  onOpen: (id: string) => void;
  onAction: (id: string) => void;
}) {
  const active = apps.find((item) => item.id === selected);
  return <section className="grid gap-3">
    <h2 className={heading}>설치된 앱</h2>
    {active ? <>
      <h3 className="font-bold">{active.label}</h3>
      {active.id === "installed" && installable ? <>
        {installable.permissions.map((permission) => {
          const status = state[permissionKey(installable.id, permission.id)];
          return <div className="rounded-xl bg-slate-900 p-3" key={permission.id}>
            <p>{permission.label} · {permissionStatus(status)}</p>
            {status === 2 && <button className={touchButton}
              onClick={() => onAction(`permission-revoke:${permission.id}`)}>{permission.label} 권한 철회</button>}
          </div>;
        })}
        <button className={tile} onClick={() => onAction(`app-remove:${installable.id}`)}>모의 앱 삭제</button>
      </> : <p className="text-slate-300">이 기본 앱의 권한은 체험에서 변경할 수 없습니다.</p>}
    </> : apps.map((item) => <button className={tile} key={item.id} onClick={() => onOpen(item.id)}>{item.label}</button>)}
  </section>;
}

export function RecoveryApp({ steps, selected, damage, done, onOpen, onAction }: {
  steps: PhoneRecovery[];
  selected?: string;
  damage: DamageType[];
  done: string[];
  onOpen: (id: string) => void;
  onAction: (id: string) => void;
}) {
  const applicable = steps.filter((step) => damage.includes(step.whenDamage));
  const step = applicable.find((item) => item.id === selected);
  return <section className="grid gap-3">
    <h2 className={heading}>모의 대응 서비스</h2>
    {step ? <article className="grid gap-2 rounded-xl bg-slate-900 p-4">
      <h3 className="font-bold">{step.title}</h3>
      <p>{step.description}</p>
      {done.includes(step.id) ? <p role="status" className="text-cyan-300">{step.completedLabel}</p>
        : <button className={touchButton + " border border-cyan-700 text-cyan-200"}
          onClick={() => onAction(step.id)}>{step.confirmLabel}</button>}
    </article> : applicable.length ? applicable.map((item) => <button className={tile} key={item.id} onClick={() => onOpen(item.id)}>
      {item.title}{done.includes(item.id) && " · 확인 완료"}
    </button>) : <p className="text-slate-300">현재 이 서비스에서 확인할 대응 항목이 없습니다.</p>}
  </section>;
}
