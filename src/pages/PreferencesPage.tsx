import { Link } from "react-router-dom";
import { DtrcHeader } from "../components/DtrcUi";
import { playEffect } from "../components/sound";
import { updatePreferences, usePreferences } from "../storage/preferences";

const volumeControls = [
  ["masterVolume", "전체 음량"],
  ["effectsVolume", "효과음 음량"],
  ["voiceVolume", "음성 음량"],
] as const;

function PreferencesPage() {
  const preferences = usePreferences();
  return <div className="dtrc-outer">
    <DtrcHeader />
    <main className="dtrc-catalog">
      <Link className="dtrc-back" to="/dashboard">‹ 에피소드 선택</Link>
      <div className="dtrc-catalog-top"><div><h1>환경설정</h1>
        <p className="dtrc-muted">이 브라우저에서 사용하는 소리와 표시를 조정합니다.</p></div></div>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="dtrc-panel grid gap-4">
          <h2 className="text-xl font-bold">소리</h2>
          <label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={preferences.muted}
            onChange={({ target }) => updatePreferences({ muted: target.checked })} />음소거</label>
          {volumeControls.map(([id, label]) => <label key={id} className="grid gap-2">
            <span className="flex justify-between">{label}<span>{Math.round(preferences[id] * 100)}%</span></span>
            <input className="min-h-10 w-full accent-cyan-400" type="range" min="0" max="100" value={Math.round(preferences[id] * 100)}
              onChange={({ target }) => updatePreferences({ [id]: target.valueAsNumber / 100 })} />
          </label>)}
          <button className="dtrc-button dtrc-secondary justify-self-start disabled:opacity-50" disabled={preferences.muted}
            onClick={() => void playEffect("message")}>효과음 미리 듣기</button>
        </section>
        <section className="dtrc-panel grid content-start gap-3">
          <h2 className="text-xl font-bold">표시</h2>
          <label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={preferences.reduceMotion}
            onChange={({ target }) => updatePreferences({ reduceMotion: target.checked })} />애니메이션 최소화</label>
          <label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={preferences.captions}
            onChange={({ target }) => updatePreferences({ captions: target.checked })} />재생 가능한 미디어에 자막 표시</label>
          <p className="dtrc-muted text-sm">음성이나 영상이 없는 장면은 읽을 수 있는 텍스트를 표시합니다.</p>
        </section>
      </div>
    </main>
  </div>;
}

export default PreferencesPage;
