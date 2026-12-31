# HANKKEUT · 2027 — 3D Retro Camera Showcase (`/3d/`)

한끗의 작업 네 컷(BLOG · MEDICAL · BRANDING · SHORTFORM)을 고르고 셔터를 누르면 엽서로 인쇄되는 인터랙티브 3D 레트로 카메라 쇼케이스입니다.
본 사이트(`../index.html`, `compact.css`, `style.css`, `slogan.css`, `countup.js` 등)는 건드리지 않고 이 폴더만 독립적으로 배포됩니다.

- 라이브: https://jhankkeut-tech.github.io/hankkeut/3d/
- 메인 포트폴리오로: 상단 `← Portfolio` → `../`, `Work ↗` → `../#work`
- 각 작업 카드의 `포폴에서 보기 ↗` → 메인 포트폴리오의 해당 섹션
  - BLOG → `../#blog-growth` · MEDICAL → `../#clinic` · BRANDING → `../#blog-branding` · SHORTFORM → `../#shortform`

## 구성

| 파일 | 역할 |
| --- | --- |
| `index.html` | 페이지 마크업 (상단 미니 네비, Pick a view 패널, 프린터 슬롯, My prints 덱, 로더, 토스트) |
| `styles.css` | 하늘·무지개·구름 배경, 데스크톱/모바일(≤900px) 레이아웃, 엽서·덱 스타일 |
| `app.js` | 뷰 선택, Frame it 인쇄 연출(플래시·셔터음·엽서 배출·My prints 덱·localStorage), 포폴 링크, WebGL 미지원 폴백 |
| `scene.js` | three.js(로컬 번들 r160) 씬 — 프로시저럴 레트로 카메라, 렌즈에서 자라나는 들꽃(스프링 물리 + 커서 반발), 꽃잎 파티클, 시차(parallax) |
| `assets/hankkeut-icon.png` · `.webp` | 한끗 캐릭터 아이콘 256×256 (카메라를 든 한끗 — 상세 패널·엽서 스탬프·3D 카메라 전면 엠블럼) |
| `assets/hankkeut-badge.png` | 한끗 캐릭터 원형 배지 160×160 (상단 `HANKKEUT` 브랜드 마크) |
| `assets/favicon.png` · `favicon-32.png` · `apple-touch-icon.png` | 한끗 파비콘(64·32)과 애플 터치 아이콘(180) |
| `assets/blog-thumb.webp` | BLOG 카드·엽서용 썸네일 1080×1080 — `한끗.` 블로그 배너 + 노출점수 92.8점 / 방문자 390명 |
| `vendor/three.module.min.js` | three.js r160 (MIT, `THREE-LICENSE.txt`) 로컬 번들 |
| `fallback-camera.svg` | WebGL을 쓸 수 없을 때 보여 주는 카메라 일러스트 |

## 동작 메모

- **뷰 선택**: 카드 클릭 또는 키보드 `1`–`4`, `←`/`→`
- **포폴 연동**: 상세 카드의 `포폴에서 보기 ↗`, My prints 덱의 `포폴에서 보기 ↗`(지금 보고 있는 엽서의 작업 섹션으로 이동), 상단 `Work ↗` → `../#work`, `← Portfolio` → `../`
- **인쇄**: `Frame it` 버튼, `F` 키, 또는 3D 카메라 클릭 → 플래시 + 합성 셔터음(Web Audio) + 엽서 배출
- **My prints**: 인쇄된 엽서는 덱에 쌓이며(최대 30장, `localStorage: hankkeut3d.v1`) 클릭해 크게 보기, `←`/`→`로 넘기기, `Esc`로 닫기
- **모바일**: 상단 타이틀 → 가운데 3D 카메라(`#stageGap`) → 하단 카드/버튼 순서. 엽서는 화면 하단에서 나왔다가 `My prints`로 날아갑니다.
- **접근성**: `prefers-reduced-motion` 시 바람·부유 모션을 줄이고, 모든 버튼에 `aria-label`/포커스 링을 둡니다.
- 텍스처·지오메트리는 코드로 생성하며, 이미지 자산은 이 폴더 `assets/` 안의 한끗 아이콘·블로그 썸네일과 메인 사이트의 작업 이미지만 참조합니다 (Pretendard 폰트만 메인 사이트와 같은 jsDelivr를 사용).
