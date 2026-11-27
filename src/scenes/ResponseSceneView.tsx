import { useState } from "react";
import type { DamageType } from "../engine/types";
import type { ResponseScene } from "../types/types";
import Screen from "../components/Screen";
import Button from "../components/Button";

type Props = {
  scene: ResponseScene;
  damage: DamageType[];
  doneIds: string[];
  requiredIds: string[];
  onAdvance: (actionId: string) => void;
};

function ResponseSceneView({ scene, damage, onAdvance, doneIds, requiredIds }: Props) {
  const [openId, setOpenId] = useState<string | null>(null);
  const actions = scene.actions.filter((action) => !action.whenDamage || damage.includes(action.whenDamage));
  const openAction = actions.find((action) => action.id === openId);
  const simulation = openAction?.simulation;
  const allDone = actions.every(({ id }) => doneIds.includes(id));

  if (openAction && simulation) {
    const done = doneIds.includes(openAction.id);
    return (
      <Screen>
        <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-cyan-300">모의 서비스 · 외부 연결 없음</p>
          <h1 className="text-lg font-bold">{simulation.title}</h1>
          <p>{simulation.description}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" onClick={() => setOpenId(null)}>대응 목록으로</Button>
            {!done && <Button onClick={() => onAdvance(openAction.id)}>{simulation.confirmLabel}</Button>}
          </div>
          {done && <p role="status" className="text-cyan-300">{simulation.completedLabel}</p>}
        </section>
      </Screen>
    );
  }

  return (
    <Screen>
      <div className="flex flex-col gap-6">
        <h1 className="text-lg font-bold text-slate-100">피해 이후 대응</h1>
        <div className="flex flex-col gap-3">
          {actions.map((action) => {
            const done = doneIds.includes(action.id);
            return (
              <button key={action.id}
                onClick={() => action.simulation ? setOpenId(action.id) : onAdvance(action.id)}
                disabled={done}
                className={`rounded-lg border px-4 py-3 text-left transition-all ${
                  done ? "border-cyan-700 bg-cyan-950/40 text-cyan-300"
                    : "border-slate-800 bg-slate-900 text-slate-200 hover:border-slate-600"
                }`}>
                <span className="block">{done ? "✔ " : ""}{action.label}</span>
                {scene.finishGoTo && <span className="mt-1 block text-xs text-slate-400">
                  {requiredIds.includes(action.id) ? "이번 피해에 필요한 조치" : "보조 조치"}
                </span>}
              </button>
            );
          })}
        </div>
        {(allDone || scene.finishGoTo) && (
          <Button variant={scene.finishGoTo ? "ghost" : "primary"} onClick={() => onAdvance("complete-response")}>
            {scene.finishGoTo ? "모의 신고 화면 열기" : "계속하기"}
          </Button>
        )}
        {scene.finishGoTo && (
          <Button onClick={() => onAdvance("finish-unreported")}>신고 없이 체험 마치기</Button>
        )}
      </div>
    </Screen>
  );
}

export default ResponseSceneView;
