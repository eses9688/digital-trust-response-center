import { useEffect, useState } from "react";
import type { DesktopScene } from "../types/types";
import { DeviceIcon } from "../components/DeviceIcon";
import Screen from "../components/Screen";

type Props = {
  scene: DesktopScene;
  onAdvance: (actionId: string) => void;
  notificationVisible: boolean;
  onNotificationShown: () => void;
};

function DesktopSceneView({ scene, onAdvance, notificationVisible, onNotificationShown }: Props) {
  const [bannerVisible, setBannerVisible] = useState(false);

  useEffect(() => {
    if (!notificationVisible) return;
    const timer = setTimeout(() => {
      setBannerVisible(true);
      onNotificationShown();
    }, 900);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notificationVisible]);

  return <Screen monitor desktop>
    <div className="device-wallpaper">
      <div className="relative flex-1 min-h-0 overflow-auto p-3 sm:p-5">
        <div className="flex flex-wrap gap-4 text-slate-100">
          {scene.apps.map((app) => (
            <button key={app.id} onClick={() => onAdvance(app.id)} className="device-icon-button">
              <span className="device-icon-tile"><DeviceIcon name={app.id === "open-mail" ? "mail" : "browser"} /></span>
              <span>{app.label}</span>
            </button>
          ))}
        </div>
        {bannerVisible && <button onClick={() => onAdvance("open-notification")}
          className="relative mt-4 max-w-full rounded-xl border border-slate-500 bg-slate-900/95 px-4 py-3 text-left text-sm text-white shadow-xl sm:absolute sm:right-5 sm:bottom-5">
          {scene.notificationText}
        </button>}
      </div>
      <nav className="device-taskbar" aria-label="가상 PC 작업 표시줄">
        {scene.apps.map((app) => (
          <button key={app.id} onClick={() => onAdvance(app.id)} aria-label={app.label + " 열기"}>{app.label}</button>
        ))}
        {scene.finishGoTo && <button onClick={() => onAdvance("finish-unreported")}>체험 마치기</button>}
        <time dateTime="15:42">15:42</time>
      </nav>
    </div>
  </Screen>;
}

export default DesktopSceneView;
