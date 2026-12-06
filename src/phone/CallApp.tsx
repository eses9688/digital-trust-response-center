import { useEffect, useRef, useState } from "react";
import { callActive, callRinging } from "../engine/phoneActions";
import type { EpisodeState, UserAction } from "../engine/types";
import type { CallTranscript, PhoneCall, PhoneContact } from "../types/types";
import { DeviceIcon } from "../components/DeviceIcon";
import { usePreferences } from "../storage/preferences";
import { touchButton } from "./PhoneShell";

function Transcript({ data }: { data: CallTranscript }) {
  const { muted, masterVolume, voiceVolume, captions } = usePreferences();
  const volume = masterVolume * voiceVolume;
  const [showCaptions, setShowCaptions] = useState(false);
  const [mediaFailed, setMediaFailed] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const [playback, setPlayback] = useState<"idle" | "playing" | "paused" | "unavailable">("idle");

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      audio?.pause();
      if (utterance.current) {
        utterance.current = null;
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => { if (audioRef.current) audioRef.current.volume = volume; }, [volume]);

  function toggleSpeech() {
    const speech = window.speechSynthesis;
    if (playback === "playing" || playback === "paused") {
      if (playback === "playing") speech.pause();
      else speech.resume();
      setPlayback(playback === "playing" ? "paused" : "playing");
      return;
    }
    const voice = speech?.getVoices().find(({ localService, lang }) => localService && /^ko\b/i.test(lang));
    if (!voice || !window.SpeechSynthesisUtterance) {
      setPlayback("unavailable");
      return;
    }
    const item = new SpeechSynthesisUtterance(data.lines.join(" "));
    item.voice = voice;
    item.lang = voice.lang;
    item.volume = volume;
    function finish(failed: boolean) {
      if (utterance.current !== item) return;
      utterance.current = null;
      setPlayback(failed ? "unavailable" : "idle");
    }
    item.onend = () => finish(false);
    item.onerror = () => finish(true);
    utterance.current = item;
    setPlayback("playing");
    try {
      speech.speak(item);
    } catch {
      finish(true);
    }
  }

  return <section aria-label="통화 자막" className="grid gap-2 rounded-xl bg-slate-900 p-3">
    <h3 className="font-bold">통화 자막</h3>
    {captions || showCaptions || !data.audioPath || mediaFailed
      ? data.lines.map((line, index) => <p key={index}>{line}</p>)
      : <button className={touchButton} onClick={() => setShowCaptions(true)}>자막 표시</button>}
    {data.audioPath
      ? <audio ref={audioRef} controls muted={muted} preload="none" src={data.audioPath} aria-label="통화 음성"
          className="w-full min-w-0" onError={() => { setMediaFailed(true); setPlayback("unavailable"); }} />
      : <button className={touchButton + " border border-slate-700"} onClick={toggleSpeech} disabled={muted || volume === 0}>
          {playback === "playing" ? "낭독 일시정지" : playback === "paused" ? "낭독 계속 재생" : "기기 음성으로 자막 듣기"}
        </button>}
    {!data.audioPath && muted && <p className="text-sm text-slate-300">음성 낭독은 환경설정에서 음소거를 해제하면 이용할 수 있습니다.</p>}
    {playback === "unavailable" && <p role="status" className="text-sm text-slate-300">
      음성을 재생할 수 없습니다. 위 자막으로 통화를 확인할 수 있습니다.
    </p>}
  </section>;
}

export function CallApp({ call, state, actions, saved, history, onAction, onHistory, onClose }: {
  call: PhoneCall;
  state: EpisodeState;
  actions: UserAction[];
  saved?: PhoneContact;
  history: boolean;
  onAction: (id: string) => void;
  onHistory: () => void;
  onClose: () => void;
}) {
  const ringing = state[callRinging] === true;
  const active = state[callActive] === true;
  const accepted = actions.some(({ actionId }) => actionId === "call-accept");
  const declined = actions.some(({ actionId }) => actionId === "call-decline");
  const lastCall = actions.findLast(({ actionId }) => actionId === "call-accept" || actionId === "call-callback");
  const transcriptRead = lastCall && actions.some(({ actionId, sequence }) =>
    actionId === "call-transcript" && sequence > lastCall.sequence);

  if (saved?.verification?.call) return <section className="grid gap-3">
    <p className="text-sm text-cyan-300">저장된 번호로 연결한 모의 통화</p>
    <h2 className="text-lg font-bold">{saved.name}</h2>
    <p>{saved.number}</p>
    <Transcript key={saved.id} data={saved.verification.call} />
    <button className={touchButton + " bg-slate-800"} onClick={() => {
      onAction(`call-saved-end:${saved.id}`);
      onClose();
    }}>확인 통화 종료</button>
  </section>;

  if (ringing || active) return <section className="device-call grid gap-3 text-center">
    <p role="status" className="text-cyan-300">{ringing ? "수신 전화" : "모의 통화 중"}</p>
    <span className="device-call-avatar"><DeviceIcon name="calls" /></span>
    <h2 className="text-xl font-bold">{call.caller}</h2>
    <p className="text-slate-300">{call.number}</p>
    {ringing ? <div className="device-call-controls grid grid-cols-2 gap-2">
      <button className={touchButton + " bg-rose-950"} onClick={() => onAction("call-decline")}>전화 거절</button>
      <button className={touchButton + " bg-emerald-900"} onClick={() => onAction("call-accept")}>전화 받기</button>
    </div> : <>
      {transcriptRead ? <div className="text-left"><Transcript key={lastCall.sequence} data={call.transcript} /></div>
        : <button className={touchButton + " bg-slate-800"} onClick={() => onAction("call-transcript")}>통화 자막 보기</button>}
      <button className={touchButton + " bg-rose-950"} onClick={() => onAction("call-end")}>통화 종료</button>
    </>}
  </section>;

  return <section className="grid gap-3">
    <h2 className="text-lg font-bold">{history ? "통화 기록" : "최근 수신 전화"}</h2>
    <div className="rounded-xl bg-slate-900 p-3">
      <p className="font-bold">{call.caller}</p>
      <p>{call.number}</p>
      {accepted && <p>받은 전화</p>}
      {declined && <p>부재중 전화 · 수신 거절</p>}
      {history && actions.filter(({ actionId }) =>
        actionId === "call-callback" || actionId.startsWith("contact-verify:"),
      ).map(({ sequence, actionId }) => <p key={sequence}>
        {actionId === "call-callback" ? "같은 번호로 모의 발신" : "저장된 번호로 모의 발신"}
      </p>)}
    </div>
    {!history && <button className={touchButton + " bg-slate-800"} onClick={onHistory}>통화 기록 보기</button>}
    <button className={touchButton + " border border-slate-700"} onClick={() => onAction("call-callback")}>같은 번호로 다시 걸기</button>
  </section>;
}
