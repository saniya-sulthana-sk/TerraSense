"""Small server-side Sarvam translation client; API keys never reach the PWA."""

from __future__ import annotations

import json
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from fastapi import HTTPException

from .config import get_settings

LANGUAGE_CODES = {"hindi": "hi-IN", "kannada": "kn-IN", "english": "en-IN"}


def translate_diagnostic(text: str, language: str) -> dict[str, str]:
    target = LANGUAGE_CODES.get(language.lower())
    if target is None:
        raise HTTPException(status_code=422, detail="Supported languages are English, Hindi, and Kannada.")
    if target == "en-IN":
        return {"translated_text": text, "language": "English"}
    api_key = get_settings().sarvam_api_key
    if not api_key:
        raise HTTPException(status_code=503, detail="Sarvam translation is not configured. Set SARVAM_API_KEY.")
    body = json.dumps({
        "input": text, "source_language_code": "en-IN", "target_language_code": target,
        "model": "mayura:v1", "mode": "formal",
    }).encode("utf-8")
    request = Request(
        "https://api.sarvam.ai/translate", data=body, method="POST",
        headers={"api-subscription-key": api_key, "Content-Type": "application/json"},
    )
    try:
        with urlopen(request, timeout=20) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except (HTTPError, URLError, TimeoutError) as exc:
        raise HTTPException(status_code=502, detail="Sarvam translation request failed.") from exc
    return {"translated_text": payload["translated_text"], "language": language.title()}


def synthesize_diagnostic(text: str, language: str) -> dict[str, str]:
    language_code = LANGUAGE_CODES.get(language.lower())
    if language_code is None:
        raise HTTPException(status_code=422, detail="Supported languages are English, Hindi, and Kannada.")
    api_key = get_settings().sarvam_api_key
    if not api_key:
        raise HTTPException(status_code=503, detail="Sarvam speech is not configured. Set SARVAM_API_KEY.")
    body = json.dumps({
        "text": text, "language_code": language_code, "model": "bulbul:v3",
        "speaker": "shubh", "pace": 0.9, "output_audio_codec": "mp3",
    }).encode("utf-8")
    request = Request(
        "https://api.sarvam.ai/text-to-speech", data=body, method="POST",
        headers={"api-subscription-key": api_key, "Content-Type": "application/json"},
    )
    try:
        with urlopen(request, timeout=30) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except (HTTPError, URLError, TimeoutError) as exc:
        raise HTTPException(status_code=502, detail="Sarvam speech request failed.") from exc
    if not payload.get("audios"):
        raise HTTPException(status_code=502, detail="Sarvam returned no speech audio.")
    return {"audio_base64": payload["audios"][0], "mime_type": "audio/mpeg"}
