import { useRef } from "react";
import { Link } from "react-router-dom";

type IconName = "brand" | "arrow" | "collection" | "archive" | "settings" | "info" | "check";

export function DtrcIcon({ name }: { name: IconName }) {
  const paths: Record<IconName, React.ReactNode> = {
    brand: <><path d="M12 2 21 7v10l-9 5-9-5V7z"/><path d="M8 8h8v4l-4 4-4-4zm4-6v6m9 9-5-3m-13 3 5-3"/></>,
    arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
    collection: <><rect x="7" y="4" width="13" height="16" rx="2"/><path d="M4 7v13m7-11h5m-5 4h5"/></>,
    archive: <><rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9m-10 4h6"/></>,
    settings: <><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/></>,
    info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8v.1"/></>,
    check: <path d="m5 12 5 5 9-10"/>,
  };
  return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
    strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export function DtrcHeader({ about = false }: { about?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  return <header className="dtrc-header">
    <Link to="/" className="dtrc-brand" aria-label="DTRC 메인 화면"><DtrcIcon name="brand" /><span>DTRC</span></Link>
    <nav aria-label="DTRC 메뉴" className="dtrc-menu">
      <Link to="/collection"><DtrcIcon name="collection" />학습 카드 도감</Link>
      <button type="button" disabled><DtrcIcon name="archive" />사건 기록 <small>예정</small></button>
      <button type="button" disabled><DtrcIcon name="settings" />환경설정 <small>예정</small></button>
      {about && <button type="button" ref={trigger} onClick={() => dialog.current?.showModal()}>
        <DtrcIcon name="info" />게임 소개
      </button>}
    </nav>
    {about && <dialog ref={dialog} className="dtrc-dialog" aria-labelledby="game-about" onClose={() => trigger.current?.focus()}>
      <form method="dialog">
        <h2 id="game-about">디지털 신뢰 대응 센터</h2>
        <p>익숙한 메일, 문자, 전화와 SNS에서 결정을 내리는 교육용 가상 시뮬레이션입니다. 선택한 행동에 따라 결과가 달라집니다.</p>
        <p>게임 속 계정과 거래는 가상입니다. 실제 개인정보나 금융정보를 입력하지 마세요.</p>
        <button className="dtrc-button dtrc-secondary" autoFocus>닫기</button>
      </form>
    </dialog>}
  </header>;
}
