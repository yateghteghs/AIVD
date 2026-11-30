#!/usr/bin/env python3
"""
Read returned native-speaker review workbooks and write data/translations_reviewed.js,
which the app applies on top of the draft translations.

    python3 scripts/import_reviews.py returned/AIVD-review-Yoruba.xlsx [more.xlsx ...]
    python3 scripts/import_reviews.py --check returned/*.xlsx     # report only, write nothing

Per workbook (one language):
  Phrases          OK?=Yes            -> the draft is confirmed as is
                   a correction       -> replaces the draft (whatever OK? says)
                   OK?=No, no text    -> reported, draft kept
                   Unsure / blank     -> reported, draft kept
                   placeholders such as {label} must match the English, or the row is rejected
  How voters ask   -> questions[code] (used by tests/eval_reviewer_questions.js)
  Election words   -> glossary[code]  (extra words the answer engine understands)
  Read me sign-off -> the language becomes "reviewed" only when the sign-off is complete
                      (name + YES) AND every phrase is confirmed or corrected.

Earlier imports for other languages are kept; importing a language again replaces it.
Only the "Credit me as" name is stored (never the reviewer's background or contact details).
"""
import json
import os
import re
import sys
import unicodedata

from openpyxl import load_workbook

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "data", "translations_reviewed.js")
PLACEHOLDER = re.compile(r"\{[a-z]+\}")
NAME_TO_CODE = {"english": "en", "pidgin": "pcm", "nigerian pidgin": "pcm", "yoruba": "yo", "igbo": "ig", "hausa": "ha", "tiv": "tiv"}
EMPTY = {"languages": {}, "ui": {}, "messages": {}, "guardrails": {}, "conflicts": {}, "tips": {}, "glossary": {}, "questions": {}}


def fold(s):
    s = unicodedata.normalize("NFD", str(s).lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return s.replace("ɗ", "d").replace("ƙ", "k").replace("ɓ", "b").replace("ƴ", "y")


def text(v):
    return "" if v is None else str(v).strip()


def load_existing():
    if not os.path.exists(OUT):
        return json.loads(json.dumps(EMPTY))
    src = open(OUT, encoding="utf-8").read()
    start = src.index("/*JSON*/") + len("/*JSON*/")
    end = src.index("/*END*/")
    data = json.loads(src[start:end])
    for k, v in EMPTY.items():
        data.setdefault(k, json.loads(json.dumps(v)))
    return data


def save(data):
    body = json.dumps(data, ensure_ascii=False, indent=1, sort_keys=True)
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("/*\n * Native-speaker review results, written by scripts/import_reviews.py. Do not edit by hand:\n"
                " * fix the workbook and import it again. Applied over the drafts by AIVD.applyReviewed().\n */\n"
                "var AIVD_REVIEWED = /*JSON*/" + body + "/*END*/;\n"
                "if (typeof module !== 'undefined' && module.exports) module.exports = AIVD_REVIEWED;\n")


def language_of(wb, path):
    title = text(wb["Read me"]["A1"].value)  # "AI Voter Desk: Yorùbá review"
    m = re.search(r"AIVD-review-(.+)\.xlsx$", os.path.basename(path))
    for cand in (title.split(":")[-1].replace("review", ""), m.group(1).replace("-", " ") if m else ""):
        c = NAME_TO_CODE.get(fold(cand).strip())
        if c:
            return c
    raise SystemExit("Cannot tell the language of %s (expected a file named AIVD-review-<Language>.xlsx)" % path)


def read_signoff(ws):
    vals = {}
    for row in ws.iter_rows(min_row=1, values_only=True):
        a, b = text(row[0]), text(row[1] if len(row) > 1 else "")
        if a:
            vals[a.split(" (")[0].split(" background")[0]] = b
    return {"name": vals.get("Your name", ""), "date": vals.get("Date", ""),
            "confirmed": fold(vals.get("I confirm", "")) in ("yes", "y", "beeni", "eh", "ee", "i"),
            "credit": vals.get("Credit me as", "")}


def import_workbook(path, data, report):
    wb = load_workbook(path, data_only=True)
    code = language_of(wb, path)
    r = report.setdefault(code, {"file": os.path.basename(path), "confirmed": 0, "corrected": 0, "open": [], "rejected": [], "words": 0, "questions": 0})
    ui, messages, guardrails, conflicts, tips = {}, {}, {}, {}, {}
    total = 0

    for row in wb["Phrases"].iter_rows(min_row=2, values_only=True):
        rid, en, draft, ok, fix = text(row[0]), text(row[3]), text(row[4]), fold(text(row[5])), text(row[6])
        if "|" not in rid:
            continue
        total += 1
        area, key = rid.split("|", 1)
        if fix:
            value, kind = fix, "corrected"
        elif ok == "yes" and draft:
            value, kind = draft, "confirmed"
        else:
            r["open"].append("%s (%s)" % (key, "marked No but no correction" if ok == "no" else "Unsure" if ok == "unsure" else "not answered"))
            continue
        if sorted(set(PLACEHOLDER.findall(en))) != sorted(set(PLACEHOLDER.findall(value))):
            r["rejected"].append("%s: keep %s exactly" % (key, ", ".join(sorted(set(PLACEHOLDER.findall(en)))) or "no {…} placeholders"))
            continue
        if area == "interface" and " | " in en:
            parts = [p.strip() for p in value.split("|")]
            if len(parts) != len(en.split(" | ")) or not all(parts):
                r["rejected"].append("%s: needs %d choices separated by |" % (key, len(en.split(" | "))))
                continue
            value = parts
        r[kind] += 1
        if area == "interface":
            ui[key] = value
        elif area == "answer message":
            messages[key] = value
        elif area == "refusal message":
            guardrails[key] = value
        elif area == "voter tip":
            tips[key] = value
        elif area == "conflict panel":
            cid, part = key.rsplit(".", 1)
            conflicts.setdefault(cid, {})[part] = value

    glossary = {}
    for row in wb["Election words"].iter_rows(min_row=2, values_only=True):
        words, terms = text(row[1]), text(row[3]).split()
        if not words or not terms:
            continue
        for phrase in re.split(r"[,;/\n]", words):
            for w in re.findall(r"[a-z0-9']+", fold(phrase)):
                w = w.strip("'")
                if len(w) >= 3:
                    glossary.setdefault(w, [])
                    glossary[w] += [t for t in terms if t not in glossary[w]]
    r["words"] = len(glossary)

    questions = []
    for row in wb["How voters ask"].iter_rows(min_row=2, values_only=True):
        for q in (text(row[2]), text(row[3])):
            if q:
                questions.append({"topic": text(row[0]), "en": text(row[1]), "text": q})
    r["questions"] = len(questions)

    sign = read_signoff(wb["Read me"])
    complete = bool(sign["name"]) and sign["confirmed"]
    all_done = r["confirmed"] + r["corrected"] == total
    status = "reviewed" if complete and all_done else "draft"
    r["status"] = status
    r["signoff"] = "complete" if complete else "missing (name and YES needed on the Read me tab)"

    # Replace this language's earlier import.
    for section in ("messages", "guardrails", "tips"):
        for k in list(data[section]):
            data[section][k].pop(code, None)
            if not data[section][k]:
                del data[section][k]
    for cid in list(data["conflicts"]):
        data["conflicts"][cid].pop(code, None)
        if not data["conflicts"][cid]:
            del data["conflicts"][cid]
    data["ui"][code] = ui
    for k, v in messages.items():
        data["messages"].setdefault(k, {})[code] = v
    for k, v in guardrails.items():
        data["guardrails"].setdefault(k, {})[code] = v
    for k, v in tips.items():
        data["tips"].setdefault(k, {})[code] = v
    for cid, parts in conflicts.items():
        data["conflicts"].setdefault(cid, {})[code] = parts
    data["glossary"][code] = glossary
    data["questions"][code] = questions
    data["languages"][code] = {"status": status, "reviewer": (sign["credit"] or sign["name"]) if complete else "",
                               "date": sign["date"], "phrases": total, "confirmed": r["confirmed"], "corrected": r["corrected"]}


def main():
    args = sys.argv[1:]
    check = "--check" in args
    files = [a for a in args if not a.startswith("--")]
    if not files:
        raise SystemExit(__doc__)
    data, report = load_existing(), {}
    for f in files:
        import_workbook(f, data, report)
    for code, r in report.items():
        print("\n%s  (%s)" % (r["file"], code))
        print("  confirmed %d, corrected %d, still open %d, rejected %d; %d election words, %d voter questions"
              % (r["confirmed"], r["corrected"], len(r["open"]), len(r["rejected"]), r["words"], r["questions"]))
        print("  sign-off: %s  ->  status: %s" % (r["signoff"], r["status"]))
        for x in r["rejected"]:
            print("  REJECTED  " + x)
        for x in r["open"][:15]:
            print("  open      " + x)
        if len(r["open"]) > 15:
            print("  … and %d more open" % (len(r["open"]) - 15))
    if check:
        print("\n--check: nothing written.")
    else:
        save(data)
        print("\nWrote " + os.path.relpath(OUT, ROOT) + ". Rebuild/redeploy to publish.")


if __name__ == "__main__":
    main()
