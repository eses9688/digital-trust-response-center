import { useState } from "react";
import type { DTRCScene } from "../types/types";
import { damageLabels } from "../engine/types";
import type { DamageType } from "../engine/types";
import Screen from "../components/Screen";
import Button from "../components/Button";

type Props = {
  scene: DTRCScene;
  damage: DamageType[];
  onAdvance: (actionId: string) => void;
};

function DTRCSceneView({ scene, onAdvance, damage }: Props) {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <Screen>
      <div className="flex flex-col gap-6">
        <p className="text-cyan-400 text-sm tracking-widest">
          Digital Trust Response Center
        </p>
        <div className="border-t border-slate-800" />
        <p className="text-slate-100 font-bold">{scene.intro}</p>
        <div className="flex flex-col gap-2">
          {scene.incidentTypes.map((type, index) => (
            <button
              key={type.label}
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
              className={`text-left px-5 py-3 rounded-lg border transition-all cursor-pointer ${
                selected === index
                  ? "bg-cyan-950/40 border-cyan-600 text-cyan-300"
                  : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600"
              }`}
            >
              <p>
                {selected === index ? "☑ " : "☐ "}
                {type.label}
              </p>
              <p className="text-slate-500 text-xs mt-1">{type.description}</p>
            </button>
          ))}
        </div>

        {damage.length > 0 && (
          <div>
            <p className="text-slate-400 text-sm mb-2">피해 내용</p>
            <div className="flex flex-col gap-1">
              {damage.map((type) => (
                <p key={type} className="text-slate-300 text-sm">
                  ☑ {damageLabels[type]}
                </p>
              ))}
            </div>
          </div>
        )}

        <Button
          className="self-center"
          onClick={() => selected !== null && onAdvance(`report:${selected}`)}
        >
          모의 신고 제출
        </Button>
        <Button variant="ghost" onClick={() => onAdvance("finish-unreported")}>
          신고 없이 체험 마치기
        </Button>
        {scene.backGoTo && <Button variant="ghost" onClick={() => onAdvance("back")}>신고하지 않고 돌아가기</Button>}
      </div>
    </Screen>
  );
}

export default DTRCSceneView;
