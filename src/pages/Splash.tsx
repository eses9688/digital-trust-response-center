import { Link } from "react-router-dom";
import { DtrcHeader, DtrcIcon } from "../components/DtrcUi";

function Splash() {
  return <div className="dtrc-outer dtrc-splash">
    <DtrcHeader about />
    <main className="dtrc-hero">
      <div className="dtrc-hero-copy">
        <p className="dtrc-eyebrow">Digital Trust Response Center</p>
        <h1>DTRC</h1>
        <p className="dtrc-hero-name">디지털 신뢰 대응 센터</p>
        <h2>당신은 무엇을<br className="dtrc-hero-break" /> 신뢰하시겠습니까?</h2>
        <p className="dtrc-muted">일상 속 디지털 범죄를 경험하는 인터랙티브 시뮬레이션</p>
        <Link className="dtrc-button dtrc-primary" to="/dashboard">게임 시작 <DtrcIcon name="arrow" /></Link>
      </div>
      <div className="dtrc-hero-art" aria-hidden="true">
        <div className="dtrc-orbit dtrc-orbit-outer" /><div className="dtrc-orbit dtrc-orbit-inner" />
        <svg viewBox="0 0 520 520" fill="none" className="dtrc-hero-lines">
          <path d="M44 342h99l59-65m-83 113 62-1 47-51M386 257l77-73h45M318 178l67-74h97M71 202h83l65 57M287 344l73 78h93"
            stroke="currentColor" strokeOpacity=".55" />
          <path d="M88 154h92l66 67m88 80 70 47h84M116 297h94m88-99 45-42h56" stroke="currentColor" strokeDasharray="4 7"/>
          <g fill="currentColor"><circle cx="71" cy="202" r="3"/><circle cx="44" cy="342" r="5"/><circle cx="481" cy="104" r="4"/><circle cx="454" cy="422" r="3"/><circle cx="488" cy="348" r="4"/></g>
        </svg>
        <div className="dtrc-hero-emblem"><DtrcIcon name="brand" /></div>
      </div>
    </main>
  </div>;
}

export default Splash;
