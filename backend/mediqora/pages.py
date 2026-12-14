"""Turns source HTML into headed sections of plain paragraphs."""

from html.parser import HTMLParser


class _Text(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.blocks: list[tuple[str, str]] = []
        self.kind, self.buffer, self.skip = "p", [], 0

    def _flush(self):
        text = " ".join("".join(self.buffer).split())
        if text:
            self.blocks.append((self.kind, text))
        self.buffer, self.kind = [], "p"

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"):
            self.skip += 1
        elif tag in ("h2", "h3", "p", "li", "ul", "ol", "br"):
            self._flush()
            self.kind = tag if tag in ("h2", "h3", "li") else "p"

    def handle_endtag(self, tag):
        if tag in ("script", "style"):
            self.skip = max(0, self.skip - 1)
        elif tag in ("h2", "h3", "p", "li"):
            self._flush()

    def handle_data(self, data):
        if not self.skip:
            self.buffer.append(data)


def blocks(markup: str) -> list[tuple[str, str]]:
    parser = _Text()
    parser.feed(markup)
    parser._flush()
    return parser.blocks


def plain(markup: str) -> str:
    return " ".join(text for _, text in blocks(markup))


def sections(markup: str, first: str = "Overview") -> list[dict]:
    out = [{"heading": first, "paragraphs": []}]
    for kind, text in blocks(markup):
        if kind in ("h2", "h3"):
            out.append({"heading": text, "paragraphs": []})
        else:
            out[-1]["paragraphs"].append(("• " if kind == "li" else "") + text)
    return [s for s in out if s["paragraphs"]]
