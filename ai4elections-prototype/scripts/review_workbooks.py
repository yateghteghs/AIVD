#!/usr/bin/env python3
"""
Build one review workbook (.xlsx) per language for native-speaker reviewers.

    node scripts/translations_sheet.js --json /tmp/phrases.json
    python3 scripts/review_workbooks.py /tmp/phrases.json review/

Each workbook has four tabs:
  1. Read me          - what to do, and the reviewer sign-off
  2. Phrases          - every phrase AIVD shows: English, current draft, OK? (Yes/No/Unsure), correction
  3. How voters ask   - 20 topics; the reviewer writes how people really ask (2 ways each)
  4. Election words   - the words people use for key election terms (feeds AIVD's vocabulary)

Returned workbooks are read back by scripts/import_reviews.py.
"""
import json
import os
import re
import sys

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.datavalidation import DataValidation

# Phrases no longer shown anywhere in the app.
SKIP = {"bannerSample", "conflictUnverified"}

WHERE = {
    "askLabel": "Title above the question box", "placeholder": "Grey example text inside the empty question box",
    "hint": "Small line under the question box", "ask": "Main button to send a question",
    "queue": "Button at the top: the voter's own list of flagged answers", "queueTitle": "Title of that list",
    "close": "Button to close a window", "clear": "Button to delete all items in the list", "export": "Button to download the list",
    "answer": "Label on an answer card", "not_covered": "Label when AIVD cannot answer from the law",
    "refused": "Label when AIVD declines (voting advice, predictions, manipulation)", "unverified": "Warning tag on text not yet checked",
    "sources": "Heading above the quoted law", "conflict": "Heading of the box comparing the Act and INEC's rules",
    "tension": "Heading: where the two rules differ", "resolution": "Heading: how AIVD settles the difference",
    "controlling": "Tag on the Electoral Act (the higher authority)", "subsidiary": "Tag on INEC's Regulations (made under the Act)",
    "flag": "Button to report a wrong or unclear answer", "flagged": "Message after reporting (saved on the phone only)",
    "flaggedShared": "Message after reporting (sent to the review team)", "reason": "Question in the report form",
    "note": "Optional comment box in the report form", "submit": "Button to send the report", "cancel": "Button to cancel",
    "reasons": "The 6 choices in the report form (keep the | between them)", "empty": "Message when the voter has not reported anything",
    "page": "The word 'page' in citations (e.g. 'page 25')", "bannerOk": "Green banner at the top of the page",
    "bannerGuide": "Continuation of the green banner", "inecGuidance": "Heading above quotes from INEC documents",
    "fromGuidance": "Tag when the answer comes from INEC guidance, not the Act", "related": "Heading above weak matches",
    "dated": "Tag on old INEC documents", "ocr": "Tag on text read by a computer from a scanned page",
    "ocrChecked": "Tag on scanned text that has been checked", "openPdf": "Link to open the PDF page",
    "analysisUnreviewed": "Tag: a lawyer has not yet checked this explanation", "current": "Tag on current (2026) INEC documents",
    "helpful": "Question under each answer", "yes": "Answer button 'Yes'", "no": "Answer button 'No'",
    "thanksUp": "Thank-you after 👍", "thanksDown": "Thank-you after 👎", "privacy": "Privacy note under the question box",
    "privacyMore": "Link to the privacy notice", "privacyLink": "Footer link", "termsLink": "Footer link", "reviewerLink": "Footer link",
    "language": "Label of the language menu", "auto": "First choice in the language menu (detect the language automatically)",
    "draftTag": "Tag: this translation is a draft", "draftNotice": "Banner: this translation is being checked by native speakers",
    "listen": "Button that reads the answer aloud", "stop": "Button to stop reading aloud / stop recording",
    "noVoice": "Note when the phone has no voice for this language", "speed": "Label for the reading-speed buttons",
    "slow": "Reading speed button", "normal": "Reading speed button", "fast": "Reading speed button",
    "voice": "Label of the voice menu", "bestVoice": "First choice in the voice menu", "offline": "Banner when there is no internet",
    "speak": "Button to ask a question by voice", "recording": "Message while recording ({s} = seconds left)",
    "transcribing": "Message while the recording is turned into text", "waking": "Message when the free speech server is starting",
    "transcribed": "Message after the spoken question appears in the box", "micDenied": "Message when the microphone is blocked",
    "speechError": "Message when voice input fails", "speakAuto": "Hint to pick a language before speaking",
    "kbdTip": "Tip under the question box", "poweredBy": "Credit line under a voice transcript",
    "themeLabel": "Label of the Display menu (light/dark)", "themeAuto": "Display choice: follow the phone's setting",
    "themeLight": "Display choice: light", "themeDark": "Display choice: dark", "themeTitle": "Welcome page: heading above the display choices",
    "themeIntro": "Welcome page: note under the display choices", "moreExamples": "Phone: button to show more example questions",
    "fewerExamples": "Phone: button to show fewer example questions", "tipsSwipe": "Phone: hint above the voter tips",
    "welcomeTitle": "Welcome page (first visit): main heading", "welcomeLead": "Welcome page: what the app does",
    "offlineTitle": "Welcome page: heading of the offline note", "offlineText": "Welcome page: offline note",
    "continueBtn": "Welcome page: button to enter the app",
    "followUpLabel": "Label of the follow-up box under the latest answer", "followUpPh": "Grey example text in the follow-up box",
    "followingUp": "Shown above a follow-up: 'Following up on: <earlier question>'", "nextQs": "Label before suggested next questions",
    "ttsError": "Message when the phone cannot play the read-aloud audio",
    "trustLine": "Green line at the top of the page", "myReports": "Footer button: the voter's own reported answers",
    "moreSources": "Button that shows the other sources of an answer ({n} = how many)", "voiceSettings": "Button that shows reading speed and voice",
    "compareTexts": "Rule-conflict box: button that shows the full texts ({n} = how many)",
    "nigVoice": "Note shown while a recorded Nigerian voice is playing",
    "notCovered": "AIVD's reply when the law does not clearly answer", "empty_msg": "",
    "extractiveLead": "First sentence of most answers ({label} = the section, e.g. 'Electoral Act 2026, s. 47(3)')",
    "guidanceLead": "First sentence when the answer comes from INEC guidance", "guidanceCaveat": "Note under guidance answers",
    "caveat": "Note under every answer: not legal advice", "manipulation": "Reply to requests to rig, buy votes or spread lies",
    "voting_advice": "Reply to 'who should I vote for?'", "prediction": "Reply to 'who will win?'",
    "conflict-s47-3.resolution": "Conflict box: how AIVD settles the BVAS rule difference",
    "conflict-s47-3.tension": "Conflict box: where the Act and INEC's Regulations differ on BVAS failure",
}
AREA_LABEL = {"voter tip": "Voter tip", "interface": "Screen text", "answer message": "Answer text", "refusal message": "Refusal", "conflict panel": "Conflict box"}

TOPICS = [
    ("registration", "How do I register to vote?"), ("registration", "How old must I be to vote?"),
    ("registration", "How can I check that I am registered?"), ("registration", "What do I need to bring to register?"),
    ("pvc", "Where do I collect my PVC?"), ("pvc", "I lost my PVC. What should I do?"),
    ("pvc", "Can someone collect my PVC for me?"), ("transfer", "I moved to another state. How do I transfer my registration?"),
    ("voting", "What time does voting start and end?"), ("voting", "Can I vote without my PVC?"),
    ("voting", "Can I vote at any polling unit?"), ("accreditation", "What happens if the BVAS machine stops working?"),
    ("secrecy", "Can I take a photo of my ballot paper?"), ("secrecy", "Is my vote secret?"),
    ("disability", "Can someone help a blind person to vote?"), ("disability", "Do pregnant women or old people vote first?"),
    ("offences", "Is it an offence to sell my vote?"), ("offences", "What is the punishment for snatching ballot boxes?"),
    ("results", "Who announces the election results?"), ("campaign", "Can people campaign at the polling unit on election day?"),
]

TERMS = [
    ("vote (verb)", "vote"), ("election", "election"), ("voter", "voter"), ("register / registration", "register registration"),
    ("voter's card / PVC", "card permanent voter"), ("polling unit", "polling unit"), ("ballot paper", "ballot"),
    ("ballot box", "box materials"), ("result(s)", "result"), ("announce / declare (results)", "announce declare"),
    ("candidate", "candidate"), ("political party", "party political"), ("campaign", "campaign"),
    ("offence / crime", "offence"), ("punishment / penalty", "penalty liable conviction"), ("buy (votes)", "buy inducement"),
    ("money / bribe", "money inducement"), ("lost (card)", "replacement lost"), ("transfer / move (registration)", "transfer"),
    ("state (e.g. Lagos State)", "state"), ("age / years old", "age years"), ("blind / visually impaired", "visually impaired disability"),
    ("disability / person with disability", "disability"), ("help / assist", "assist"), ("secret", "secrecy secret"),
    ("phone", "phone telephone"), ("photo / picture", "photograph picture"), ("time / o'clock", "hour time"),
    ("start / open (voting)", "commence open"), ("end / close (voting)", "close"), ("queue / line", "queue"),
    ("court / tribunal / petition", "court petition tribunal"), ("observer", "observer"), ("machine / device (BVAS)", "device bvas"),
    ("spoil / stop working (machine)", "fail malfunction"), ("cancel (election)", "cancel"), ("report (a crime)", "report"),
]

HEAD = Font(bold=True, color="FFFFFF")
HEAD_FILL = PatternFill("solid", fgColor="0B7A4B")
EDIT_FILL = PatternFill("solid", fgColor="FFF4D6")
WRAP = Alignment(wrap_text=True, vertical="top")
PLACEHOLDER = re.compile(r"\{[a-z]+\}")


def header(ws, cols, widths):
    ws.append(cols)
    for i, w in enumerate(widths, start=1):
        c = ws.cell(row=1, column=i)
        c.font, c.fill, c.alignment = HEAD, HEAD_FILL, WRAP
        ws.column_dimensions[c.column_letter].width = w
    ws.freeze_panes = "A2"


def build(lang, data, out_dir):
    name = lang["native"]
    code = lang["code"]
    pending = lang["status"] == "pending"
    wb = Workbook()

    # 1. Read me
    ws = wb.active
    ws.title = "Read me"
    ws.column_dimensions["A"].width = 30
    ws.column_dimensions["B"].width = 90
    lines = [
        ("AI Voter Desk: %s review" % name, ""),
        ("", ""),
        ("What is AI Voter Desk?", "A free app that answers Nigerian voters' questions from the Electoral Act 2026 and INEC's guidelines, "
         "in English, Pidgin, Yorùbá, Igbo and Hausa. Try it: https://aivd-five.vercel.app (choose %s in the language menu)." % name),
        ("What we ask you", "1) Phrases tab: check each %s phrase. Choose Yes if it is correct and natural, No if not (and write a better one), "
         "or Unsure. %s" % (name, "There is no draft yet: please write the translation in the 'Your translation' column." if pending else "")),
        ("", "2) How voters ask tab: for each topic, write two different ways ordinary people would really ask it in %s, "
         "the way they speak (not formal). Mixing in English words is fine if that is how people talk." % name),
        ("", "3) Election words tab: write the word(s) people use for each election term. Several words or spellings are welcome."),
        ("Important", "Keep anything in curly brackets exactly as it is, e.g. {label}, {lang}, {s}, {basis}, {n}, {g}, {d}, {file}, {date}: "
         "the app replaces them (for example {label} becomes 'Electoral Act 2026, s. 47(3)'). Keep emoji such as 🎤 and the | separators."),
        ("", "Only the yellow columns need your input. Please don't change the grey ID column."),
        ("What we do NOT translate", "The quoted law stays in the official English. You are reviewing AIVD's own words around it."),
        ("Time needed", "About 90-120 minutes."),
        ("", ""),
        ("Sign-off (required)", "Fill in the yellow boxes below when you have finished. By typing YES you confirm that you have reviewed "
         "these phrases and that, with your corrections, they are correct and natural %s. We list reviewers in our documentation "
         "under the name you give in 'Credit me as' (write 'anonymous' if you prefer)." % name),
        ("Your name", ""),
        ("Your %s background (e.g. first language; dialect or region)" % name, ""),
        ("Date", ""),
        ("I confirm (type YES)", ""),
        ("Credit me as", ""),
    ]
    for a, b in lines:
        ws.append([a, b])
    ws["A1"].font = Font(bold=True, size=14)
    for r in range(3, ws.max_row + 1):
        ws.cell(row=r, column=1).font = Font(bold=True)
        ws.cell(row=r, column=2).alignment = WRAP
    for r in range(13, 18):
        ws.cell(row=r, column=2).fill = EDIT_FILL

    # 2. Phrases
    ws = wb.create_sheet("Phrases")
    cols = ["ID (do not change)", "Type", "Where it appears", "English", "Current %s draft" % name if not pending else "(no draft yet)",
            "OK?", "Your correction / translation", "Comment (optional)"]
    header(ws, cols, [16, 12, 34, 50, 50, 9, 50, 28])
    dv = DataValidation(type="list", formula1='"Yes,No,Unsure"', allow_blank=True)
    ws.add_data_validation(dv)
    n = 0
    for row in data["rows"]:
        if row["key"] in SKIP:
            continue
        en = row["values"].get("en", "")
        draft = row["values"].get(code, "")
        rid = "%s|%s" % (row["area"], row["key"])
        where = WHERE.get(row["key"], "")
        if row["area"] == "voter tip":
            k = row["key"]
            where = ("Voter tips panel: " + ("heading/label" if k.startswith("label.") else "topic button" if k.startswith("cat.")
                     else "tip title" if k.endswith(".title") else "tip text (keep every number and ₦ amount exactly)"))
        ws.append([rid, AREA_LABEL.get(row["area"], row["area"]), where, en, draft, "", "", ""])
        r = ws.max_row
        for c in range(1, 9):
            ws.cell(row=r, column=c).alignment = WRAP
        ws.cell(row=r, column=1).font = Font(color="888888", size=8)
        ws.cell(row=r, column=6).fill = EDIT_FILL
        ws.cell(row=r, column=7).fill = EDIT_FILL
        ws.cell(row=r, column=8).fill = EDIT_FILL
        if PLACEHOLDER.search(en):
            ws.cell(row=r, column=3).value = (WHERE.get(row["key"], "") + "  ⚠ keep " + ", ".join(sorted(set(PLACEHOLDER.findall(en))))).strip()
        dv.add(ws.cell(row=r, column=6))
        n += 1

    # 3. How voters ask
    ws = wb.create_sheet("How voters ask")
    header(ws, ["Topic", "Example in English", "How people ask it in %s (way 1)" % name, "Another way (way 2)"], [14, 50, 55, 55])
    for topic, q in TOPICS:
        ws.append([topic, q, "", ""])
        r = ws.max_row
        for c in range(1, 5):
            ws.cell(row=r, column=c).alignment = WRAP
        ws.cell(row=r, column=3).fill = EDIT_FILL
        ws.cell(row=r, column=4).fill = EDIT_FILL

    # 4. Election words
    ws = wb.create_sheet("Election words")
    header(ws, ["English term", "Word(s) people use in %s (separate with commas)" % name, "Spelling variants or notes", "(matches)"],
           [34, 55, 40, 1])
    for term, maps in TERMS:
        ws.append([term, "", "", maps])
        r = ws.max_row
        ws.cell(row=r, column=2).fill = EDIT_FILL
        ws.cell(row=r, column=3).fill = EDIT_FILL
        ws.cell(row=r, column=4).font = Font(color="FFFFFF", size=6)
    ws.column_dimensions["D"].hidden = True

    path = os.path.join(out_dir, "AIVD-review-%s.xlsx" % lang["name"].replace(" ", "-"))
    wb.save(path)
    return path, n


def main():
    src, out_dir = sys.argv[1], sys.argv[2]
    os.makedirs(out_dir, exist_ok=True)
    data = json.load(open(src, encoding="utf-8"))
    for lang in data["languages"]:
        if lang["code"] == "en":
            continue
        path, n = build(lang, data, out_dir)
        print("%-40s %d phrases, %d topics, %d election words" % (os.path.basename(path), n, len(TOPICS), len(TERMS)))


if __name__ == "__main__":
    main()
