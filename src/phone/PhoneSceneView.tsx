import { useReducer, useRef, useState } from "react";
import { smsDeleted, smsRead } from "../engine/phoneActions";
import type { DamageType, EpisodeState, UserAction } from "../engine/types";
import BrowserSceneView from "../scenes/BrowserSceneView";
import type { BrowserControls } from "../scenes/BrowserSceneView";
import type { PhoneAppId, PhoneMessage, PhoneNotification, PhoneScene } from "../types/types";
import { ContactsApp } from "./ContactsApp";
import { MessagesApp } from "./MessagesApp";
import { availableApps, initialNavigation, navigatePhone } from "./navigation";
import { PhoneShell, touchButton } from "./PhoneShell";
import { AppStore, DeliveryApp, InstalledApp, RecoveryApp, SettingsApp } from "./PhoneServiceApps";

const phoneApps: Record<PhoneAppId, { label: string; icon: string }> = {
  messages: { label: "메시지", icon: "💬" },
  browser: { label: "브라우저", icon: "🌐" },
  contacts: { label: "연락처", icon: "👤" },
  delivery: { label: "배송", icon: "📦" },
  store: { label: "앱 스토어", icon: "🛍️" },
  settings: { label: "설정", icon: "⚙️" },
  installed: { label: "앱", icon: "📲" },
  recovery: { label: "피해 대응", icon: "🛡️" },
};

export default function PhoneSceneView({ scene, state, damage, recovery, actions, onAdvance, onExit }: {
  scene: PhoneScene;
  state: EpisodeState;
  damage: DamageType[];
  recovery: string[];
  actions: UserAction[];
  onAdvance: (id: string) => void;
  onExit: () => void;
}) {
  const [nav, dispatch] = useReducer(navigatePhone, scene, initialNavigation);
  const [openedNotifications, setOpenedNotifications] = useState<string[]>([]);
  const browser = useRef<BrowserControls>(null);
  const apps = availableApps(scene, state);
  const screen = nav.active === "installed" && !apps.includes("installed") ? "home" : nav.active;
  const messages = (scene.messages ?? []).filter((message) => !state[smsDeleted(message.id)]);
  const message = messages.find((item) => item.id === nav.pages.messages.at(-1));
  const contact = scene.contacts?.find((item) => item.id === nav.pages.contacts.at(-1));
  const notifications = (scene.notifications ?? []).filter(({ id, target, afterAction }) => {
    if (openedNotifications.includes(id) || !apps.includes(target.app)) return false;
    if (afterAction && !actions.some((action) => action.actionId === afterAction)) return false;
    return target.app !== "messages" || (messages.some((item) => item.id === target.messageId)
      && (!state[smsRead(target.messageId)] || Boolean(afterAction)));
  });

  function openMessage(id: string) {
    onAdvance(`sms-open:${id}`);
    dispatch({ type: "detail", app: "messages", id });
  }

  function openContact(id: string) {
    onAdvance(`contact:${id}`);
    dispatch({ type: "detail", app: "contacts", id });
  }

  function openLink(item: PhoneMessage) {
    if (!item.link) return;
    onAdvance(`sms-link:${item.id}`);
    browser.current?.openLinkedPage(item.link.pageId);
    dispatch({ type: "open", app: "browser" });
  }

  function openNotification({ id, target }: PhoneNotification) {
    setOpenedNotifications((seen) => [...seen, id]);
    if (target.app === "messages") openMessage(target.messageId);
    else if (target.app === "contacts" && target.contactId) openContact(target.contactId);
    else {
      if (target.app === "browser" && target.pageId) {
        onAdvance(`page:${target.pageId}`);
        browser.current?.openLinkedPage(target.pageId);
      }
      openApp(target.app);
    }
  }

  function openApp(app: PhoneAppId) {
    if (app === "installed" && scene.installable) onAdvance(`app-launch:${scene.installable.id}`);
    dispatch({ type: "open", app });
  }

  function appLabel(app: PhoneAppId) {
    if (app === "installed" && scene.installable) return { label: scene.installable.name, icon: scene.installable.icon };
    if (app === "delivery" && scene.delivery) return { ...phoneApps.delivery, label: scene.delivery.name };
    return phoneApps[app];
  }

  function appButtons(items: PhoneAppId[]) {
    return <div className="grid grid-cols-3 gap-2">
      {items.map((app) => <button key={app} onClick={() => openApp(app)}
        className={touchButton + " grid justify-items-center bg-slate-900 text-center"}>
        <span className="text-2xl" aria-hidden>{appLabel(app).icon}</span>
        <span>{appLabel(app).label}</span>
      </button>)}
    </div>;
  }

  return <PhoneShell time={scene.time} screen={screen} onExit={onExit}
    onHome={() => dispatch({ type: "home" })}
    onRecent={() => dispatch({ type: "recent" })}
    onBack={() => {
      if (nav.active !== "browser" || !browser.current?.back()) dispatch({ type: "back" });
    }}>
    {screen === "home" && <div className="grid gap-5">
      {appButtons(apps)}
      {notifications.length > 0 && <section aria-label="알림" className="grid gap-2">
        <h2 className="font-bold">알림</h2>
        {notifications.map((item) => <button key={item.id} onClick={() => openNotification(item)}
          className={touchButton + " border border-slate-800 bg-slate-900 text-left"}>
          <span className="block font-bold">{item.title}</span>
          <span className="text-slate-300">{item.description}</span>
        </button>)}
      </section>}
      <button className={touchButton + " justify-self-start border border-slate-700"}
        onClick={() => onAdvance("finish-unreported")}>신고 없이 체험 마치기</button>
    </div>}
    {nav.active === "recent" && (nav.openApps.length ? appButtons(nav.openApps.filter((app) => apps.includes(app)))
      : <p className="text-slate-400">최근 사용한 앱이 없습니다.</p>)}
    {scene.messages && <div hidden={nav.active !== "messages"}>
      <MessagesApp key={message?.id ?? "list"} messages={messages} current={message} state={state}
        canReport={Boolean(scene.reportGoTo)} onOpen={openMessage} onLink={openLink} onAction={onAdvance}
        onList={() => dispatch({ type: "list", app: "messages" })} />
    </div>}
    {scene.browser && <div hidden={nav.active !== "browser"}>
      <BrowserSceneView embedded ref={browser} scene={scene.browser} episodeState={state} onAdvance={onAdvance} actions={actions}
        onClose={() => dispatch({ type: "home" })} />
    </div>}
    {scene.contacts && <div hidden={nav.active !== "contacts"}>
      <ContactsApp contacts={scene.contacts} current={contact} onOpen={openContact}
        onList={() => dispatch({ type: "list", app: "contacts" })} />
    </div>}
    {screen === "delivery" && scene.delivery && <DeliveryApp data={scene.delivery}
      selected={nav.pages.delivery.at(-1)} onOpen={(id) => {
        onAdvance(id === "support" ? "delivery-support" : `shipment:${id}`);
        dispatch({ type: "detail", app: "delivery", id });
      }} />}
    {screen === "store" && scene.store && <AppStore data={scene.store}
      selected={nav.pages.store.at(-1)} onOpen={(id) => {
        onAdvance(`store-app:${id}`);
        dispatch({ type: "detail", app: "store", id });
      }} />}
    {screen === "settings" && <SettingsApp state={state} installable={scene.installable}
      apps={apps.filter((id) => id !== "settings").map((id) => ({
        id, label: id === "installed" ? scene.installable?.name ?? "앱" : phoneApps[id].label,
      }))}
      selected={nav.pages.settings.at(-1)} onOpen={(id) => dispatch({ type: "detail", app: "settings", id })}
      onAction={onAdvance} />}
    {screen === "installed" && scene.installable && <InstalledApp app={scene.installable} state={state} onAction={onAdvance} />}
    {screen === "recovery" && scene.recovery && <RecoveryApp steps={scene.recovery}
      selected={nav.pages.recovery.at(-1)} damage={damage} done={recovery} onAction={onAdvance}
      onOpen={(id) => dispatch({ type: "detail", app: "recovery", id })} />}
  </PhoneShell>;
}
