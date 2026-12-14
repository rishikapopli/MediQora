"""Stands in for Gemini in tests. It records what would be sent and answers from a template."""

import io
import json
import wave

from mediqora import ai


class FakeProvider:
    name = "fake"

    def __init__(self, extra="", spoil=None):
        self.requests, self.extra, self.spoil = [], extra, spoil

    def generate(self, system, prompt, schema):
        payload = json.loads(prompt.split("\n\nYour last answer")[0])
        self.requests.append({"system": system, "payload": payload})
        lang = payload["language"].split()[0]
        mark = {"English": "", "Hindi": " अनुवाद", "Punjabi": " ਅਨੁਵਾਦ"}[lang]
        if "results" in payload:
            answer = {
                "summary": f"({lang}) Summary. {self.extra}",
                "cards": [
                    {"test": r["test"], **{f: f"({lang}) {f} for {r['test']}." for f in
                     ("measures", "meaning", "why_low", "why_high", "implications")},
                     **{f: [f"({lang}) {f}"] for f in ("symptoms", "related_tests", "next_steps")}}
                    for r in payload["results"]
                ],
                "questions": [f"({lang}) What should we check next?"],
            }
        else:
            translated = lang != "English"
            answer = {
                "lines": [{"id": x["id"], "translation": (f"({lang}) " if translated else "") + x["text"] + mark, "plain": f"({lang}) plain words {self.extra}"} for x in payload["lines"]],
                "summary": f"({lang}) Summary.",
            }
            if self.spoil:
                self.spoil(answer)
        return json.dumps(answer, ensure_ascii=False)

    def speak(self, text):
        self.requests.append({"speak": text})
        out = io.BytesIO()
        with wave.open(out, "wb") as sound:
            sound.setnchannels(1)
            sound.setsampwidth(2)
            sound.setframerate(24000)
            sound.writeframes(b"\x00\x00" * 4800)
        return out.getvalue()


def service(provider):
    return ai.Service([provider], wait=lambda s: None)
