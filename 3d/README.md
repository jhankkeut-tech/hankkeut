# HANKKEUT · 2027 — 한끗 × K-TAPAS 3D Hero Showcase (`/3d/`)

한끗이 **카메라를 겨누며 K-TAPAS** 입체 글자를 향해 플래시를 터뜨리는 3D 히어로와 함께, 한끗의 작업 네 컷(BLOG · MEDICAL · BRANDING · SHORTFORM)을 고르면
각 채널의 **블로그 · 인스타그램 · 문의 메일**로 바로 연결되는 인터랙티브 쇼케이스입니다.
본 사이트(`../index.html`, `compact.css`, `style.css`, `slogan.css`, `countup.js` 등)는 건드리지 않고 이 폴더만 독립적으로 배포됩니다.

- 라이브: https://jhankkeut-tech.github.io/hankkeut/3d/
- 상단 미니 네비: **`Hero`** · **`Work ↗`** → `../#work` · **`Contact`** → `mailto:jhankkeut@gmail.com`, 왼쪽 **한끗 배지 + `HANKKEUT`**(→ `../`), 오른쪽 **`← Portfolio`** → `../`
- 각 작업 카드의 **`포폴에서 보기 ↗`** → 메인 포트폴리오의 해당 섹션
  - BLOG → `../#blog-growth` · MEDICAL → `../#clinic` · BRANDING → `../#blog-branding` · SHORTFORM → `../#shortform`

## 카드별 바로 연결 (상세 카드 아래 액션 버튼)

| 카드 | 기본 버튼 (흰색 필) | 보조 버튼 (반투명 필) |
| --- | --- | --- |
| **01 BLOG** — HANKKEUT's Diary | `블로그 보기 ↗` → https://blog.naver.com/ye9961 | `한끗 인스타 ↗` → https://www.instagram.com/hankkeut_1025/ |
| **02 MEDICAL** — 자연방한의원 Vol. 1 | `인스타 보기 ↗` → https://www.instagram.com/fornaturemedi/ | `메일 문의 ↗` → `mailto:jhankkeut@gmail.com` |
| **03 BRANDING** — J & Hankkeut · Haeja | `메일 문의하기 ↗` → `mailto:jhankkeut@gmail.com` | `이메일 복사` → `jhankkeut@gmail.com` 클립보드 복사 + 토스트 `메일 주소 복사됐어요: jhankkeut@gmail.com` |
| **04 SHORTFORM** — 성수 K-TAPAS & 속초 슌 | `K-TAPAS 인스타 ↗` → https://www.instagram.com/ktapas_seongsu/ | `속초 슌 릴스 ↗` → https://www.instagram.com/reel/Df_YZdpOvNV/?evlk=MjFqNWo3dXpob2Iw |

외부 링크는 모두 새 탭(`target="_blank" rel="noopener noreferrer"`), 메일 링크는 `mailto:`로 열립니다.

## 구성

| 파일 | 역할 |
| --- | --- |
| `index.html` | 페이지 마크업 (상단 미니 네비, Pick a view 패널, 히어로 스테이지, 액션 버튼 2개 + 복사 버튼, 로더, 토스트) |
| `styles.css` | 하늘·무지개·구름 배경, 히어로 3D 스테이지·꽃잎 레이어, 데스크톱/모바일(≤900px) 레이아웃, 액션 필 버튼 |
| `hero.js` | 히어로 스테이지 인터랙션 — 부유(breath) 모션, 마우스/터치 3D 틸트·시차, 커서를 따라오는 햇빛 글린트 + 자동 셰인 스윕(실루엣 마스킹), 그림자 이동, 클릭/탭 스프링 바운스·글로우 플래시·꽃잎 버스트, 앞/뒤 두 겹으로 흩날리는 꽃잎(분홍 코스모스·데이지·크림) |
| `app.js` | 뷰 선택, 카드별 바로 연결 버튼 렌더링, 이메일 복사 + 토스트, 포폴 링크, 모바일에서 히어로를 `#stageGap`으로 옮기는 레이아웃 처리 |
| `assets/hankkeut-ktapas-hero.webp` · `.png` | 투명 배경 컷아웃 히어로 1210×640 (한끗이 카메라를 겨누고 K-TAPAS 글자가 빛나는 구성 — 하늘·무지개 배경 제거, 꽃잎·머리카락·렌즈 플레어 별·크림 글자 보존, 엣지 디컨태미네이션). 웹은 WebP, PNG는 폴백 |
| `assets/hankkeut-badge.png` | 한끗 캐릭터 원형 배지 160×160 (상단 `HANKKEUT` 브랜드 마크) |
| `assets/favicon.png` · `favicon-32.png` · `apple-touch-icon.png` | 한끗 파비콘(64·32)과 애플 터치 아이콘(180) |
| `assets/blog-thumb.webp` | BLOG 카드 썸네일 1080×1080 — `한끗.` 블로그 배너 + 노출점수 92.8점 / 방문자 390명 |

## 동작 메모

- **히어로**: PC에서는 왼쪽 스테이지(상단 바 아래 전체 높이) 하단에, 모바일(≤900px)에서는 타이틀 아래 `#stageGap` 영역 하단에 배치됩니다. 마우스/터치 위치에 따라 `perspective + rotateX/rotateY` 3D 틸트, 그림자·글린트·꽃잎 레이어가 시차로 움직이고, 아무 조작이 없어도 잔잔한 부유 모션과 좌우 시선 흔들림이 이어집니다.
- **히어로 클릭/탭**: 스프링 바운스 + 글로우 플래시 + 꽃잎 버스트와 함께, 지금 고른 카드의 바로가기 링크를 토스트로 보여 줍니다(팝업 차단 없이 안전하게). 상단 `Hero` 버튼은 작은 반짝임 + 현재 카드 링크 토스트.
- **뷰 선택**: 카드 클릭 또는 키보드 `1`–`4`, `←`/`→`
- **포폴 연동**: 상세 카드의 `포폴에서 보기 ↗`, 상단 `Work ↗` → `../#work`, `← Portfolio` → `../`
- **모바일**: 상단 타이틀 → 가운데 히어로(`#stageGap`) → 하단 카드 → 상세 카드 → 액션 버튼 2개(한 줄) → 안내 문구 순서. 가로 스크롤·겹침 없이 390×844 한 화면에 수납됩니다.
- **기술**: WebGL·three.js·외부 스크립트 없이 CSS 3D + rAF + DOM 꽃잎으로만 동작합니다(콘솔 오류 0). `prefers-reduced-motion` 시 부유·꽃잎·셰인 모션을 끄고 정적인 히어로만 보여 줍니다.
- **접근성**: 히어로는 `role="button"` + `aria-label`, Enter/Space로도 동작, 모든 링크·버튼에 `aria-label`/포커스 링을 둡니다.
- 텍스처·지오메트리는 코드로 생성하며, 이미지 자산은 이 폴더 `assets/` 안의 한끗 배지·블로그 썸네일·히어로 컷아웃과 메인 사이트의 작업 이미지만 참조합니다 (Pretendard 폰트만 메인 사이트와 같은 jsDelivr를 사용).
