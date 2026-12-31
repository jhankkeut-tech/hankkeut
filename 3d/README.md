# HANKKEUT · 2027 — 한끗 × K-TAPAS 3D Hero Showcase (`/3d/`)

한끗이 **K-TAPAS** 입체 글자를 껴안고 웃는 3D 히어로와 함께, 한끗의 작업 네 컷(BLOG · MEDICAL · BRANDING · SHORTFORM)을 고르고 셔터를 누르면 엽서로 인쇄되는 인터랙티브 쇼케이스입니다.
본 사이트(`../index.html`, `compact.css`, `style.css`, `slogan.css`, `countup.js` 등)는 건드리지 않고 이 폴더만 독립적으로 배포됩니다.

- 라이브: https://jhankkeut-tech.github.io/hankkeut/3d/
- 메인 포트폴리오로: 상단 `← Portfolio` → `../`, `Work ↗` → `../#work`
- 각 작업 카드의 `포폴에서 보기 ↗` → 메인 포트폴리오의 해당 섹션
  - BLOG → `../#blog-growth` · MEDICAL → `../#clinic` · BRANDING → `../#blog-branding` · SHORTFORM → `../#shortform`

## 구성

| 파일 | 역할 |
| --- | --- |
| `index.html` | 페이지 마크업 (상단 미니 네비, Pick a view 패널, 히어로 스테이지, 프린터 슬롯, My prints 덱, 로더, 토스트) |
| `styles.css` | 하늘·무지개·구름 배경, 히어로 3D 스테이지·꽃잎 레이어, 데스크톱/모바일(≤900px) 레이아웃, 엽서·덱 스타일 |
| `hero.js` | 히어로 스테이지 인터랙션 — 부유(breath) 모션, 마우스/터치 3D 틸트·시차, 커서를 따라오는 햇빛 글린트 + 자동 셰인 스윕(실루엣 마스킹), 그림자 이동, 클릭/탭 스프링 바운스·글로우 플래시·꽃잎 버스트, 앞/뒤 두 겹으로 흩날리는 꽃잎(분홍 코스모스·데이지·크림) |
| `app.js` | 뷰 선택, Frame it 인쇄 연출(플래시·셔터음·엽서 배출·My prints 덱·localStorage), 포폴 링크, 모바일에서 히어로를 `#stageGap`으로 옮기는 레이아웃 처리 |
| `assets/hankkeut-ktapas-hero.webp` · `.png` | 투명 배경 컷아웃 히어로 1056×617 (배경 하늘·무지개·바닥 그림자 제거, 꽃잎·머리카락·하이라이트 보존, 엣지 디컨태미네이션). 웹은 WebP, PNG는 폴백 |
| `assets/hankkeut-icon.png` · `.webp` | 한끗 캐릭터 아이콘 256×256 (엽서 스탬프) |
| `assets/hankkeut-badge.png` | 한끗 캐릭터 원형 배지 160×160 (상단 `HANKKEUT` 브랜드 마크) |
| `assets/favicon.png` · `favicon-32.png` · `apple-touch-icon.png` | 한끗 파비콘(64·32)과 애플 터치 아이콘(180) |
| `assets/blog-thumb.webp` | BLOG 카드·엽서용 썸네일 1080×1080 — `한끗.` 블로그 배너 + 노출점수 92.8점 / 방문자 390명 |

## 동작 메모

- **히어로**: PC에서는 왼쪽 스테이지(상단 바 아래 전체 높이)에, 모바일(≤900px)에서는 타이틀 아래 `#stageGap` 영역에 배치됩니다. 마우스/터치 위치에 따라 `perspective + rotateX/rotateY` 3D 틸트, 그림자·글린트·꽃잎 레이어가 시차로 움직이고, 아무 조작이 없어도 잔잔한 부유 모션과 좌우 시선 흔들림이 이어집니다.
- **셔터**: 히어로를 직접 클릭/탭해도 `Frame it`과 똑같이 찰칵 — 플래시 + 합성 셔터음(Web Audio) + 스프링 바운스 + 꽃잎 버스트 + 엽서 인쇄. 상단 `Hero` 버튼은 히어로를 반짝이게 합니다.
- **뷰 선택**: 카드 클릭 또는 키보드 `1`–`4`, `←`/`→`
- **포폴 연동**: 상세 카드의 `포폴에서 보기 ↗`, My prints 덱의 `포폴에서 보기 ↗`(지금 보고 있는 엽서의 작업 섹션으로 이동), 상단 `Work ↗` → `../#work`, `← Portfolio` → `../`
- **인쇄**: `Frame it` 버튼, `F` 키, 또는 히어로 클릭 → 플래시 + 합성 셔터음 + 엽서(한끗 원형 스탬프) 배출
- **My prints**: 인쇄된 엽서는 덱에 쌓이며(최대 30장, `localStorage: hankkeut3d.v1`) 클릭해 크게 보기, `←`/`→`로 넘기기, `Esc`로 닫기
- **모바일**: 상단 타이틀 → 가운데 히어로(`#stageGap`) → 하단 카드/버튼 순서. 엽서는 화면 하단에서 나왔다가 `My prints`로 날아갑니다.
- **기술**: WebGL·three.js·외부 스크립트 없이 CSS 3D + rAF + DOM 꽃잎으로만 동작합니다(콘솔 오류 0). `prefers-reduced-motion` 시 부유·꽃잎·셰인 모션을 끄고 정적인 히어로만 보여 줍니다.
- **접근성**: 히어로는 `role="button"` + `aria-label`, Enter/Space로도 셔터, 모든 버튼에 `aria-label`/포커스 링을 둡니다.
- 텍스처·지오메트리는 코드로 생성하며, 이미지 자산은 이 폴더 `assets/` 안의 한끗 아이콘·블로그 썸네일·히어로 컷아웃과 메인 사이트의 작업 이미지만 참조합니다 (Pretendard 폰트만 메인 사이트와 같은 jsDelivr를 사용).
