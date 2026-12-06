import { useEffect, useRef, useState } from "react";
import { usePreferences } from "../storage/preferences";
import type { StoryMedia } from "../types/types";

export function MediaStoryboard({ media }: { media: StoryMedia }) {
  const { muted, masterVolume, voiceVolume, captions } = usePreferences();
  const video = useRef<HTMLVideoElement>(null);
  const [showCaptions, setShowCaptions] = useState(false);
  useEffect(() => { if (video.current) video.current.volume = masterVolume * voiceVolume; }, [masterVolume, voiceVolume]);
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  const frame = media.frames[index];

  return <section aria-label={media.title} className="my-2 grid min-w-0 gap-3 rounded-xl border border-slate-700 p-3 text-left">
    <h3 className="font-bold text-slate-100">{media.title}</h3>
    {media.videoPath && !failed && <video ref={video} controls muted={muted} preload="none" poster={media.posterPath} src={media.videoPath}
      aria-label={media.title} className="w-full rounded-lg" onError={() => setFailed(true)} />}
    {media.posterPath && (!media.videoPath || failed) && <img src={media.posterPath} alt={media.title}
      className="w-full rounded-lg object-cover" />}
    {failed && <p role="status" className="text-sm text-slate-300">미디어를 재생할 수 없습니다. 아래 스토리보드와 자막을 이용하세요.</p>}
    <figure className="overflow-hidden rounded-lg bg-slate-950">
      <div className="grid min-h-24 place-content-center gap-1 bg-gradient-to-br from-slate-800 to-indigo-950 px-3 py-4 text-center">
        <span className="text-xs font-semibold text-cyan-200">스토리보드 · {frame.time}</span>
        <span className="font-semibold text-slate-100">{frame.scene}</span>
      </div>
      {(captions || showCaptions || failed || !media.videoPath) && <figcaption className="p-3 text-sm text-slate-200">{frame.caption}</figcaption>}
    </figure>
    {!captions && !showCaptions && !failed && media.videoPath && <button type="button"
      className="min-h-11 text-sm underline" onClick={() => setShowCaptions(true)}>자막 표시</button>}
    {media.frames.length > 1 && <div aria-label="스토리보드 장면" className="flex flex-wrap gap-2">
      {media.frames.map(({ time }, position) => <button key={time} type="button" aria-pressed={position === index}
        onClick={() => setIndex(position)} className="min-h-10 rounded-lg border border-slate-700 px-3 text-xs aria-pressed:border-cyan-300">
        {time}
      </button>)}
    </div>}
  </section>;
}
