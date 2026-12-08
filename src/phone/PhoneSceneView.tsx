import { useReducer, useRef, useState } from "react";
import { callActive, messengerRead, smsDeleted, smsRead, transferReady } from "../engine/phoneActions";
import type { DamageType, EpisodeState, UserAction } from "../engine/types";
import BrowserSceneView from "../scenes/BrowserSceneView";
import type { BrowserControls } from "../scenes/BrowserSceneView";
import type { FeedPost, MessengerThread, PhoneAppId, PhoneMessage, PhoneNotification, PhoneScene } from "../types/types";
import { ContactsApp } from "./ContactsApp";
import { MessagesApp } from "./MessagesApp";
import { MessengerApp } from "./MessengerApp";
import { AccountSecurityApp } from "./AccountSecurityApp";
import { availableApps, initialNavigation, navigatePhone, notificationReady } from "./navigation";
import { CallApp } from "./CallApp";
import { FeedApp } from "./FeedApp";
import { FinanceApp } from "./FinanceApp";
import { DeviceIcon } from "../components/DeviceIcon";
import { PhoneShell, touchButton } from "./PhoneShell";
import { AppStore, DeliveryApp, InstalledApp, RecoveryApp, SettingsApp } from "./PhoneServiceApps";

const phoneApps: Record<PhoneAppId, string> = {
  feed: "SNS 피드", calls: "전화", finance: "가상 금융", messenger: "메신저", account: "계정 보안",
  messages: "메시지", browser: "브라우저", contacts: "연락처", delivery: "배송",
  store: "앱 스토어", settings: "설정", installed: "앱", recovery: "피해 대응",
};

export default function PhoneSceneView({ scene, state, damage, recovery, actions, elapsedTime, visible, onAdvance, onExit }: {
  scene: PhoneScene;
  state: EpisodeState;
  damage: DamageType[];
  recovery: string[];
  actions: UserAction[];
  elapsedTime: number;
  visible: boolean;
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
  const thread = scene.messenger?.find((item) => item.id === nav.pages.messenger.at(-1));
  const actionIds = actions.map(({ actionId }) => actionId);
  const post = scene.feed?.find(({ id }) => id === nav.pages.feed.at(-1));
  const callTarget = nav.pages.calls.at(-1);
  const financePage = nav.pages.finance.at(-1);
  const notifications = (scene.notifications ?? []).filter((notice) => {
    const { id, target, afterAction } = notice;
    if (openedNotifications.includes(id) || !apps.includes(target.app)) return false;
    if (!notificationReady(notice, state, elapsedTime, actionIds)) return false;
    if (target.app === "messenger") return !state[messengerRead(target.threadId)] || Boolean(afterAction);
    return target.app !== "messages" || (messages.some((item) => item.id === target.messageId)
      && (!state[smsRead(target.messageId)] || Boolean(afterAction)));
  });

  function openMessage(id: string) {
    onAdvance(`sms-open:${id}`);
    dispatch({ type: "detail", app: "messages", id });
  }

  function openPost(id: string) {
    onAdvance(`feed-open:${id}`);
    dispatch({ type: "detail", app: "feed", id });
  }

  function openPostLink(item: FeedPost) {
    if (!item.link) return;
    onAdvance(`feed-link:${item.id}`);
    onAdvance(`page:${item.link.pageId}`);
    browser.current?.openLinkedPage(item.link.pageId);
    dispatch({ type: "open", app: "browser" });
  }

  function openThread(id: string) {
    onAdvance(`dm-open:${id}`);
    dispatch({ type: "detail", app: "messenger", id });
  }

  function openThreadLink(item: MessengerThread) {
    if (!item.link) return;
    onAdvance(`dm-link:${item.id}`);
    browser.current?.openLinkedPage(item.link.pageId);
    dispatch({ type: "open", app: "browser" });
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
    else if (target.app === "messenger") openThread(target.threadId);
    else if (target.app === "contacts" && target.contactId) openContact(target.contactId);
    else if (target.app === "calls") openCallHistory();
    else if (target.app === "finance") openFinance(target.page ?? "history");
    else {
      if (target.app === "browser" && target.pageId) {
        onAdvance(`page:${target.pageId}`);
        browser.current?.openLinkedPage(target.pageId);
      }
      openApp(target.app);
    }
  }

  function openCallHistory() {
    onAdvance("call-history");
    dispatch({ type: "detail", app: "calls", id: "history" });
  }

  function openFinance(id: string) {
    onAdvance(id === "transfer" ? "finance-prepare" : `finance-${id}`);
    dispatch({ type: "detail", app: "finance", id });
  }

  function openApp(app: PhoneAppId) {
    if (app === "installed" && scene.installable) onAdvance(`app-launch:${scene.installable.id}`);
    dispatch({ type: "open", app });
  }

  function appLabel(app: PhoneAppId) {
    if (app === "installed") return scene.installable?.name ?? phoneApps.installed;
    if (app === "delivery") return scene.delivery?.name ?? phoneApps.delivery;
    if (app === "browser") return scene.browser?.appName ?? phoneApps.browser;
    return phoneApps[app];
  }

  function appButtons(items: PhoneAppId[]) {
    return <div className="grid grid-cols-3 gap-3">
      {items.map((app) => {
        const unread = app === "messages" ? messages.filter(({ id }) => !state[smsRead(id)]).length
          : app === "messenger" ? scene.messenger?.filter(({ id }) => !state[messengerRead(id)]).length ?? 0 : 0;
        return <button key={app} onClick={() => openApp(app)} className="device-icon-button"
          aria-label={appLabel(app)} aria-description={unread ? '읽지 않음 ' + unread + '건' : undefined}>
          <span className="device-icon-tile" data-app={app} aria-hidden="true">
            <DeviceIcon name={app} />
            {unread > 0 && <span className="device-badge">{unread}</span>}
          </span>
          <span>{appLabel(app)}</span>
        </button>;
      })}
    </div>;
  }

  return <PhoneShell time={scene.time} screen={screen} title={screen === "browser" ? appLabel("browser") : undefined} onExit={onExit}
    onFinish={screen === "home" ? () => onAdvance("finish-unreported") : undefined}
    onReport={screen === "home" && (scene.finance || scene.browser?.appName) && scene.reportGoTo
      ? () => onAdvance("phone-report") : undefined}
    onHome={() => dispatch({ type: "home" })}
    onRecent={() => dispatch({ type: "recent" })}
    onBack={() => {
      if (screen === "finance" && financePage === "transfer" && state[transferReady]) onAdvance("finance-cancel");
      if (nav.active !== "browser" || !browser.current?.back()) dispatch({ type: "back" });
    }}>
    {screen === "home" && <div className="grid gap-5">
      <time className="device-clock">{scene.time}</time>
      {appButtons(apps)}
      {notifications.length > 0 && <section aria-label="알림" className="grid gap-2">
        <h2 className="font-bold">알림</h2>
        {notifications.map((item) => <button key={item.id} onClick={() => openNotification(item)}
          className={touchButton + " border border-slate-800 bg-slate-900 text-left"}>
          <span className="block font-bold">{item.title}</span>
          <span className="text-slate-300">{item.description}</span>
        </button>)}
      </section>}
    </div>}
    {nav.active === "recent" && (nav.openApps.length ? appButtons(nav.openApps.filter((app) => apps.includes(app)))
      : <p className="text-slate-400">최근 사용한 앱이 없습니다.</p>)}
    {visible && screen === "calls" && scene.calls && <CallApp call={scene.calls} state={state} actions={actions}
      saved={scene.contacts?.find(({ id }) => callTarget === `saved:${id}`)} history={callTarget === "history"}
      onAction={onAdvance} onHistory={openCallHistory} onClose={() => dispatch({ type: "back" })} />}
    {screen === "finance" && scene.finance && <FinanceApp data={scene.finance} state={state}
      selected={financePage} responded={recovery.includes("finance-response")} onOpen={openFinance}
      onBack={() => dispatch({ type: "back" })} onAction={onAdvance} />}
    {scene.feed && <div hidden={screen !== "feed"}>
      <FeedApp key={post?.id ?? "feed"} posts={scene.feed} current={post} state={state} actions={actions}
        active={visible && screen === "feed"} canReport={Boolean(scene.reportGoTo)}
        onOpen={openPost} onLink={openPostLink} onAction={onAdvance}
        onList={() => dispatch({ type: "list", app: "feed" })} />
    </div>}
    {scene.messenger && <div hidden={nav.active !== "messenger"}>
      <MessengerApp key={thread?.id ?? "list"} threads={scene.messenger} thread={thread} state={state}
        actions={actions} canReport={Boolean(scene.reportGoTo)} onOpen={openThread} onLink={openThreadLink}
        onList={() => dispatch({ type: "list", app: "messenger" })} onAction={onAdvance} />
    </div>}
    {screen === "account" && scene.account && <AccountSecurityApp account={scene.account} state={state}
      actions={actions} selected={nav.pages.account.at(-1)} onAction={onAdvance} onOpen={(id) => {
        if (id === "activity") onAdvance("account-activity");
        dispatch({ type: "detail", app: "account", id });
      }} />}
    {scene.messages && <div hidden={nav.active !== "messages"}>
      <MessagesApp key={message?.id ?? "list"} messages={messages} current={message} state={state}
        canReport={Boolean(scene.reportGoTo)} onOpen={openMessage} onLink={openLink} onAction={onAdvance}
        onList={() => dispatch({ type: "list", app: "messages" })} />
    </div>}
    {scene.browser && <div hidden={nav.active !== "browser"}>
      <BrowserSceneView embedded mediaActive={visible && screen === "browser"} ref={browser} scene={scene.browser} episodeState={state} onAdvance={onAdvance} actions={actions}
        onClose={() => dispatch({ type: "home" })} />
    </div>}
    {scene.contacts && <div hidden={nav.active !== "contacts"}>
      <ContactsApp contacts={scene.contacts} current={contact} onOpen={openContact}
        verified={actions.some((action) => action.actionId === `contact-verify:${contact?.id}`)}
        onVerify={(id) => {
          if (contact?.verification?.call && state[callActive]) onAdvance("call-end");
          onAdvance(`contact-verify:${id}`);
          if (contact?.verification?.call) dispatch({ type: "detail", app: "calls", id: `saved:${id}` });
        }}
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
        id, label: id === "installed" ? scene.installable?.name ?? "앱" : phoneApps[id],
      }))}
      selected={nav.pages.settings.at(-1)} onOpen={(id) => dispatch({ type: "detail", app: "settings", id })}
      onAction={onAdvance} />}
    {screen === "installed" && scene.installable && <InstalledApp app={scene.installable} state={state} onAction={onAdvance} />}
    {screen === "recovery" && scene.recovery && <RecoveryApp steps={scene.recovery}
      selected={nav.pages.recovery.at(-1)} damage={damage} done={recovery} onAction={onAdvance}
      onOpen={(id) => dispatch({ type: "detail", app: "recovery", id })} />}
  </PhoneShell>;
}
