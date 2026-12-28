# 제이앤한끗 · Make Difference.

> v2(2026-12-26): 블로그 레퍼런스 14장 실제 대표 사진 교체, 슬로건·도형 포인트, Pricing 2열 [가격|이미지]·블로그 레이아웃 안내도·무료 모바일 명함 혜택·카톡 주문 양식 반영.
> v2.1(2026-12-26): 썸네일 비율 규격 통일(블로그 카드 16:10 · 릴스 9:16 · 카드뉴스 3:4 · 블로그 성과 캡처 662:382 · 대문 배너 밴드 크롭), 블로그 초기 세팅 3종 패키지 가격 표기(단독 3만 원 · 월간 계약 시 프로모션 무료), 수정 1회·최종 컨펌 면책 문구, OG 공유 이미지와 메타태그 추가.
> v2.2(2026-12-27): 전체 가독성 점검(본문·캡션 최소 12px, 회색 텍스트 대비·행간 보완) + 홈·단가표에 링크 없이 바로 보는 BEFORE/AFTER 비교(홈 비교 섹션 `readability-compare.css` · 단가표 변화 쇼케이스 · 인스타/블로그 패키지 비교표 · 확대 보기 `compare-zoom.js`) 추가.
> v2.3(2026-12-28): 단가표에 홈페이지 단순 유지보수(월 7만 원 · 월 4건 내외 · 4주 기준 · 부가세 별도) 항목 추가 — 비교표 하단 별도 운영 안내, Website 섹션, 주문 양식 선택 옵션, 작업 안내·FAQ 반영.
> v2.4(2026-12-28): 아카이브(`/archive/`)에 **A 모빌리티(가명) · 자동차 리스·렌트 홈페이지 배너 리뉴얼 BEFORE → AFTER** 케이스 스터디 섹션(`#before-after` · `#mobility-case`) 추가 — 메인 히어로·하단 배너 비교 시트 2장, BEFORE/AFTER 비교 카드, 최종 리뉴얼 배너 세트 갤러리(`archive/assets/mobility/` 6장, `archive/mobility-case.css`). 홈 BEFORE/AFTER 섹션에 사례 링크 1개 추가.

2026-12-26 공개 포트폴리오 최종 수정본(버전 24) + 별도 인터랙티브 명함 페이지를 합친 Vercel 정적 사이트입니다.

## 배포
1. ZIP을 풉니다. GitHub에서 새 저장소(예: jnhankkeut)를 만들고 **압축을 푼 폴더 안의 파일과 폴더 전체**를 저장소 최상위(root)에 업로드한 뒤 Commit changes를 클릭합니다. index.html과 vercel.json이 최상위에 있어야 합니다.
2. Vercel에서 GitHub 계정으로 로그인하고 Add New → Project에서 저장소를 Import합니다.
3. Framework Preset은 Other, Root Directory는 저장소 최상위, Output Directory는 . (점 하나)로 설정합니다. Build Command와 Install Command는 비워 둡니다. 이 값들은 포함된 vercel.json에도 지정되어 있습니다.
4. Deploy를 클릭합니다. 실제 배포 주소는 Vercel에서 확인합니다.

## 경로
- / : 메인 포트폴리오
- /pricing/ : 서비스와 가격표
- /archive/ : 작업물 모음집
- /card/ : 인터랙티브 명함 및 연락처 저장
- /proof/ : 블로그 실제 성과 캡처
- /archive/assets/ : 제공 이미지 및 로컬 동영상
- /thumbs/ : 한끗 블로그 실제 발행 글 대표 사진(썸네일) 14장
- /assets/og-jnhankkeut.png : 링크 공유(Open Graph / Twitter) 대표 이미지 1200×630

## 참고
- HTML/CSS/JS와 기존 프로젝트의 로컬 이미지, MP4, GIF를 모두 포함했습니다. 별도 글꼴 파일을 사용하지 않으며 각 기기의 시스템 글꼴(Arial, Apple SD Gothic Neo, Noto Sans KR 등)을 사용합니다.
- YouTube 영상 및 외부 썸네일, Instagram·Naver 실제 원문, 이메일 문의는 기존 외부 링크를 유지합니다. 외부 미디어 및 링크는 네트워크 연결과 각 서비스의 접근 조건이 필요합니다.
- 이메일 문의는 방문자의 이메일 앱으로 연결되며 복사 기능은 HTTPS에서 사용할 수 있습니다. 서버나 API 키, 데이터베이스, 빌드 도구가 필요 없습니다.
- 내부 명함 링크는 /card/로 변경했고, 명함에서 포트폴리오로 돌아가는 링크 및 vCard 주소는 새 배포 주소를 기준으로 동작합니다.
- 파일을 수정할 때는 동일한 폴더 구조를 유지해 주세요.
