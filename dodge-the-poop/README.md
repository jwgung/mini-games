# 똥 피하기 (Dodge the Poop)

떨어지는 똥을 좌우로 움직여 피하는 아케이드 웹게임입니다. 2025년 버전([jwgung/dodge-the-poop](https://github.com/jwgung/dodge-the-poop))의 규칙과 이름을 유지하고 코드와 그림을 새로 만들었습니다.

- 플레이: https://jwgung.github.io/mini-games/dodge-the-poop/
- 이동: 화면 아래 버튼, 화면의 왼쪽·오른쪽, 화살표 키
- 시작·일시정지: 버튼 또는 스페이스바
- 25점마다 단계가 오르고, 2단계부터 작은 똥과 우산, 3단계부터 큰 똥이 나옵니다.
- 한국어·영어, 앱 설치와 오프라인 실행(PWA) 지원

| 파일 | 내용 |
|---|---|
| `engine.js` | 이동, 낙하, 충돌, 난이도 |
| `draw.js`, `art.webp` | 캔버스 그리기와 그림(3D 모델 렌더링) |
| `game.js` | 진행, 입력, 저장, 소리 |
| `sw.js`, `manifest.webmanifest`, `icons/` | 앱 설치와 오프라인 실행 |
| `fonts/`, `tools/build.py` | 게임에 쓰는 글자만 뽑은 글꼴(OFL)과 파일 버전. 파일을 고친 뒤 `python3 tools/build.py` 실행 |
| `tools/sprites/` | 3D 모델과 렌더러(C), 이미지 묶기 |
| `tools/test-play.js` | 모의 플레이 검사 (npm `jsdom`, `@napi-rs/canvas` 필요) |
