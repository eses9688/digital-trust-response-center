import { useState } from "react";
import type { ReadingScene } from "../types/types";
import Screen from "../components/Screen";
import WindowTitleBar from "../components/WindowTitleBar";

const toolClass = "min-h-11 rounded-lg border border-slate-700 px-3 py-2 text-sm hover:border-slate-500 sm:min-h-9";

type Props = {
  scene: ReadingScene;
  blocked: boolean;
  onAdvance: (actionId: string) => void;
  onBack: () => void;
  onClose: () => void;
};

function ReadingSceneView({ scene, blocked, onAdvance, onBack, onClose }: Props) {
  const [showSender, setShowSender] = useState(false);
  return (
    <Screen monitor topBar={<WindowTitleBar title="메일" onBack={onBack} onClose={onClose} />}>
      <div className="flex flex-col gap-4">
        <article className="min-w-0 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-6">
          <h1 className="mb-2 font-bold text-slate-100">{scene.subject}</h1>
          <p className="text-sm text-cyan-400">{scene.sender}</p>
          <p className="mb-3 text-xs text-slate-400">{scene.date}</p>
          {scene.senderAddress && (
            <div className="mb-4">
              <button aria-expanded={showSender} className={toolClass} onClick={() => {
                if (!showSender) onAdvance(`sender:${scene.mailId}`);
                setShowSender(!showSender);
              }}>발신자 주소 보기</button>
              {showSender && <p className="mt-2 break-all text-sm text-slate-300">{scene.senderAddress}</p>}
            </div>
          )}
          <p className="whitespace-pre-line wrap-break-word leading-relaxed text-slate-200">
            {scene.body.map((segment, i) =>
              segment.type === "link" ? (
                <button key={segment.id} onClick={() => onAdvance(segment.id)}
                  className="min-h-11 cursor-pointer text-left text-cyan-300 underline underline-offset-2 sm:min-h-7">
                  {segment.value}
                </button>
              ) : <span key={i}>{segment.value}</span>
            )}
          </p>
        </article>

        <div className="flex flex-wrap gap-2">
          <button className={toolClass} onClick={() => onAdvance("delete")}>메일 삭제</button>
          {scene.reportGoTo && <>
            <button className={toolClass} disabled={blocked} onClick={() => onAdvance("block")}>
              {blocked ? "발신자 차단됨" : "발신자 차단"}
            </button>
            <button className={toolClass} onClick={() => onAdvance("open-report")}>모의 신고</button>
          </>}
          {scene.finishGoTo && (
            <button className={toolClass} onClick={() => onAdvance("finish-unreported")}>체험 마치기</button>
          )}
        </div>
      </div>
    </Screen>
  );
}

export default ReadingSceneView;
