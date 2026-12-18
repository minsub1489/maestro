# MAESTRO

개인 Mac에서 여러 AI에게 질문하고, 같은 방에서 순서대로 회의한 뒤 Obsidian에 결과를 남기는 데스크톱 앱입니다. 화면은 검정 배경과 연한 노란색 강조색을 사용합니다.

![MAESTRO 대화방](docs/app.png)

## 실행

Apple Silicon Mac에서 Xcode, Node.js 24와 사용할 CLI를 설치합니다. 앱은 /usr/local/bin 또는 /opt/homebrew/bin의 Node.js를 사용합니다. 빌드는 별도 npm 설치 없이 진행할 수 있습니다.

```sh
./build.sh
open dist/MAESTRO.app
```

앱 번들은 로컬 개발용으로 서명됩니다. 빌드할 때 설치된 Mac 앱에서 제품 아이콘을 읽습니다. 앱이 없으면 기본 아이콘을 사용합니다. 각 서비스의 이름과 아이콘은 해당 소유자의 자산입니다.

## 처음 사용하는 순서

1. 에이전트 관리에서 Codex와 Antigravity의 설정을 열고 버전을 확인합니다. 계정 로그인은 해당 CLI에서 먼저 진행합니다. 버전 조회는 계정 인증을 확인하지 않습니다.
2. 팀 회의에서 안건을 작성하고 회의 시작을 누릅니다. 참가자, 역할, 공유 범위를 확인합니다. 기본 두 바퀴이며 최대 8회, 발언당 60초, 전체 5분입니다. 다른 방의 내용은 자동으로 포함하지 않습니다.
3. 한 명에게 요청하려면 @로 지정합니다. 피클, OpenAI dot, Gemini Agent, muse는 직접 전달하고 받은 답변을 추가합니다. Gemini CLI는 새 에이전트를 등록하고 설정에서 선택할 수 있습니다.
4. 내 작업에서 Obsidian의 노트 폴더를 선택합니다. 회의록은 먼저 초안으로 가져와 검토하고 저장합니다. 프로젝트에서는 소스 파일의 사본을 편집하거나 답변의 코드 블록을 선택한 영역에 넣고 원본과 비교해 적용합니다. 사본은 파일 전환이나 종료 전에 적용하세요.
5. 사용량은 이 앱에 기록한 답변과 완료된 CLI 응답의 토큰을 집계합니다. 계정 전체 비용, 실패한 호출의 토큰과 구독 한도는 포함하지 않습니다.

## 구조와 검증

Swift AppKit과 WKWebView가 로컬 Node.js 서비스와 표준 입출력으로 통신합니다. 네트워크 수신 포트를 열지 않습니다. [설계와 구현 범위](docs/design.md)와 [보안 안내](SECURITY.md)를 참조하세요.

```sh
node --test Tests/core.test.cjs Tests/process.cjs
dist/MAESTRO.app/Contents/MacOS/MAESTRO --self-check
node Tests/probe.cjs
```

마지막 명령은 설치된 CLI의 버전과 접근 차단을 확인합니다. 실제 계정에 질문을 보내지 않습니다. 추가 UI 테스트는 Playwright와 Chromium이 준비된 환경에서 빌드 후 `node Tests/ui.cjs`로 실행합니다. UI 테스트는 임시 폴더와 모의 응답을 사용합니다.
