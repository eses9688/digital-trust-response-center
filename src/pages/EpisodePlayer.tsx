import { useEffect, useReducer, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getEpisodeEntry } from "../data/episodeCatalog";
import { advance, evaluateActions, makeCompletedRun, makeInitialState, resolveEnding } from "../engine/gameEngine";
import type { Episode } from "../types/types";
import DesktopSceneView from "../scenes/DesktopSceneView";
import InboxSceneView from "../scenes/InboxSceneView";
import ReadingSceneView from "../scenes/ReadingSceneView";
import FakeSiteSceneView from "../scenes/FakeSiteSceneView";
import DamageSceneView from "../scenes/DamageSceneView";
import DTRCSceneView from "../scenes/DTRCSceneView";
import SummarySceneView from "../scenes/SummarySceneView";
import ChoiceSceneView from "../scenes/ChoiceSceneView";
import QuizSceneView from "../scenes/QuizSceneView";
import ResponseSceneView from "../scenes/ResponseSceneView";
import InstallSceneView from "../scenes/InstallSceneView";
import BrowserSceneView from "../scenes/BrowserSceneView";
import Screen from "../components/Screen";
import PhoneSceneView from "../phone/PhoneSceneView";

function EpisodeRun({ episode, episodeNumber, onRetry }: {
  episode: Episode;
  episodeNumber: number;
  onRetry: () => void;
}) {
  const navigate = useNavigate();
  const [runId] = useState(() => Array.from(window.crypto.getRandomValues(new Uint32Array(4)),
    (part) => part.toString(16).padStart(8, "0")).join(""));
  const [startedAt] = useState(() => performance.now());
  const [session, dispatch] = useReducer(
    (current: { run: ReturnType<typeof makeInitialState>; durationMs: number },
      event: { actionId: string; durationMs: number }) => {
      const run = advance(episode, current.run, event.actionId);
      return run === current.run ? current : { run, durationMs: event.durationMs };
    },
    episode,
    (selected) => ({ run: makeInitialState(selected), durationMs: 0 }),
  );
  const [showIntro, setShowIntro] = useState(true);
  const [notificationShown, setNotificationShown] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowIntro(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  const { run } = session;
  const scene = episode.scenes.find((item) => item.id === run.sceneId);

  function handleAdvance(actionId: string) {
    dispatch({ actionId, durationMs: Math.round(performance.now() - startedAt) });
  }

  function closeToHub() {
    handleAdvance("close-window");
  }

  function abandon() {
    if (window.confirm("체험을 중단하면 이번 회차는 기록되지 않습니다. 나갈까요?")) navigate("/dashboard");
  }

  if (showIntro) {
    return (
      <Screen>
        <div className="flex flex-col items-center justify-center min-h-[70vh] text-center gap-3">
          <p className="text-cyan-400 text-sm">Episode {String(episodeNumber).padStart(2, "0")}</p>
          <h1 className="text-slate-100 font-bold text-2xl">{episode.title}</h1>
          <p className="text-slate-300">{episode.introNotice ?? "체험을 시작합니다."}</p>
        </div>
      </Screen>
    );
  }

  if (!scene) {
    return <Screen><p>씬을 찾을 수 없습니다.</p><button onClick={() => navigate("/dashboard")}>에피소드 선택</button></Screen>;
  }

  if (scene.kind === "ending") {
    const ending = resolveEnding(run.state, episode.endings);
    const completed = makeCompletedRun(episode, run, runId, session.durationMs);
    if (!ending || !completed) {
      return <Screen><p>결과를 표시할 수 없습니다.</p><button onClick={onRetry}>다시 체험하기</button></Screen>;
    }
    return <SummarySceneView episode={episode} ending={ending} run={completed}
      feedback={evaluateActions(episode, run)} onRetry={onRetry} />;
  }

  const props = { onAdvance: handleAdvance };
  let sceneElement;
  switch (scene.kind) {
    case "desktop":
      sceneElement = <DesktopSceneView {...props} key={scene.id} scene={scene}
        notificationVisible={!notificationShown} onNotificationShown={() => setNotificationShown(true)} />;
      break;
    case "inbox":
      sceneElement = <InboxSceneView {...props} key={scene.id} scene={scene} mailState={run.state.episode} onClose={closeToHub} />;
      break;
    case "reading":
      sceneElement = <ReadingSceneView {...props} key={scene.id} scene={scene} onClose={closeToHub}
        blocked={run.state.episode[`mail-blocked:${scene.mailId}`] === true}
        onBack={() => handleAdvance("back")} />;
      break;
    case "fakesite":
      sceneElement = <FakeSiteSceneView {...props} key={scene.id} scene={scene} />;
      break;
    case "damage":
      sceneElement = <DamageSceneView {...props} key={scene.id} scene={scene} />;
      break;
    case "dtrc":
      sceneElement = <DTRCSceneView {...props} key={scene.id} scene={scene} damage={run.state.damage} />;
      break;
    case "choice":
      sceneElement = <ChoiceSceneView {...props} key={scene.id} scene={scene} />;
      break;
    case "quiz":
      sceneElement = <QuizSceneView {...props} key={scene.id} scene={scene} />;
      break;
    case "response":
      sceneElement = <ResponseSceneView {...props} key={scene.id} scene={scene}
        damage={run.state.damage}
        doneIds={run.state.recovery}
        requiredIds={run.state.damage.flatMap((type) => episode.recoveryRequirements[type] ?? [])} />;
      break;
    case "install":
      sceneElement = <InstallSceneView {...props} key={scene.id} scene={scene} />;
      break;
    case "browser":
    case "phone":
      break;
  }

  return (
    <>
      {sceneElement}
      {episode.scenes.flatMap((browser) => browser.kind === "browser" ? [
        <div key={browser.id} hidden={scene.id !== browser.id}>
          <BrowserSceneView {...props} scene={browser} onClose={closeToHub} actions={run.actions} />
        </div>,
      ] : [])}
      {episode.scenes.flatMap((phone) => phone.kind === "phone" ? [
        <div key={phone.id} hidden={scene.id !== phone.id}>
          <PhoneSceneView {...props} scene={phone} state={run.state.episode} damage={run.state.damage}
            recovery={run.state.recovery} actions={run.actions} elapsedTime={run.elapsedTime}
            visible={scene.id === phone.id} onExit={abandon} />
        </div>,
      ] : [])}
      {scene.kind !== "phone" && (
        <button className="fixed bottom-4 right-4 z-20 rounded-lg bg-slate-900 px-3 py-2 text-sm text-slate-300"
          onClick={abandon}>체험 중단</button>
      )}
    </>
  );
}

function EpisodePlayer() {
  const navigate = useNavigate();
  const { episodeId } = useParams();
  const [attempt, setAttempt] = useState(0);
  const entry = getEpisodeEntry(episodeId ?? "");
  if (!entry?.episode) {
    return <Screen>
      <p className="mb-4">{entry ? "준비 중인 에피소드입니다." : "존재하지 않는 에피소드입니다."}</p>
      <button onClick={() => navigate("/dashboard")}>에피소드 선택으로 돌아가기</button>
    </Screen>;
  }
  return <EpisodeRun key={`${entry.id}:${attempt}`} episode={entry.episode}
    episodeNumber={entry.episodeNumber} onRetry={() => setAttempt((value) => value + 1)} />;
}

export default EpisodePlayer;
