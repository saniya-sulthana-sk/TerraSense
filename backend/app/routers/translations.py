from fastapi import APIRouter

from .. import schemas
from ..sarvam import synthesize_diagnostic, translate_diagnostic

router = APIRouter(prefix="/translations", tags=["translations"])


@router.post("/diagnostic", response_model=schemas.TranslationRead)
def translate(payload: schemas.TranslationRequest) -> dict[str, str]:
    return translate_diagnostic(payload.text, payload.language)


@router.post("/diagnostic-audio", response_model=schemas.SpeechRead)
def speech(payload: schemas.SpeechRequest) -> dict[str, str]:
    return synthesize_diagnostic(payload.text, payload.language)
