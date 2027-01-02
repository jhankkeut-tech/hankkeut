# ♨ 한끗 사우나 도장깨기 · HANKKEUT SAUNA PASSPORT

뜨끈한 물에 몸을 담그고, 대한민국에 한끗씩 도장을 찍다.
서울 25개 자치구 51곳 사우나 스탬프 지도 + 전국 원정 스탬프 카드.

## 구성 파일

| 파일 | 설명 |
| --- | --- |
| `index.html` | 미니앱 본체 (SVG 지도·도장 모션·바텀시트·스탬프북·전국 원정 포함, 단일 파일) |
| `hankkeut_floral_stamp.png` | 꽃두건 픽셀 한끗 투명 PNG (324×360) — 도장·배지 캐릭터 |
| `default_thumbnail.jpg` | 블로그 후기 썸네일이 없을 때 보여 주는 빈티지 엽서풍 기본 썸네일 (1280×720) |
| `og_hankkeut_sauna.jpg` | 공유(og:image)용 포스터 이미지 (900×1126) |
| `data/visits.json` | 기본 방문 기록(서울 1곳 + 전국 원정 1곳). 블로그 RSS 자동화가 이 파일만 갱신하면 됨 |

모든 참조는 **상대 경로**라 GitHub Pages `jhankkeut-tech/hankkeut` 저장소의 `/sauna/` 하위 경로에
이 폴더를 그대로 올리면 동작합니다.

## GitHub Pages에서 자동 반영되는 방식

1. 페이지는 인라인 기본값으로 즉시 그려진 뒤, `fetch('data/visits.json')`이 성공하면 그 내용을 덮어써 다시 그립니다.
   (미니앱처럼 네트워크가 막힌 곳에서는 조용히 인라인 기본값을 사용합니다.)
2. 사용자가 브라우저에서 직접 찍은 도장·메모·사진은 `localStorage`의 **사우나별 개별 키**
   `hankkeut_sauna_v1_<id>` 에 저장되고, 기본값(`visits.json`) 위에 덮어씌워집니다.
   → `visits.json`을 새로 배포해도 사용자가 직접 수정한 기록은 유지됩니다.

### `data/visits.json` 스키마

```json
{
  "version": 1,
  "updated": "2027-01-02",
  "visits": {
    "sd-seoulsup-hwangto": {
      "visited": true,
      "date": "2026-12-23",
      "memo": "한끗의 한줄평",
      "link": "https://blog.naver.com/ye9961/글번호",
      "postTitle": "블로그 글 제목",
      "thumbnail": "thumbs/224540583896.jpg",
      "photo": "",
      "angle": -5,
      "source": "blog"
    }
  },
  "national": [
    {
      "id": "kr-gangneung-topsten-geumjin",
      "region": "강원 강릉",
      "name": "호텔 탑스텐 금진온천",
      "visited": true,
      "date": "2027-01-02",
      "memo": "한줄평",
      "postTitle": "호텔 탑스텐 금진온천 내돈내산 솔직 리뷰",
      "link": "https://m.blog.naver.com/ye9961/224540583896",
      "thumbnail": "",
      "angle": -4
    }
  ]
}
```

- `visits`의 키 = 지도 사우나 `id` (서울 51곳 id는 `index.html`의 `MAP.saunas` 참고).
- `thumbnail` 은 상대 경로(`thumbs/글번호.jpg`) 또는 `https://...` 이미지 URL.
  비어 있으면 `default_thumbnail.jpg` 기본 썸네일이 표시됩니다.
- `link` 는 `https://` 주소일 때만 '열기' 버튼과 리뷰 썸네일 카드가 연결됩니다.
- 새 사우나를 블로그 글과 함께 자동 추가하려면 `visits`에 새 id 키를 넣고, 지도 좌표가 필요하면
  `index.html`의 `MAP.saunas` 배열에 `{id, name, short, gu, x, y}`를 함께 추가합니다(또는 앱의 `+ 새 사우나 추가` 사용).

## 딥링크·해시 없음
정적 파일만으로 동작하며 서버·백엔드가 필요 없습니다.
