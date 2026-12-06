import { getPreferences } from "../storage/preferences";

const tones = {
  click: [380],
  mail: [390, 510],
  message: [490, 620],
  ring: [550, 680, 550],
  hangup: [470, 310],
  card: [440, 550, 660],
  transition: [330, 445],
};

let audio: AudioContext | undefined;

export async function playEffect(effect: keyof typeof tones) {
  const { muted, masterVolume, effectsVolume } = getPreferences();
  const level = masterVolume * effectsVolume * 0.12;
  if (muted || level === 0 || !window.AudioContext) return;

  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") await audio.resume();
    const start = audio.currentTime;
    tones[effect].forEach((frequency, index) => {
      const at = start + index * 0.13;
      const oscillator = audio!.createOscillator();
      const gain = audio!.createGain();
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(level, at + 0.018);
      gain.gain.linearRampToValueAtTime(0, at + 0.12);
      oscillator.connect(gain).connect(audio!.destination);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
      oscillator.start(at);
      oscillator.stop(at + 0.13);
    });
  } catch { /* Audio is optional for every interaction. */ }
}
