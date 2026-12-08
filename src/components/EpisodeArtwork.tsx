import { useId } from "react";
import type { CSSProperties } from "react";

type Props = { art: string; accent: string };

export function EpisodeArtwork({ art, accent }: Props) {
  const id = useId();
  return <div className="dtrc-art" style={{ "--art": accent } as CSSProperties}>
    <svg viewBox="0 0 480 270" aria-hidden="true">
      <defs>
        <radialGradient id={id}><stop stopColor={accent} stopOpacity=".35" /><stop offset="1" stopColor={accent} stopOpacity="0" /></radialGradient>
        <pattern id={id + "-grid"} width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0v28" fill="none" stroke={accent} strokeOpacity=".15" /></pattern>
      </defs>
      <rect width="480" height="270" fill="#101b2d" />
      <rect width="480" height="270" fill={`url(#${id}-grid)`} />
      <ellipse cx="255" cy="126" rx="240" ry="160" fill={`url(#${id})`} />
      <path d="M0 214 480 187v83H0Z" fill="#0b1421" fillOpacity=".7" />
      <g fill="#142439" stroke={accent} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
        {art === "mail" && <>
          <path d="M119 65h237a9 9 0 0 1 9 9v116H110V74a9 9 0 0 1 9-9Z"/><path d="m110 190-40 23h331l-36-23Z"/><rect x="128" y="82" width="218" height="90" rx="4" fill="#223955"/>
          <rect x="196" y="97" width="85" height="57" rx="5"/><path d="m198 102 40 28 41-28"/>
          <circle cx="281" cy="96" r="10" fill={accent}/>
        </>}
        {art === "parcel" && <>
          <path d="m91 117 110-48 112 47-113 49Z" fill="#503827"/><path d="M91 117v77l109 49v-78zm109 48v78l113-53v-74Z" fill="#322a28"/>
          <path d="m151 92 111 47v52l-20 10v-54l-112-47" fill="#aa734d"/>
          <rect x="291" y="59" width="93" height="163" rx="15"/><rect x="304" y="90" width="66" height="42" rx="6" fill="#47392f"/><path d="M316 108h41m-41 12h25m7 80h11"/>
        </>}
        {art === "health" && <>
          <path d="M101 70h178v146H101Z" fill="#264447"/><path d="M119 58h155v141H119Z" fill="#234349"/><path d="M138 84h53m-53 25h96m-96 23h86m-86 22h70"/>
          <rect x="259" y="61" width="111" height="172" rx="16"/><path d="M271 131h20l11-19 13 37 11-18h30m-50 81h18"/>
        </>}
        {art === "chat" && <>
          <rect x="163" y="38" width="152" height="194" rx="20"/>
          <path d="M130 74h134v55H151l-21 16Z" fill="#392e60"/><path d="M212 147h149v55l-22-16H212Z" fill="#273b60"/>
          <path d="M149 94h87m-87 13h58m27 60h104m-104 10h70m-8 39h16"/>
        </>}
        {art === "assistant" && <>
          <rect x="92" y="54" width="192" height="156" rx="12"/>
          <path d="M92 80h192m-169 28h116m-116 18h94m-94 46h84"/>
          <path d="M243 113h130v67h-37l-22 15v-15h-71Z" fill="#452e4c"/>
          <path d="m308 125 6 14 15 6-15 6-6 14-6-14-15-6 15-6Z" fill={accent}/>
        </>}
        {art === "reviews" && <>
          <rect x="102" y="64" width="274" height="145" rx="12"/>
          <path d="M102 95h274m-249 65h149m-149 18h104"/>
          <path d="m152 109 5 11 12 2-8 8 2 12-11-6-10 6 2-12-9-8 12-2Z" fill={accent}/>
          <path d="M184 125h87m15 48 12 12 29-30m-3 15 16-15" fill="none"/>
        </>}
        {art === "call" && <>
          <circle cx="242" cy="130" r="86" fill="none" opacity=".32"/><circle cx="242" cy="130" r="110" fill="none" opacity=".22"/>
          <rect x="179" y="35" width="124" height="199" rx="22"/><circle cx="241" cy="108" r="29" fill="#593449"/>
          <path d="M229 100c5 14 10 18 24 23l7-8-10-5-5 5-10-10 4-6-6-8Z" fill={accent}/>
          <path d="M211 151h60m-50 15h41"/><circle cx="217" cy="196" r="11" fill="#734152"/><circle cx="266" cy="196" r="11" fill="#366865"/>
        </>}
        {art === "feed" && <>
          <rect x="113" y="41" width="140" height="194" rx="16"/><circle cx="132" cy="62" r="6" fill={accent}/><path d="M148 63h60"/>
          <rect x="125" y="80" width="116" height="77" rx="6" fill="#234859"/><path d="m173 100 26 18-26 17Z" fill={accent}/><path d="M128 175h75m-75 15h99m-99 15h80"/>
          <rect x="251" y="98" width="126" height="95" rx="8" fill="#203a4b"/><path d="M269 172v-52m0 52h88m-82-12 19-16 15 6 29-25 17 4" fill="none"/>
        </>}
      </g>
      <path d="M25 45v-20h25m380 0h25v20M25 228v17h25m380 0h25v-17" fill="none" stroke={accent} strokeOpacity=".6"/>
    </svg>
  </div>;
}
