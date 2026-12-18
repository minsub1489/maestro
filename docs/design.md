# MAESTRO 설계와 구현 범위

## 내 작업

Obsidian 보관함과 프로젝트 폴더를 따로 지정한다. 문서의 선택 영역은 대상 방의 입력창에만 복사한다. 회의록은 발언 원문을 보존하고 결정과 다음 할 일을 작성할 자리를 둔다. 파일을 저장할 때 읽었던 버전의 SHA-256과 현재 내용을 비교하고, 변경이 있으면 덮어쓰기를 거부한다.

## 에이전트

방에 초대해도 이전 발언은 일괄 전달하지 않는다. 일반 메시지는 로컬에 남고 @ 지정이나 1:1 질문은 대상과 공유 내용을 확인한 뒤 실행한다. 자동 회의는 순차 발언으로 진행한다. 두 번째 에이전트는 첫 제안에 반론을 제시하고 마지막 발언자는 의견을 정리한다. 중단, 재시도, 건너뛰기와 의견 추가를 지원한다.

## 실행과 데이터

- App/main.swift가 앱 창과 네이티브 폴더 선택기를 제공한다. 로컬 리소스만 로드하고 WebKit 메시지를 자식 프로세스에 넘긴다.
- App/app.js와 App/ui.js가 대화와 회의 실행 상태를 관리한다. App/core.js는 순서와 기간별 통계를 계산한다.
- App/service.cjs가 CLI 실행, SQLite, 파일 검증과 저장을 담당한다. [Codex](https://developers.openai.com/codex/noninteractive/), [Antigravity](https://antigravity.google/docs/cli/headless/), [Gemini CLI](https://geminicli.com/docs/cli/headless/)의 구조화된 응답을 사용한다.
- 향후 과제는 실행별 비용과 잔여량, 보관함 전문 검색, 장기 실행 복구, CLI별 권한 세분화다.

## 참고 프로젝트

[Paperclip](https://github.com/paperclipai/paperclip)의 에이전트별 집계, [SillyTavern](https://docs.sillytavern.app/usage/core-concepts/groupchats/)의 발언 순서, [LibreChat](https://www.librechat.ai/docs/features/agents)의 역할과 멘션, [AutoGen](https://microsoft.github.io/autogen/stable/user-guide/agentchat-user-guide/tutorial/termination.html)의 종료 조건, [Langfuse](https://langfuse.com/docs/observability/features/token-and-cost-tracking)의 사용량 출처 구분을 참고했다.
