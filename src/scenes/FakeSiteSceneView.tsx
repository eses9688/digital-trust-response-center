import type { FakeSiteScene } from "../types/types";
import Screen from "../components/Screen";
import Button from "../components/Button";

function FakeSiteSceneView({ scene, onAdvance }: {
  scene: FakeSiteScene;
  onAdvance: (actionId: string) => void;
}) {
  return (
    <Screen>
      <div className="flex flex-col gap-5">
        <p className="break-all text-xs text-amber-400">{scene.domain}</p>
        <h1 className="text-lg font-bold text-slate-100">{scene.headline}</h1>
        <p className="text-sm text-slate-300">가상 프로필의 예시 정보가 표시됩니다. 제출은 체험 안에서만 진행됩니다.</p>
        <dl className="space-y-3 rounded-xl border border-slate-800 bg-slate-900 p-4">
          {scene.fields.map((field) => (
            <div key={field.label}>
              <dt className="text-sm text-slate-400">{field.label}</dt>
              <dd className="break-words text-slate-200">{field.sample}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-3">
          <Button variant="ghost" onClick={() => onAdvance("back")}>{scene.backLabel ?? "뒤로가기"}</Button>
          <Button onClick={() => onAdvance(scene.submitActionId)}>{scene.submitLabel ?? "모의 정보 제출"}</Button>
        </div>
      </div>
    </Screen>
  );
}

export default FakeSiteSceneView;
