# STEP 2. 백엔드 구현 계획 (Backend Implementation Plan)

- **대상 문서**: [PRD_업무말투변환기.md](../PRD_업무말투변환기.md) (`2. 완료 체크리스트`, `7. API 명세`, `8. STEP 2. 백엔드 구현`)
- **참고 규칙**: [AGENTS.md](../AGENTS.md) (`karpathy-guidelines`, `조사 먼저/구현 나중`, `문서 최신화`)

---

## 1. 사전 조사 결과 (Context7 기반)

- **`langchain-upstage` (`0.7.7`)**:
  - `from langchain_upstage import ChatUpstage`
  - `from langchain_core.messages import SystemMessage, HumanMessage`
  - `.env`의 `UPSTAGE_API_KEY`를 `python-dotenv`(`load_dotenv()`)로 로드하면 `ChatUpstage(model=...)`가 자동으로 인식함
  - `chat.invoke([SystemMessage(content=...), HumanMessage(content=...)])` 호출 후 `response.content`로 변환 결과 문자열 추출
  - 모델명: PRD 명세 기준 `solar-Pro4` 적용 (실제 호출 테스트 시 Upstage API 응답 여부 검증)
- **`fastapi` (`0.168.4`)**:
  - `APIRouter`로 `/api/convert` 분리, `CORSMiddleware`로 프론트엔드 호출 허용
  - `StaticFiles(directory=..., html=True)`를 API 라우트 등록 이후 루트(`/`)에 마운트하면 `/health`, `/docs`, `/api/convert`와 충돌 없이 `frontend/index.html` 및 정적 리소스(`css/`, `js/`) 서빙 가능

---

## 2. 구현 범위 및 파일별 설계

> **원칙**: PRD 체크리스트 외 기능(로그인, DB 저장, 과도한 재시도 로직 등)은 구현하지 않습니다.

### 2-1. `backend/models/schemas.py`
- `TargetAudience = Literal["boss", "colleague", "client", "team"]`
- `ConvertRequest(BaseModel)`:
  - `text: str = Field(..., min_length=1)` (공백만 입력되는 경우 방지용 validator 또는 `min_length` 검증)
  - `target_audience: TargetAudience`
- `ConvertResponse(BaseModel)`:
  - `converted_text: str`
  - `target_audience: TargetAudience`
  - `original_text: str`
- 잘못된 `target_audience` 또는 빈 `text` 요청 시 FastAPI/Pydantic 기본 `422 Unprocessable Entity` 응답 반환

### 2-2. `backend/prompts/templates.py`
- PRD `5. 수신 대상별 프롬프트 전략` 기반 `PROMPTS: dict[str, str]` 정의:
  - `boss`: 상사 / 임원 (격식 있는 경어체, 공손하고 간결하게)
  - `colleague`: 타팀 동료 (정중하되 협조적인 업무 어조)
  - `client`: 고객 / 외부 (친절하고 신뢰감을 주는 서비스 어조)
  - `team`: 팀 내 동료 (간결하고 실무적인 어조)
- 불필요한 설명·서두 없이 변환된 메시지 본문만 반환하도록 지시문 포함

### 2-3. `backend/services/tone_converter.py`
- `load_dotenv()`로 `.env` 환경 변수 로드 (`UPSTAGE_API_KEY` 확인)
- `convert_tone(text: str, target_audience: str) -> str` 함수 구현:
  - `PROMPTS[target_audience]`를 `SystemMessage`로, `text`를 `HumanMessage`로 전달
  - `ChatUpstage(model="solar-Pro4")` 호출 후 `str(response.content).strip()` 반환

### 2-4. `backend/routers/convert.py`
- `router = APIRouter(tags=["convert"])`
- `@router.post("/convert", response_model=ConvertResponse)`
  - `convert_tone(request.text, request.target_audience)` 호출
  - 성공 시 `ConvertResponse` (`200 OK`) 반환
  - LLM API 호출 예외 발생 시 `HTTPException(status_code=500, detail="LLM API 호출 중 오류가 발생했습니다.")` 반환

### 2-5. `backend/main.py`
- `app = FastAPI(title="업무 말투 변환기 API")`
- `CORSMiddleware` 등록 (`allow_origins=["*"]`, `allow_methods=["*"]`, `allow_headers=["*"]`)
- `@app.get("/health")` → `{"status": "ok"}`
- `app.include_router(convert.router, prefix="/api")`
- 정적 페이지 서빙: `frontend/` 디렉토리 경로(`Path(__file__).resolve().parent.parent / "frontend"`)가 존재할 때 `app.mount("/", StaticFiles(directory=..., html=True), name="frontend")` 등록 (STEP 3에서 `index.html` 생성 시 즉시 서빙 가능)

---

## 3. 검증 계획 (Verification)

1. **서버 기동**: `backend/`에서 `..\.venv\Scripts\uvicorn.exe main:app --reload --port 8000` 실행
2. **Health Check**: `GET http://localhost:8000/health` → `200 OK` (`{"status": "ok"}`)
3. **Swagger UI**: `GET http://localhost:8000/docs` → `200 OK` 및 `/api/convert`, `/health` 스키마 노출 확인
4. **API 기능 검증 (`POST /api/convert`)**:
   - 정상 요청 (`boss`, `colleague`, `client`, `team`) → `200 OK` 및 변환 텍스트 반환 확인
   - 잘못된 입력(빈 `text`, 허용되지 않은 `target_audience`) → `422` 응답 확인

---

## 4. 완료 후 문서 최신화

- [PRD_업무말투변환기.md](../PRD_업무말투변환기.md) 업데이트:
  - `2. 완료 체크리스트`의 백엔드 항목 체크(`[x]`)
  - `8. 단계별 구현 순서`의 `STEP 2. 백엔드 구현` 체크(`[x]`)
- 변경 사항이 발생한 경우 [AGENTS.md](../AGENTS.md) 동기화
