import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  monitor?: boolean;
  desktop?: boolean;
  topBar?: ReactNode;
  overlay?: ReactNode;
};

function Screen({ children, monitor, desktop, topBar, overlay }: Props) {
  if (monitor) {
    return (
      <div className="device-monitor-stage min-h-screen bg-slate-950 text-slate-200 flex flex-col items-center justify-center px-3 pt-5 pb-20 gap-2 sm:px-6 sm:py-10">
        <div className="device-monitor relative w-full max-w-5xl h-[70dvh] min-h-72 rounded-2xl border-[6px] sm:h-auto sm:min-h-0 sm:aspect-video sm:border-[10px] border-slate-800 bg-slate-950 shadow-2xl shadow-black/50 overflow-hidden flex flex-col">
          {topBar && (
            <div className="flex-shrink-0 bg-slate-950/95 border-b border-slate-800 px-2 sm:px-4 py-1 sm:py-2 flex items-center justify-between">
              {topBar}
            </div>
          )}
          <div className={desktop ? "min-h-0 flex-1" : "min-h-0 flex-1 overflow-y-auto p-3 sm:p-6"}>{children}</div>
          {overlay}
        </div>
        <div className="w-28 h-4 bg-slate-800 rounded-b-lg" />
        <div className="w-44 h-2 bg-slate-900 rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex justify-center">
      <div className="w-full min-w-0 max-w-2xl px-4 pt-8 pb-24 sm:px-6 sm:py-10">{children}</div>
    </div>
  );
}

export default Screen;
