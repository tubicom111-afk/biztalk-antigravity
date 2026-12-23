# STEP 3. 프론트엔드 구현 계획 (Frontend Implementation Plan)

- **대상 문서**: [PRD_업무말투변환기.md](../PRD_업무말투변환기.md) (`2. 완료 체크리스트`, `4. 기능 요구사항`, `8. STEP 3. 프론트엔드 구현`), [개요서_업무말투변환기.md](../개요서_업무말투변환기.md) (`8. 완성되면 어떤 모습인가요?`)
- **참고 규칙**: [AGENTS.md](../AGENTS.md) (`karpathy-guidelines`, `frontend-design` 스킬 참고, One Day 범위 준수)

---

## 1. 구현 범위 및 원칙

- 프레임워크 없이 순수 **HTML5 / CSS3 / Vanilla JavaScript (ES6+)** 로 구현합니다.
- `PRD` 체크리스트 외 기능(로그인, 변환 이력 저장, 다크모드/테마 설정 등)은 추가하지 않습니다.
- `frontend-design` 스킬 가이드를 참고해 AI 템플릿 느낌(과한 그라데이션·불필요한 장식)을 피하고, 업무 도구에 어울리는 정갈하고 가독성 높은 단일 화면을 구성합니다.

---

## 2. 파일별 설계

### 2-1. `frontend/index.html`
- **헤더**: 서비스 제목(`업무 말투 변환기`)과 한 줄 설명
- **수신 대상 선택 영역**: 4종 버튼(`.target-btn`, `data-target` 속성)
  - `boss`: 상사 / 임원 (기본 선택 또는 명시적 선택)
  - `colleague`: 타팀 동료
  - `client`: 고객 / 외부
  - `team`: 팀 내 동료
- **원문 입력 영역**: `<textarea id="inputText">` + `[변환하기]` 버튼(`id="convertBtn"`)
- **로딩 상태 표시**: API 호출 중 스피너/상태 텍스트 표시 및 중복 클릭 방지(`disabled`)
- **변환 결과 영역**: `<textarea id="outputText" readonly>` (또는 결과 박스) + `[복사하기]` 버튼(`id="copyBtn"`) 및 복사 완료 피드백 메시지

### 2-2. `frontend/css/style.css`
- **레이아웃**: 중앙 정렬 단일 카드형 컨테이너(최대 너비 ~680px), 모바일/데스크톱 반응형 패딩
- **타이포그래피 & 색상**:
  - 깔끔한 산세리프 폰트 스택(`"Pretendard", "Noto Sans KR", system-ui, sans-serif`)
  - 차분한 뉴트럴 배경(`#F7F8FA`) + 화이트 카드(`#FFFFFF`) + 신뢰감 있는 단일 블루 포인트(`#2563EB`)
  - 선택된 수신 대상 버튼(`.target-btn.active`)의 명확한 강조 상태
- **인터랙션**: 포커스 링(`:focus-visible`), 버튼 호버/비활성화(`:disabled`) 스타일, 로딩 스피너 애니메이션

### 2-3. `frontend/js/app.js`
- **`API_BASE` 설정**:
  - FastAPI 정적 서빙(`http://localhost:8000/`)에서 접속 시 동일 오리진(`""`) 사용
  - `file://` 또는 별도 포트(Live Server 등)에서 접속 시 `"http://localhost:8000"` 사용
- **수신 대상 선택**: `.target-btn` 클릭 시 기존 `active` 제거 후 클릭된 버튼에만 `active` 토글
- **변환 요청 (`convertTone`)**:
  - 원문 공백 및 수신 대상 미선택 시 안내 메시지 표시
  - 로딩 상태 ON (`setLoading(true)`) → `POST ${API_BASE}/api/convert` 호출
  - `response.ok`가 아니면 서버 오류 메시지(`422`/`500`) 안내, 성공 시 `outputText`에 `data.converted_text` 출력
  - `finally`에서 로딩 상태 OFF (`setLoading(false)`)
- **클립보드 복사 (`copyResult`)**:
  - `navigator.clipboard.writeText(outputText.value)` 실행 후 버튼 텍스트/상태를 일시적으로 `"복사됨"`으로 피드백

---

## 3. 검증 계획 (Verification)

1. **FastAPI 정적 서빙 확인**:
   - `backend/`에서 `uvicorn main:app --reload --port 8000` 실행
   - 브라우저에서 `http://localhost:8000/` 접속 시 `index.html`, `css/style.css`, `js/app.js`가 `200 OK`로 로드되는지 확인
2. **화면 기능 테스트**:
   - 원문 입력 → 수신 대상 4종 각각 선택 → `[변환하기]` 클릭 시 로딩 표시 → 변환 결과 출력 확인
   - 빈 입력 시 안내 처리 확인
   - `[복사하기]` 클릭 시 클립보드 복사 및 완료 피드백 확인

---

## 4. 완료 후 문서 최신화

- [PRD_업무말투변환기.md](../PRD_업무말투변환기.md) 업데이트:
  - `2. 완료 체크리스트`의 프론트엔드 항목(6개) 체크(`[x]`)
  - `8. 단계별 구현 순서`의 `STEP 3. 프론트엔드 구현` 체크(`[x]`)
- 변경 사항이 있는 경우 [AGENTS.md](../AGENTS.md) 동기화
