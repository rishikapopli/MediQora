"""One AI service, two providers: Gemini first, Claude if Gemini is missing or fails.

Both get the same instructions and JSON schema, and both answers pass the same checks.
Keys stay on the server. Callers must mask anything personal before calling.
"""

import base64
import json
import logging
import os
import time
import urllib.error
import urllib.request

from .errors import Problem

log = logging.getLogger("mediqora")
NOT_SET_UP = "AI is not set up on this server. Add GEMINI_API_KEY to backend/.env and restart it."


class Failed(Exception):
    def __init__(self, reason: str, retry: bool, denied: bool = False):
        super().__init__(reason)
        self.retry = retry
        self.denied = denied  # the provider refused this server's key


def _post(url: str, body: dict, headers: dict, timeout: float) -> dict:
    request = urllib.request.Request(url, json.dumps(body).encode(), {"Content-Type": "application/json", **headers})
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            return json.loads(response.read())
    except urllib.error.HTTPError as error:
        raise Failed(f"HTTP {error.code}", retry=error.code == 429 or error.code >= 500, denied=error.code in (401, 403))
    except TimeoutError:
        raise Failed("timed out", retry=False)  # waiting again rarely helps: try the next model
    except (urllib.error.URLError, ConnectionError, ValueError) as error:
        raise Failed(type(error).__name__, retry=True)


class Gemini:
    name = "gemini"
    BASE = "https://generativelanguage.googleapis.com/v1beta/models"

    def __init__(self, key: str, post=_post, model: str = "gemini-3.1-flash-lite"):
        self.key, self.post, self.model = key, post, model
        self.voice_model = os.environ.get("GEMINI_TTS_MODEL", "gemini-3.8-flash-tts")

    def _call(self, model: str, body: dict) -> dict:
        data = self.post(f"{self.BASE}/{model}:generateContent", body, {"x-goog-api-key": self.key}, 60)
        try:
            candidate = data["candidates"][0]
            if candidate.get("finishReason", "STOP") != "STOP":
                raise Failed(f"stopped: {candidate['finishReason']}", retry=False)
            return candidate["content"]["parts"]
        except (KeyError, IndexError, TypeError):
            raise Failed("empty answer", retry=False)

    def generate(self, system: str, prompt: str, schema: dict) -> str:
        parts = self._call(self.model, {
            "systemInstruction": {"parts": [{"text": system}]},
            "contents": [{"role": "user", "parts": [{"text": prompt}]}],
            "generationConfig": {"responseFormat": {"text": {"mimeType": "APPLICATION_JSON", "schema": schema}}},
        })
        return "".join(p.get("text", "") for p in parts if not p.get("thought"))

    def speak(self, text: str) -> bytes:
        parts = self._call(self.voice_model, {
            "contents": [{"role": "user", "parts": [{"text": text}]}],
            "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"voice": "Kore"}}},
        })
        try:
            return base64.b64decode(parts[0]["inlineData"]["data"])
        except (KeyError, IndexError, ValueError):
            raise Failed("no audio", retry=False)


class Claude:
    name = "claude"

    def __init__(self, client):
        self.client = client

    def generate(self, system: str, prompt: str, schema: dict) -> str:
        try:
            response = self.client.beta.messages.create(
                model="claude-opus-5-5",
                max_tokens=16000,
                thinking={"type": "adaptive"},
                output_config={"effort": "medium", "format": {"type": "json_schema", "schema": schema}},
                betas=["server-side-fallback-2026-07-01"],
                fallbacks="default",
                system=system,
                messages=[{"role": "user", "content": prompt}],
            )
        except Exception as error:  # the SDK already retries what is worth retrying
            raise Failed(type(error).__name__, retry=False)
        if response.stop_reason != "end_turn":
            raise Failed(f"stopped: {response.stop_reason}", retry=False)
        return next((b.text for b in response.content if b.type == "text"), "")


def matches(value, schema: dict, path: str = "answer") -> None:
    """The small part of JSON Schema we use, checked the same way for every provider."""
    kind = schema.get("type")
    wanted = {"object": dict, "array": list, "string": str, "integer": int}[kind]
    if not isinstance(value, wanted):
        raise ValueError(f"{path} should be {kind}")
    if kind == "object":
        if set(value) != set(schema["properties"]):
            raise ValueError(f"{path} has the wrong fields")
        for key, inner in schema["properties"].items():
            matches(value[key], inner, f"{path}.{key}")
    elif kind == "array":
        for i, item in enumerate(value):
            matches(item, schema["items"], f"{path}[{i}]")
    if "enum" in schema and value not in schema["enum"]:
        raise ValueError(f"{path} is not one of the allowed values")


def obj(properties: dict) -> dict:
    return {"type": "object", "properties": properties, "required": list(properties), "additionalProperties": False}


TEXT = {"type": "string"}
TEXTS = {"type": "array", "items": TEXT}


class Service:
    def __init__(self, providers: list | None = None, wait=time.sleep):
        self.providers = providers if providers is not None else self._from_environment()
        self.wait = wait

    @staticmethod
    def _from_environment() -> list:
        providers = []
        if key := os.environ.get("GEMINI_API_KEY"):
            # Tried in order, so one busy model does not stop the feature.
            models = os.environ.get("GEMINI_MODEL", "gemini-3.1-flash-lite,gemini-3.8-flash,gemini-4-hydrogen")
            providers += [Gemini(key, model=m.strip()) for m in models.split(",") if m.strip()]
        if os.environ.get("ANTHROPIC_API_KEY"):
            try:
                import anthropic

                providers.append(Claude(anthropic.Anthropic(timeout=120.0, max_retries=1)))
            except ImportError:
                log.warning("ANTHROPIC_API_KEY is set but the anthropic package is not installed")
        return providers

    def status(self) -> dict:
        return {"text": list(dict.fromkeys(p.name for p in self.providers)), "voice": any(hasattr(p, "speak") for p in self.providers)}

    def _attempt(self, providers: list, call):
        if not providers:
            raise Problem(503, NOT_SET_UP)
        rejected, denied, failed, give_up = False, 0, 0, time.monotonic() + 100  # nobody waits longer than this
        for provider in providers:
            feedback = ""
            for attempt in range(3):
                if time.monotonic() > give_up:
                    break
                try:
                    return call(provider, feedback), provider.name
                except Failed as error:
                    log.error("%s failed: %s", provider.name, error)
                    failed += 1
                    denied += error.denied
                    if not error.retry:
                        break
                    self.wait(2**attempt)
                except ValueError as error:  # the answer did not pass our checks: say why and ask again
                    log.error("%s answer rejected: %s", provider.name, error)
                    rejected = True
                    feedback = f"\n\nYour last answer was rejected: {error}. Follow the rules exactly."
        if failed and denied == failed and not rejected:
            raise Problem(503, "The AI service refused this server's key. The site owner needs to replace the key in backend/.env.")
        raise Problem(502, "The AI service gave answers that failed our safety checks, so nothing is shown. Please try again."
                      if rejected else "The AI service is busy or did not answer. Please try again in a few minutes.")

    def generate(self, system: str, payload: dict, schema: dict, check) -> tuple[dict, str]:
        prompt = json.dumps(payload, ensure_ascii=False)

        def call(provider, feedback):
            answer = json.loads(provider.generate(system, prompt + feedback, schema))
            matches(answer, schema)
            check(answer)
            return answer

        return self._attempt(self.providers, call)

    def speak(self, text: str) -> bytes:
        speakers = [p for p in self.providers if hasattr(p, "speak")]
        return self._attempt(speakers, lambda provider, _: provider.speak(text))[0]
