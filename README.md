# DTRC · 디지털 신뢰 대응 센터

DTRC(Digital Trust Response Center)는 일상에서 마주치는 디지털 범죄를 가상 PC와 스마트폰에서 체험하는 한국어 브라우저 게임입니다. 대학생과 청년층을 주요 대상으로 하며, 메시지의 출처를 직접 확인하고 피해가 발생했을 때 어떻게 대응할지 연습할 수 있습니다.

## 실행 방법

Node.js 24와 npm을 사용하는 환경을 권장합니다. 저장소의 개발 기준 브랜치는 `reboot`입니다.

```bash
git clone --branch reboot https://github.com/eses9688/digital-trust-response-center.git
cd digital-trust-response-center
npm ci
npm run dev
```

브라우저에서 [http://localhost:5173](http://localhost:5173)을 엽니다. 포트가 사용 중이라면 터미널에 표시된 주소를 사용하세요.

## 에피소드

시작 화면에서 **게임 시작**을 누르고 원하는 에피소드를 선택하세요. 여섯 에피소드 모두 처음부터 선택할 수 있습니다.

| 에피소드 | 제목 | 연습하는 행동 |
| --- | --- | --- |
| EP.01 | 새 메일이 도착했습니다 | 경품 사칭 메일의 발신자와 공식 경로 확인, 개인정보·결제정보 노출 대응 |
| EP.02 | 배송 중 문제가 발생했습니다 | 택배 사칭 문자와 실제 배송 정보 비교, 배송 정보 노출 대응 |
| EP.03 | 건강검진 결과가 나왔습니다 | 검진기관과 앱 배포 경로 확인, 과도한 권한과 의심 앱 대응 |
| EP.04 | 친구가 메시지를 보냈습니다 | 기존 연락처로 지인 신원 확인, 인증정보 노출과 계정 탈취 대응 |
| EP.05 | 요약만 부탁했는데 | AI 문서 도우미에 필요한 파일만 제공, 외부 공유 승인 검토, 접근 권한 회수와 담당자 알림 |
| EP.06 | 후기 300개가 전부 좋았다 | AI 생성 허위 후기와 제공 조건 비교, 광고·주문 기록 보존과 분쟁 대응 |

## 플레이와 기록

- 메일·문자·SNS 등 가상 앱에서 정보를 확인하고 행동을 선택합니다. 피해가 발생해도 대응을 이어갈 수 있으며 모의 신고는 선택 사항입니다.
- 결과는 행동과 피해·대응 상태에 따라 **피해 예방**, **위험 진행 중단**, **대응 완료**, **미해결**로 구분됩니다. 점수나 랭크는 사용하지 않습니다.
- 정상 종료하면 해당 에피소드의 학습 카드를 얻습니다. 결과 화면에서 **행동 기록**을 펼치거나 **실제 상황이라면**에서 행동과 피해 상태에 맞는 대응 방법과 공식 출처를 확인할 수 있습니다.
- 완료 회차와 카드, 환경설정은 현재 브라우저에 저장됩니다. 진행 중인 회차는 저장되지 않습니다. **사건 기록**에서 완료 회차를 확인하고 재도전할 수 있으며, 결과 화면에서 익명 기록을 JSON으로 내보낼 수 있습니다.
- 등장 인물과 거래는 가상의 교육용 데이터입니다. 실제 개인정보나 금융정보 입력을 요구하지 않으며, 자유 입력값은 완료 기록과 JSON에 포함하지 않습니다.

EP.05와 EP.06은 가상 문서·SNS·주문 화면과 선택지만으로 진행합니다. 음원, 영상, 외부 AI 서비스가 필요하지 않습니다. 이전 버전의 완료 회차와 획득한 학습 카드는 기록에 유지되며, 개정판 학습 카드는 각 편을 새로 완료하면 얻습니다.

## 공식 대응 자료

게임의 대응 가이드가 참고한 주요 공개 자료입니다. 에피소드별 출처는 결과 화면과 [기획서](PLANNING.md)에서 확인할 수 있습니다.

- [KISA 스미싱 예방·대응 안내](https://spam.kisa.or.kr/spam/na/ntt/selectNttInfo.do?bbsId=1001&nttSn=2701) · [KISA 118 상담 안내](https://www.kisa.or.kr/118)
- [경찰청 보이스피싱 예방·대응 안내](https://www.counterscam112.go.kr/campaign/index.html) · [경찰청 피해구제 절차](https://ecrm.police.go.kr/minwon/crs/quick/vichelp)
- [KISA AI 도구 보안 권고](https://www.boho.or.kr/kr/bbs/view.do?bbsId=B0000127&menuNo=205021&nttId=72323) · [개인정보위 생성형 AI 이용자 가이드](https://pipc.go.kr/np/cop/bbs/selectBoardArticle.do?bbsId=BS074&mCode=&nttId=12084)
- [미국 FTC의 AI 생성 허위 후기 안내](https://www.ftc.gov/news-events/news/press-releases/2024/08/federal-trade-commission-announces-final-rule-banning-fake-reviews-testimonials) · [한국소비자원 소비자상담 절차](https://www.kca.go.kr/odr/pg/ma/cnsutInfo.do)

## 개발

React, TypeScript, Vite, Tailwind CSS를 사용합니다. 서버나 데이터베이스 없이 브라우저에서 실행됩니다.

| 경로 | 역할 |
| --- | --- |
| `src/data/episodes/` | 에피소드 시나리오, 선택지와 행동 정의 |
| `src/engine/` | 게임 상태, 피해·대응과 엔딩 판정 |
| `src/scenes/`, `src/phone/` | 가상 PC·스마트폰, 앱과 결과 화면 |
| `src/pages/`, `src/storage/` | 메뉴, 사건 기록, 도감, 환경설정과 브라우저 저장 |
| `tests/` | 콘텐츠 참조, 플레이 분기, 저장·내보내기 자동화 테스트 |

```bash
npm test        # 자동화 테스트
npm run lint    # ESLint
npm run build   # TypeScript 검사 및 dist/ 빌드
npm run preview # 빌드 결과 미리보기
```

설계와 시나리오 상세는 [PLANNING.md](PLANNING.md), 변경 이력과 검증 범위는 [PROGRESS.md](PROGRESS.md)에 기록합니다.
