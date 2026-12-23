# AGENTS.md — 업무 말투 변환기 (biztalk_antigravity)

이 문서는 `biztalk_antigravity` 프로젝트의 개요와, Antigravity 에이전트가 본 프로젝트를 개발·유지보수할 때 준수해야 할 규칙을 정의합니다.

---

## 1. 프로젝트 개요

- **서비스명**: 업무 말투 변환기
- **목적**: 사용자가 입력한 평서문·일상어를 수신 대상에 맞는 비즈니스 말투로 자동 변환하는 One Day 실습 웹 서비스
- **핵심 기능**:
  - 텍스트 입력 및 수신 대상 4종 선택 (`boss`: 상사/임원, `colleague`: 타팀 동료, `client`: 고객/외부, `team`: 팀 내 동료)
  - AI 말투 변환 (`POST /api/convert`), 로딩 상태 표시, 결과 출력 및 클립보드 복사
  - 상태 확인(`GET /health`), 정적 페이지(`index.html`) 서빙 및 Swagger UI(`/docs`) 제공
- **제외 범위 (구현하지 않음)**: 로그인/회원 기능, DB 연동 및 변환 이력 저장, 과도한 에러 재시도 로직 등 PRD 체크리스트 외 기능

### 기술 스택

| 영역 | 기술 |
|------|------|
| 프론트엔드 | HTML5 / CSS3 / JavaScript (ES6+, 프레임워크 없음) |
| 백엔드 | Python 3.11+ / FastAPI / Uvicorn |
| AI 연동 | `langchain`, `langchain-upstage` (Upstage Solar-Pro4) |
| 환경 변수 | `python-dotenv` (`.env`의 `UPSTAGE_API_KEY`) |
| 배포 | GitHub + Vercel |

---

## 2. 현재 저장소 및 목표 디렉토리 구조

### 현재 존재하는 파일 및 디렉토리
- `개요서_업무말투변환기.md`: 서비스 목적 및 전체 흐름 요약
- `PRD_업무말투변환기.md`: 완료 체크리스트, API 명세, 구현 순서 등 실행 기준 문서
- `.gitignore`: `.env`, `.venv/`, `__pycache__/`, `*.pyc`, `.DS_Store`, `node_modules/` 등록됨
- `.env`: API 키 보관 파일 (민감 정보)
- `.venv/`: Python 3.12.10 가상환경 (`backend/requirements.txt` 패키지 설치 완료)
- `backend/`: `requirements.txt` 및 하위 디렉토리(`routers/`, `services/`, `prompts/`, `models/`) 생성됨
- `frontend/`: `css/`, `js/` 디렉토리 생성됨
- `.agents/`:
  - `mcp_config.json`: `github`, `context7`, `playwright` MCP 서버 설정
  - `skills/karpathy-guidelines/SKILL.md`: LLM 코딩 행동 지침
  - `skills/frontend-design/SKILL.md`: 프론트엔드 UI/UX 디자인 지침

### 목표 구조 (`PRD_업무말투변환기.md` 기준)

```text
biztalk_antigravity/
├── .venv/                      # Python 가상환경
├── backend/
│   ├── main.py                 # FastAPI 앱 + CORS + 정적 페이지 라우팅
│   ├── routers/
│   │   └── convert.py          # POST /api/convert 라우터
│   ├── services/
│   │   └── tone_converter.py   # LangChain + Solar-Pro4 연동
│   ├── prompts/
│   │   └── templates.py        # 수신 대상별 프롬프트 템플릿
│   ├── models/
│   │   └── schemas.py          # Pydantic 요청/응답 스키마
│   └── requirements.txt
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── app.js
├── .env                        # API 키 (Git 제외)
├── .gitignore
├── AGENTS.md
├── 개요서_업무말투변환기.md
└── PRD_업무말투변환기.md
```

---

## 3. Antigravity 작업 규칙

### 3-1. 코딩 및 설계 원칙 (`karpathy-guidelines` 준수)
1. **코딩 전 사고 (Think Before Coding)**: 불명확한 요구사항이나 여러 해석이 가능한 지점은 임의로 가정하지 말고 먼저 질문하거나 가정을 명시합니다.
2. **단순성 우선 (Simplicity First)**: 요청된 기능만 최소한의 코드로 구현합니다. 일회성 코드에 대한 불필요한 추상화, 요청되지 않은 설정/옵션, 발생 불가능한 예외 처리를 추가하지 않습니다.
3. **외과적 변경 (Surgical Changes)**: 수정이 필요한 부분만 변경합니다. 정상 동작하는 인접 코드·주석·포맷을 임의로 고치지 않으며, 기존 스타일을 유지합니다.
4. **목표 지향적 실행 (Goal-Driven Execution)**: 각 단계마다 검증 기준(서버 기동, API 응답 확인, 화면 동작 확인 등)을 정하고 검증 통과까지 확인합니다.

### 3-2. 프로젝트 특화 개발 원칙 (`PRD_업무말투변환기.md` 기반)
1. **완료 기준 우선**: 구현 범위는 `PRD_업무말투변환기.md`의 완료 체크리스트를 기준으로 제한합니다. 로그인, DB 저장 등 제외 기능을 임의로 추가하지 않습니다.
2. **조사 먼저, 구현 나중**: `langchain-upstage`, `ChatUpstage`, Solar-Pro4 모델명/패키지 버전 등 외부 연동 코드는 작성 전에 `context7` MCP 또는 공식 문서를 통해 최신 사용법을 먼저 확인합니다.
3. **버그는 원인 분석 먼저, 수정 나중**: 에러 발생 시 임의로 코드를 고치지 말고, 발생 원인을 먼저 설명한 뒤 수정을 진행합니다.

### 3-3. 프론트엔드 작업 시 (`frontend-design` 스킬 참고)
- `frontend/` 구현·수정 시 `.agents/skills/frontend-design/SKILL.md`의 가이드를 참고해 템플릿 느낌을 피하고 간결하고 의도적인 UI를 구성합니다.
- 단, PRD의 One Day 범위("작동하는 핵심 화면 우선")를 벗어나 과도한 디자인 고도화에 시간을 쓰지 않습니다.

### 3-4. 보안 및 환경 관리
- `.env` 파일의 내용을 읽거나, 출력하거나, 수정하거나, Git에 커밋하지 않습니다.
- Python 패키지 설치 및 실행은 프로젝트 루트의 가상환경(`.venv`) 기준으로 진행하며, `backend/requirements.txt`에 버전을 명시합니다.
- `.gitignore`에 `.env`, `.venv/`, `__pycache__/`, `*.pyc`, `.DS_Store`, `node_modules/` 등 불필요·민감 파일이 포함되도록 유지합니다.

### 3-5. 구현 후 검증 기준
- **백엔드**: `backend/`에서 `uvicorn main:app --reload --port 8000` 실행 후 아래 항목을 확인합니다.
  - `GET /health` → `200 OK` (`{"status": "ok"}`)
  - `GET /docs` → Swagger UI 정상 노출
  - `POST /api/convert` → `boss`, `colleague`, `client`, `team` 요청에 대해 정상 변환 응답 반환 및 잘못된 입력 시 `422` 처리
- **프론트엔드**: `index.html`에서 원문 입력 → 수신 대상 선택 → `[변환하기]` 클릭 시 로딩 표시 → 결과 출력 → `[복사하기]` 동작까지 확인합니다.
## 4. @PRD_업무말투변환기.md 문서와 AGENTS.md 문서 항상 최신화 하기 
* 모든 변경사항이 발생하면 (예를 들어 기능이나 요구사항이 변경 되거나, 화면명세가 변경되거나, Source Code가 변경 되거나 라이브러리 버전이 변경되면) 관련된 markdown 문서들도 반드시 업데이트 합니다. 
* 구현이 완료된 사항들은 `@PRD_업무말투변환기.md\2. 완료 체크리스트`에 모두 체크표시를 해서 완료 되었음을 반드시 표시하세요. 
* `@PRD_업무말투변환기.md\8. 단계별 구현 순서` 에서도 단계별로 구현이 완료되면 체크표시를 해서 완료 되었음을 반드시 표시하세요.

## 5. Plan 수립한 결과를 plans/ 폴더에 md 형식으로 저장하세요
* 단계별 구현을 요청하면 먼저 단계별 plan markdown 문서를 @plans/ 폴더 아래에 작성하세요
* Plan을 작성하고 확인을 받으세요. 