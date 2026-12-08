import type { ReactNode } from "react";
import { DeviceIcon } from "../components/DeviceIcon";
import type { PhoneScreen } from "./navigation";

const titles: Record<PhoneScreen, string> = {
  feed: "SNS 피드", home: "스마트폰 홈", recent: "최근 사용한 앱",
  messages: "메시지", browser: "브라우저", contacts: "연락처", delivery: "배송",
  messenger: "메신저", account: "계정 보안", calls: "전화", finance: "가상 금융",
  store: "앱 스토어", settings: "설정", installed: "앱", recovery: "피해 대응",
};

export const touchButton = "min-h-11 rounded-lg px-3 py-2 text-sm hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-cyan-300";

export function PhoneShell({ time, screen, title, children, onBack, onHome, onRecent, onExit, onFinish, onReport }: {
  time: string;
  screen: PhoneScreen;
  title?: string;
  children: ReactNode;
  onBack: () => void;
  onHome: () => void;
  onRecent: () => void;
  onExit: () => void;
  onFinish?: () => void;
  onReport?: () => void;
}) {
  return (
    <div className="device-stage">
      <div className="device-session">
        <div className="device-controls" aria-label="체험 메뉴">
          {onReport && <button onClick={onReport}>모의 신고</button>}
          {onFinish && <button onClick={onFinish}>신고 없이 체험 마치기</button>}
          <button onClick={onExit}>체험 중단</button>
        </div>
        <section aria-label="가상 스마트폰" className="device-phone" data-screen={screen}>
          <div className="device-status">
            <time>{time}</time>
            <span aria-label="네트워크 5G, 배터리 86퍼센트">5G <span className="device-battery" aria-hidden /> 86%</span>
          </div>
          <header className={screen === "home" ? "sr-only" : "device-app-title"}>
            <h1>{title ?? titles[screen]}</h1>
          </header>
          <main className="device-phone-content">{children}</main>
          <nav aria-label="가상 스마트폰 내비게이션" className="device-nav">
            <button onClick={onBack} aria-label="뒤로가기"><DeviceIcon name="back" /></button>
            <button onClick={onHome} aria-label="홈"><DeviceIcon name="home" /></button>
            <button onClick={onRecent} aria-label="최근 앱"><DeviceIcon name="recent" /></button>
          </nav>
        </section>
      </div>
    </div>
  );
}
