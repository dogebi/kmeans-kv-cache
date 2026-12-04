# KMeans × KV cache — 인터랙티브 재현

X 게시물 한 편(0.3초, 1210×1210, 코드 렌더 애니메이션)을 **rea-video로 분석해 HTML로 다시 만든** 페이지입니다.

- 공개: https://dogebi.github.io/kmeans-kv-cache/
- 원본: https://x.com/i/status/2094231029330669677 (@rainxlh) · 도식 출처 표기 `join.DailyDoseofDS.com`

## 무엇을 했나

1. **분석** — `rea-video probe` + `rea-video decompose --no-vlm --no-packaging` 으로 한 장면(0.3초)을 분해. 판정: `code / template render 100%`(신뢰도 94%), 무음, 자막 없음, 조각 294개, 정지 카메라. 색은 바탕 `#fefffb`·글로우 `#ced3d8`·그려진 선 `#afbcc9 #848e90 #3d4245`. OCR로 읽힌 문구는 `KV Caching in LLMs · Input · Hidden states · Projection · clustering · Logits over vocabulary · ArgMax`.
2. **재구성** — 같은 흐름(토큰 → 히든 스테이트 → 투영 → KMeans → KV 캐시 → 로짓/ArgMax)을 **조작 가능한 페이지**로 다시 씀. 원본은 결과만 보여주지만 클러스터링은 반복이 핵심이라, k 슬라이더(2~6)와 단계 버튼으로 직접 돌려보게 만들었습니다.
3. **색·형식 유지** — 밝은 바탕과 회청색 팔레트, 정사각형에 가까운 한 장면 구성을 그대로 따랐습니다.

원본 영상 파일과 프레임은 재배포하지 않았습니다. 링크와 측정값만 남겼습니다.

## 원본 움직이는 장면

`assets/tweet-original.mp4` — X 게시물의 원본 애니메이션(1210×1210, 6프레임, 0.3초 루프, 무음, 65KB)을 그대로 넣고 `<video autoplay loop muted playsinline>`로 재생합니다. 포스터는 `tweet-original-poster.webp`.

원본 GIF(정확히는 X가 GIF를 변환한 H.264 클립)를 GIF로 다시 인코딩하면 1210px에서 수 MB로 커지고 디더링으로 화질이 떨어져, 원본 파일을 그대로 쓰고 브라우저에서 무한 루프시킵니다. 원본 게시물 링크는 섹션 헤더 버튼과 푸터에 있습니다.

## 움직이는 SVG 도해

`assets/original-scene-animated.svg` — 정적 도해를 애니메이션으로 확장했습니다(13KB).

- 타임라인 9초 루프: 토큰 12개가 차례로 켜짐 → 화살표가 그려짐 → 벡터 막대가 자람 → 점들이 클러스터로 모이고 중심이 펄스 → 클러스터 칩 점등 → 로짓 막대 상승 → argmax 표시
- CSS `@keyframes`만 사용해 `<img>`로 불러도 재생됩니다(스크립트 없음)
- `prefers-reduced-motion: reduce`면 모든 애니메이션을 끄고 최종 상태로 고정
- 벡터라 4K·인쇄 크기에서도 선이 깨지지 않습니다

## 원본 장면 도해

원본 영상의 단일 장면(1210×1210)을 `assets/original-scene.svg`로 **벡터 재현**했습니다. 원본 파일을 얹은 것이 아니라, rea-video가 측정한 패널 구성(y 9·38·73%)과 색(#fefffb · #afbcc9 · #848e90 · #3d4245)을 기준으로 선·글자·점을 다시 그렸습니다. SVG라 어떤 크기로 확대해도 선이 깨지지 않고, 파일은 10KB입니다.

구성: 입력 토큰 12개 → 히든 스테이트 막대 → 2차원 투영 산점도와 중심 4개 → 클러스터 요약 → 로짓 막대와 argmax. 캡션과 alt는 4개 언어로 번역됩니다.

## 언어

`local-ai-hardware-guide`와 같은 방식으로 4개 언어를 지원합니다: **KO / CN / JP / EN** (헤더 오른쪽 토글).

- `js/i18n.js`에 사전이 있고, 마크업은 `data-i18n` / `data-i18n-html` / `data-i18n-attr` 키로 연결됩니다.
- 선택은 `localStorage('kv-kmeans-lang')`에 저장되고 `<html lang>`이 `ko / zh-CN / ja / en`으로 바뀝니다.
- 사전에 키가 없으면 한국어로 폴백하고, 일부러 빈 값(중국어 제목의 어미 등)은 그대로 비웁니다.
- `<title>`·meta description·이미지 aria-label·버튼 라벨·동적 문구(단계 안내, 캐시 개수)까지 함께 번역됩니다.
- 테스트가 4개 언어의 키 누락과 전환 후 잔여 텍스트를 검사합니다.

## 스타일

시각 언어는 [로컬 AI 하드웨어 가이드](https://dogebi.github.io/local-ai-hardware-guide/)에서 가져왔습니다.

- 회녹색 종이 바탕 `#ebf0ed` · 잉크 `#13212a` · 청록 강조 `#0c746f` · 카드 `#f7faf8`
- 제목은 Georgia/Batang 세리프, 본문은 system-ui, `word-break: keep-all`
- 필 모양 내비게이션, 점선(`radial-gradient`) 패널, 8px 용량 막대, 상단 읽기 진행 막대
- 다크 테마(`data-theme="dark"`, `localStorage` 저장)와 `prefers-reduced-motion` 대응
- 캔버스 색은 CSS 변수에서 읽어 테마 전환 시 함께 바뀝니다

## 구조

```
index.html      본문·시연 마크업
style.css       원본 측정 팔레트 기반 스타일
js/app.js       단계 진행, KMeans(2D), 캔버스 렌더
analysis/       rea-video 산출물 (report.md, breakdown.json)
tests/e2e.mjs   Playwright 검증
```

## 실행

```bash
python -m http.server 8250            # http://127.0.0.1:8250/
NODE_PATH="$(npm root -g)" node tests/e2e.mjs
```

## 검증

`tests/e2e.mjs`는 제목·h1, 토큰 12개, 단계 6개, 캔버스 실제 렌더(색 19종), 재생으로 단계 진행, 캐시 `12 → 4`, k 변경 시 `12 → 2`, ArgMax 표시, 출처 링크, 가로 넘침 없음(1280·390), 콘솔 오류 없음 — 로컬 16/16, 배포 URL에서도 동일하게 통과합니다.

## 한계

- 레이아웃은 원본 픽셀을 재현한 것이 아니라, 분석에서 얻은 구조·색·용어를 따라 다시 디자인한 것입니다.
- 수치는 이해용 축소 모형입니다. 실제 모델의 투영 차원·클러스터 수·정확도 손실과는 다릅니다.
