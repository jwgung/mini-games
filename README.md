# mini-games

브라우저에서 바로 실행하는 웹게임 모음입니다. 설치 없이 https://jwgung.github.io/mini-games/ 에서 고를 수 있습니다.

| 폴더 | 게임 | 종류 |
|---|---|---|
| [`plate-calendar/`](plate-calendar/) | 펜토미노 달력 | 날짜 퍼즐 |
| [`rolling-hedgehogs/`](rolling-hedgehogs/) | 데굴데굴 고슴도치 | 굴리기 퍼즐 |
| [`dodge-the-poop/`](dodge-the-poop/) | 똥 피하기 | 아케이드 |

- 게임마다 폴더 하나로 독립되어 있고 빌드 없이 GitHub Pages(main 브랜치)로 공개됩니다.
- 앱 설치와 오프라인 실행(PWA)은 게임별로 동작합니다. 서비스 워커의 캐시 이름은 `mini-games-<폴더>-`로 시작해야 합니다. 같은 도메인의 다른 앱 캐시를 지우지 않기 위해서입니다.
- 루트의 `index.html`이 게임 목록 화면입니다. 문구를 바꾸면 `tools/fonts.py`를 실행합니다.
- 게임을 추가하려면 폴더를 만들고 `index.html`의 목록과 위 표에 넣습니다.
