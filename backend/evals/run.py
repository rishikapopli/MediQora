"""Run every reader on every synthetic report and write evals/results.md.

Usage: python -m evals.run [--seed N] [--count N]
"""

import argparse
import time
from collections import Counter, defaultdict
from pathlib import Path

from mediqora import mask, read
from mediqora.parse import cross_check, parse

from .generate import generate
from .score import leaks, score_rows

HERE = Path(__file__).parent

METHODS = (
    ("PDF text", "pdf", ".pdf", read.pdf_text),
    ("Tesseract", "scan", "_scan.png", read.tesseract_text),
    ("Tesseract", "photo", "_photo.jpg", read.tesseract_text),
    ("RapidOCR", "scan", "_scan.png", read.rapidocr_text),
    ("RapidOCR", "photo", "_photo.jpg", read.rapidocr_text),
)


def main() -> None:
    import json

    ap = argparse.ArgumentParser()
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--count", type=int, default=24)
    args = ap.parse_args()

    data = HERE / "data" / f"seed{args.seed}"
    generate(data, args.count, args.seed)

    table, privacy, details, agreement = [], [], [], []
    texts = {}  # (reader, file) -> text, so no image is read twice
    for method, kind, suffix, reader in METHODS:
        total = Counter()
        leaked = defaultdict(Counter)
        started = time.time()
        for truth_file in sorted(data.glob("*.json")):
            truth = json.loads(truth_file.read_text())
            image = data / (truth_file.stem + suffix)
            text = texts[reader, image] = reader(image)
            result = score_rows(truth, parse(text))
            details += [f"{method} {kind} {truth_file.stem} ({truth['layout']}): {e}"
                        for e in result.pop("errors")]
            total.update(result)
            for label, outbound in (
                ("blocklist", mask.redact(text, truth["pii"]["name"])),
                ("allowlist", mask.payload(text)),
            ):
                found = leaks(truth, outbound)
                leaked[label].update(found)
                leaked[label]["_reports"] += bool(found)
        seconds = (time.time() - started) / args.count
        pct = lambda n: f"{100 * n / total['total']:.1f}%"
        table.append(f"| {method} | {kind} | {pct(total['correct'])} | {pct(total['missed'])} "
                     f"| {pct(total['caught'])} | **{pct(total['silent'])}** | {total['extra']} "
                     f"| {seconds:.1f}s |")
        for label, counts in leaked.items():
            reports = counts.pop("_reports", 0)
            kinds = ", ".join(f"{k} ({n})" for k, n in counts.most_common()) or "none"
            privacy.append(f"| {method} | {kind} | {label} | {reports}/{args.count} | {kinds} |")

    for kind, suffix in (("scan", "_scan.png"), ("photo", "_photo.jpg")):
        for rule, strict in (("strict", True), ("lenient", False)):
            total = Counter()
            unflagged = 0
            for truth_file in sorted(data.glob("*.json")):
                truth = json.loads(truth_file.read_text())
                image = data / (truth_file.stem + suffix)
                rows = cross_check(parse(texts[read.tesseract_text, image]),
                                   parse(texts[read.rapidocr_text, image]), strict)
                result = score_rows(truth, rows)
                details += [f"Both ({rule}) {kind} {truth_file.stem} ({truth['layout']}): {e}"
                            for e in result.pop("errors")]
                total.update(result)
                unflagged += sum(not r.review for r in rows)
            n = total["total"]
            agreement.append(
                f"| {kind} | {rule} | {100 * total['correct'] / n:.1f}% "
                f"| **{total['silent']} of {n}** | {100 * (n - unflagged) / n:.1f}% |")

    report = "\n".join([
        f"# Extraction and masking results (seed {args.seed}, {args.count} synthetic reports)",
        "",
        "## Accuracy per test value",
        "A value counts as correct only if value, unit and both range limits all match.",
        "",
        "| Reader | Input | Correct | Missed | Wrong, flagged | Wrong, silent | Invented | Per report |",
        "|---|---|---|---|---|---|---|---|",
        *table,
        "",
        "## Two readers cross-checked (Tesseract, verified by RapidOCR)",
        "| Input | Rule | Correct | Wrong, silent | Values the user must check |",
        "|---|---|---|---|---|",
        *agreement,
        "",
        "## Personal details that survived masking",
        "| Reader | Input | Method | Reports with a leak | What leaked (count) |",
        "|---|---|---|---|---|",
        *privacy,
        "",
        "## Every error",
        *[f"- {d}" for d in details],
        "",
    ])
    out = HERE / f"results_seed{args.seed}.md"
    out.write_text(report)
    print(report[: report.index("## Every error")])
    print(f"{len(details)} errors listed in {out}")


if __name__ == "__main__":
    main()
