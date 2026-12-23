from fastapi import APIRouter, HTTPException

from models.schemas import ConvertRequest, ConvertResponse
from services.tone_converter import convert_tone

router = APIRouter(tags=["convert"])


@router.post("/convert", response_model=ConvertResponse)
def convert_message(request: ConvertRequest) -> ConvertResponse:
    """입력 텍스트를 지정된 수신 대상의 업무 말투로 변환한다."""
    try:
        converted = convert_tone(request.text, request.target_audience)
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="LLM API 호출 중 오류가 발생했습니다.",
        ) from exc

    return ConvertResponse(
        converted_text=converted,
        target_audience=request.target_audience,
        original_text=request.text,
    )
