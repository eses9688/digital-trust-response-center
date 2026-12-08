# DTRC · 디지털 신뢰 대응 센터

**DTRC(Digital Trust Response Center)** 는 일상에서 마주치는 디지털 범죄와 개인정보 침해를 가상 PC와 스마트폰에서 체험하는 한국어 브라우저 게임입니다. 대학생과 청년층을 주요 대상으로 하며, 어떤 정보를 확인하고 어디서 멈출지, 피해가 발생했을 때 무엇부터 대응할지 연습할 수 있습니다.

[웹에서 DTRC 플레이](https://eses9688.github.io/digital-trust-response-center/)

## 시작하기

Node.js 24와 npm을 권장합니다. 개발 기준 브랜치는 `reboot`입니다.

```bash
git clone --branch reboot https://github.com/eses9688/digital-trust-response-center.git
cd digital-trust-response-center
npm ci
npm run dev
```

브라우저에서 [http://localhost:5173](http://localhost:5173)을 엽니다. 포트가 사용 중이라면 터미널에 표시된 주소를 사용하세요. 게임은 브라우저에서 실행되며 별도 백엔드, 계정, API 키가 필요하지 않습니다.

## 에피소드

**게임 시작**을 누르면 여섯 에피소드를 처음부터 원하는 순서로 플레이할 수 있습니다.

| 편 | 제목 | 학습 주제 |
| --- | --- | --- |
| EP.01 | 새 메일이 도착했습니다 | 경품 사칭 이메일의 발신자·공식 경로 확인과 정보 노출 대응 |
| EP.02 | 배송 중 문제가 발생했습니다 | 택배 사칭 문자와 공식 배송 정보 비교 |
| EP.03 | 건강검진 결과가 나왔습니다 | 검진 앱의 배포처와 권한 확인, 의심 앱 대응 |
| EP.04 | 친구가 메시지를 보냈습니다 | 별도 연락처를 통한 신원 확인과 계정 탈취 대응 |
| EP.05 | 요약만 부탁했는데 | AI 문서 도우미에 줄 권한 선택, 내부 요약 게시, 외부 노출·열람 구분 |
| EP.06 | 후기 300개가 전부 좋았다 | AI 허위 후기와 실제 제공 조건 비교, 모의 결제·분쟁 대응 |

`reboot`의 현재 EP.05·06은 문서·SNS·주문 화면으로 진행합니다. 이전 음성 사칭·딥페이크 투자 광고 편에서 획득한 카드와 완료 기록은 브라우저에 보존됩니다. 개정판 카드는 새로 완료하면 지급됩니다.

## 플레이와 결과

1. 메일, 문자, SNS, 가상 브라우저 등을 오가며 정보를 비교하고 행동을 선택합니다. 피해가 발생해도 대응을 이어갈 수 있으며 **모의 신고는 선택 사항**입니다.
2. 에피소드 안에서 과제를 마치거나 **체험 마치기**를 눌러 결과를 확인합니다. 결과는 행동에 따라 예방·중단·대응 완료·미해결로 분류됩니다. **체험 중단**으로 나간 진행 중 회차는 저장되지 않습니다.
3. 결과의 **실제 상황이라면**에서 핵심 대응을 볼 수 있습니다. **플레이 피드백**, **행동 기록**, **상세 대응 및 공식 출처**는 필요할 때 펼칩니다. 완료한 회차의 카드는 **학습 카드 도감**, 결과는 **사건 기록**에서 확인할 수 있습니다.

완료 회차, 학습 카드와 환경설정은 사용 중인 브라우저에 저장됩니다. 결과 화면의 **행동 기록**에서 익명 JSON을 내보낼 수 있습니다. 가상 앱의 등장인물과 거래는 교육용 데이터이며, 자유 입력값은 완료 기록과 JSON에 포함하지 않습니다.

## 공식 참고 자료

에피소드별 대응 자료는 게임의 결과 화면과 [기획서](PLANNING.md)에도 연결되어 있습니다.

| 주제 | 자료 |
| --- | --- |
| 문자 사칭·악성 앱 | [KISA 스미싱 예방·대응 안내](https://spam.kisa.or.kr/spam/na/ntt/selectNttInfo.do?bbsId=1001&nttSn=2701) · [KISA 118 상담](https://www.kisa.or.kr/118) |
| 계정 탈취 | [Google 계정 도용 대응 절차 예시](https://support.google.com/accounts/answer/6294825?hl=ko) |
| 생성형 AI와 개인정보 | [KISA AI 도구 보안 권고](https://www.boho.or.kr/kr/bbs/view.do?bbsId=B0000127&menuNo=205021&nttId=72323) · [개인정보보호위원회 생성형 AI 이용자 가이드](https://pipc.go.kr/np/cop/bbs/selectBoardArticle.do?bbsId=BS074&mCode=&nttId=12084) |
| 허위 후기와 거래 피해 | [미국 FTC의 AI 생성 허위 후기 안내](https://www.ftc.gov/news-events/news/press-releases/2024/08/federal-trade-commission-announces-final-rule-banning-fake-reviews-testimonials) · [한국소비자원 소비자상담 절차](https://www.kca.go.kr/odr/pg/ma/cnsutInfo.do) |

## 개발과 검증

React, TypeScript, Vite, Tailwind CSS를 사용합니다.

- [에피소드 데이터](src/data/episodes)와 [공통 엔진](src/engine)에서 시나리오, 행동, 피해·대응과 결과를 정의합니다.
- [화면](src/scenes)과 [가상 스마트폰](src/phone)에서 기기와 앱을 구현합니다. [저장 모듈](src/storage)이 완료 회차·카드·환경설정을 관리합니다.
- [자동화 테스트](tests)는 콘텐츠 참조, 엔딩 분기, 기존 기록 호환, 익명 내보내기를 확인합니다.

```bash
npm test
npm run lint
npm run build   # TypeScript 검사 및 프로덕션 빌드
npm run preview # 빌드 결과를 로컬에서 확인
```

GitHub Pages는 `reboot`에 변경을 푸시할 때 GitHub Actions에서 빌드한 `dist/`를 배포합니다. [배포 내역](https://github.com/eses9688/digital-trust-response-center/actions/workflows/deploy-pages.yml)

설계와 시나리오 상세는 [PLANNING.md](PLANNING.md), 변경 이력과 브라우저 검증 범위는 [PROGRESS.md](PROGRESS.md)에 기록합니다.
