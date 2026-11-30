#!/usr/bin/env python3
"""Round trip: build a workbook, fill it in like a reviewer, import it, check the app uses it.
Runs in a temporary copy of data/translations_reviewed.js, so the real file is untouched."""
import json, os, shutil, subprocess, sys, tempfile
from openpyxl import load_workbook

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "data", "translations_reviewed.js")
tmp = tempfile.mkdtemp()
backup = os.path.join(tmp, "backup.js")
shutil.copy(OUT, backup)
checks = []
check = lambda name, ok: checks.append((name, bool(ok)))
try:
    subprocess.run(["node", "scripts/translations_sheet.js", "--json", tmp + "/p.json"], cwd=ROOT, check=True, capture_output=True)
    subprocess.run([sys.executable, "scripts/review_workbooks.py", tmp + "/p.json", tmp], cwd=ROOT, check=True, capture_output=True)
    path = tmp + "/AIVD-review-Yoruba.xlsx"
    wb = load_workbook(path)
    ws = wb["Phrases"]
    for row in ws.iter_rows(min_row=2):
        key = row[0].value.split("|", 1)[1]
        if key == "ask":
            row[6].value = "Béèrè ìbéèrè"            # correction
        elif key == "extractiveLead":
            row[6].value = "Ohun tí òfin sọ ({label}):"  # correction keeping placeholder
        elif key == "guidanceLead":
            row[6].value = "INEC sọ pé:"              # drops {…}? (checked below)
        elif key == "register-once.title":
            row[6].value = "Forúkọsílẹ̀ lẹ́ẹ̀kan péré"   # correction to a voter tip
        elif key == "voting_advice":
            row[5].value = "No"                        # no correction -> open
        elif row[4].value:
            row[5].value = "Yes"
        else:
            row[6].value = "(yo) " + row[3].value     # untranslated: give a translation (keeps placeholders)
    guidance_has_ph = "{" in next(r[3].value for r in ws.iter_rows(min_row=2) if r[0].value.endswith("|guidanceLead"))
    q = wb["How voters ask"]
    q["C2"], q["D2"] = "Báwo ni mo ṣe lè forúkọsílẹ̀ láti dìbò?", "Ṣé mo lè forukosile fun idibo?"
    q["C6"] = "Níbo ni mo ti lè gba káàdì ìdìbò mi?"
    w = wb["Election words"]
    w["B6"] = "káàdì ìdìbò, PVC, kaadi alalope"
    rm = wb["Read me"]
    for r in rm.iter_rows(min_row=1):
        lab = r[0].value or ""
        if lab == "Your name": r[1].value = "Test Reviewer"
        if lab == "Date": r[1].value = "2026-12-01"
        if lab.startswith("I confirm"): r[1].value = "YES"
        if lab == "Credit me as": r[1].value = "T. Reviewer"
    wb.save(path)

    out = subprocess.run([sys.executable, "scripts/import_reviews.py", path], cwd=ROOT, capture_output=True, text=True)
    print(out.stdout)
    check("import runs", out.returncode == 0)
    check("open item reported (No without correction)", "voting_advice (marked No but no correction)" in out.stdout)
    check("placeholder dropped -> row rejected" if guidance_has_ph else "guidanceLead accepted", ("REJECTED  guidanceLead" in out.stdout) == guidance_has_ph)
    check("one open item keeps status at draft despite sign-off", "status: draft" in out.stdout)

    js = r"""
      const A=require('./engine'); const rules=require('./data/rules'); const L=require('./data/languages'); const rev=require('./data/translations_reviewed');
      const langs=JSON.parse(JSON.stringify(L.languages)); const ui={yo:Object.assign({},L.ui.yo)};
      A.applyReviewed(rev,{languages:langs,ui,rules,pack:L.pack}); const T=require('./data/tips'); A.applyReviewed(rev,{tips:T});
      const {provisions,meta}=require('./data/provisions');
      const e=A.createEngine({provisions,rules,meta,guidance:require('./data/guidelines'),languagePack:L.pack});
      const r=e.ask('Báwo ni mo ṣe lè forúkọsílẹ̀ láti dìbò?',{lang:'yo'});
      console.log(JSON.stringify({ask:ui.yo.ask, status:langs.find(l=>l.code==='yo').status, lead:rules.messages.extractiveLead.yo,
        lex:L.pack.lexicon['alalope'], tip:T.tips.find(x=>x.id==='register-once').title.yo, type:r.type, text:(r.answer||r.message||'').slice(0,60)}));"""
    res = json.loads(subprocess.run(["node", "-e", js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    print(res)
    check("corrected interface text used by the app", res["ask"] == "Béèrè ìbéèrè")
    check("corrected answer message used by the engine", res["lead"] == "Ohun tí òfin sọ ({label}):")
    check("reviewer's election words added to the vocabulary", res["lex"] and "card" in res["lex"])
    check("reviewer question answered", res["type"] == "answer")
    check("corrected voter tip used by the tips panel", res["tip"] == "Forúkọsílẹ̀ lẹ́ẹ̀kan péré")
    check("status still draft", res["status"] == "draft")

    # Fix the open item: now everything is confirmed and signed off -> reviewed
    wb = load_workbook(path)
    for row in wb["Phrases"].iter_rows(min_row=2):
        k = row[0].value.split("|", 1)[1]
        if k == "voting_advice": row[6].value = "AIVD kò lè sọ ẹni tí o yẹ kí o dìbò fún."
        if k == "guidanceLead": row[6].value = None; row[5].value = "Yes"
    wb.save(path)
    out = subprocess.run([sys.executable, "scripts/import_reviews.py", path], cwd=ROOT, capture_output=True, text=True)
    check("complete review + sign-off -> status reviewed", "status: reviewed" in out.stdout)
    data = open(OUT, encoding="utf-8").read()
    check("only the credit name is stored", "T. Reviewer" in data and "Test Reviewer" not in data)
    ev = subprocess.run(["node", "tests/eval_reviewer_questions.js"], cwd=ROOT, capture_output=True, text=True)
    print(ev.stdout)
    check("reviewer-question evaluation runs", ev.returncode == 0 and "yo: 3 questions" in ev.stdout)
finally:
    shutil.copy(backup, OUT)
    shutil.rmtree(tmp)

for n, ok in checks:
    print(("PASS  " if ok else "FAIL  ") + n)
failed = sum(1 for _, ok in checks if not ok)
print("\nReview round-trip checks: %d/%d" % (len(checks) - failed, len(checks)))
sys.exit(1 if failed else 0)
