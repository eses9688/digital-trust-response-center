import { DeviceIcon } from "./DeviceIcon";

type Props = { title: string; onBack?: () => void; onClose: () => void };

function WindowTitleBar({ title, onBack, onClose }: Props) {
  return <>
    <div className="flex min-w-0 items-center gap-2 text-sm font-semibold text-slate-100">
      <span className="block size-5 shrink-0 text-cyan-300"><DeviceIcon name={title === "브라우저" ? "browser" : "mail"} /></span>
      <span className="truncate">{title}</span>
    </div>
    <div className="flex shrink-0 gap-1 text-sm text-slate-300">
      {onBack && <button onClick={onBack} className="min-h-11 rounded-md px-2 hover:bg-slate-700">‹ 뒤로</button>}
      <button onClick={onClose} className="min-h-11 rounded-md px-2 hover:bg-slate-700">✕ 닫기</button>
    </div>
  </>;
}

export default WindowTitleBar;
