# 색깔 물병 정리 (Color Bottles)

병에 섞인 색깔 물을 옮겨 부어 한 병에 한 색만 모으는 분류 퍼즐(water sort) 웹게임입니다. 5단계 30문제이며 한국어와 영어를 지원합니다. 규칙은 여러 게임에서 쓰는 일반 규칙이고, 그림·소리·문제는 새로 만들었습니다.

- 플레이: https://jwgung.github.io/mini-games/color-bottles/
- 붓기: 병을 누르고 부을 병 누르기, 또는 병에서 병으로 끌기
- 맨 위의 색이 같거나 빈 병이면 부을 수 있습니다. 색마다 도형이 달라 색을 구분하기 어려워도 풀 수 있습니다.
- 되돌리기: 버튼 또는 Ctrl+Z. 힌트는 지금 상태에서 풀이를 찾아 다음 수를 보여 줍니다. 한 판에 3번까지 쓸 수 있습니다.
- 앱 설치와 오프라인 실행(PWA) 지원

| 파일 | 내용 |
|---|---|
| `engine.js` | 규칙과 풀이 탐색 |
| `puzzles.js`, `tools/gen.js` | 문제 30개와 생성 도구 |
| `draw.js` | 물병, 선반 그리기 |
| `game.js` | 진행, 입력, 저장, 소리 |
| `sw.js`, `manifest.webmanifest`, `icons/`, `tools/icons.js` | 앱 설치와 오프라인 실행, 아이콘 |
| `fonts/`, `tools/build.py` | 게임에 쓰는 글자만 뽑은 글꼴(OFL)과 파일 버전. 파일을 고친 뒤 `python3 tools/build.py` 실행 |
| `tools/test-play.js` | 모의 플레이 검사 (npm `jsdom`, `@napi-rs/canvas` 필요) |
