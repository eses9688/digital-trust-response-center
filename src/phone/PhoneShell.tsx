import type { ReactNode } from "react";
import type { PhoneScreen } from "./navigation";

const titles: Record<PhoneScreen, string> = {
  feed: "SNS 피드", home: "스마트폰 홈", recent: "최근 사용한 앱",
  messages: "메시지", browser: "브라우저", contacts: "연락처", delivery: "배송",
  messenger: "메신저", account: "계정 보안", calls: "전화", finance: "가상 금융",
  store: "앱 스토어", settings: "설정", installed: "앱", recovery: "피해 대응",
};

export const touchButton = "min-h-11 rounded-lg px-3 py-2 text-sm hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-cyan-300";

export function PhoneShell({ time, screen, children, onBack, onHome, onRecent, onExit }: {
  time: string;
  screen: PhoneScreen;
  children: ReactNode;
  onBack: () => void;
  onHome: () => void;
  onRecent: () => void;
  onExit: () => void;
}) {
  return (
    <div className="flex min-h-dvh justify-center bg-slate-950 text-slate-100 sm:items-center sm:p-6">
      <section aria-label="가상 스마트폰"
        className="flex h-dvh w-full min-w-0 flex-col bg-slate-950 sm:h-[min(820px,calc(100dvh-3rem))] sm:max-w-[420px] sm:overflow-hidden sm:rounded-[2rem] sm:border-8 sm:border-slate-800">
        <div className="flex shrink-0 justify-between px-5 pt-3 pb-1 text-xs text-slate-300">
          <time>{time}</time>
          <span aria-label="네트워크 5G, 배터리 86퍼센트">5G <span aria-hidden>▰</span> 86%</span>
        </div>
        <header className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-800 px-4">
          <h1 className="font-bold">{titles[screen]}</h1>
          <button className={touchButton + " text-slate-400"} onClick={onExit}>체험 중단</button>
        </header>
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto px-4 py-4">{children}</main>
        <nav aria-label="가상 스마트폰 내비게이션"
          className="grid shrink-0 grid-cols-3 gap-1 border-t border-slate-800 bg-slate-900 px-2 py-1 pb-[max(.25rem,env(safe-area-inset-bottom))]">
          <button className={touchButton} onClick={onBack}>뒤로가기</button>
          <button className={touchButton} onClick={onHome}>홈</button>
          <button className={touchButton} onClick={onRecent}>최근 앱</button>
        </nav>
      </section>
    </div>
  );
}
