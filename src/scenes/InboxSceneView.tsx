import type { EpisodeState } from "../engine/types";
import type { InboxScene } from "../types/types";
import Screen from "../components/Screen";
import WindowTitleBar from "../components/WindowTitleBar";

type Props = {
  scene: InboxScene;
  mailState: EpisodeState;
  onAdvance: (actionId: string) => void;
  onClose: () => void;
};

function InboxSceneView({ scene, mailState, onAdvance, onClose }: Props) {
  const emails = scene.emails.filter(({ id }) => !mailState[`mail-deleted:${id}`]);
  return (
    <Screen monitor topBar={<WindowTitleBar title="메일" onClose={onClose} />}>
      <h1 className="mb-3 text-lg font-bold text-slate-100">받은편지함</h1>
      {emails.length === 0 && <p className="text-slate-400">남은 메일이 없습니다.</p>}
      <div className="flex flex-col border-t border-slate-800">
        {emails.map((email) => {
          const read = mailState[`mail-read:${email.id}`];
          return (
            <button key={email.id} onClick={() => onAdvance(email.id)}
              className="min-w-0 cursor-pointer border-b border-slate-800 px-2 py-3 text-left hover:bg-slate-900">
              <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                <span className={read ? "text-slate-300" : "font-bold text-slate-100"}>{email.sender}</span>
                <span className="text-xs text-slate-400">{email.date ?? "방금 전"}</span>
              </span>
              <span className="block text-sm text-slate-200">{email.subject}</span>
              <span className="block truncate text-xs text-slate-400">{email.preview}</span>
              <span className={read ? "text-xs text-slate-400" : "text-xs text-cyan-300"}>{read ? "읽음" : "읽지 않음"}</span>
              {mailState[`mail-blocked:${email.id}`] && <span className="ml-2 text-xs text-slate-400">발신자 차단됨</span>}
            </button>
          );
        })}
      </div>
    </Screen>
  );
}

export default InboxSceneView;
