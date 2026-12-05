# Native-speaker review

One workbook per language. Send each reviewer **only their language's file**.

| File | Language | Current state |
|---|---|---|
| `AIVD-review-Nigerian-Pidgin.xlsx` | Pidgin | draft: confirm or correct |
| `AIVD-review-Yoruba.xlsx` | Yorùbá | draft (8 phrases untranslated) |
| `AIVD-review-Igbo.xlsx` | Igbo | draft (8 phrases untranslated) |
| `AIVD-review-Hausa.xlsx` | Hausa | draft (8 phrases untranslated) |
| `AIVD-review-Tiv.xlsx` | Tiv | no translation yet: the reviewer translates |

Each workbook has four tabs:

1. **Read me**: what to do, and the sign-off (name, date, type YES, "credit me as").
2. **Phrases**: 140 phrases (interface, answers, refusals and the 22 voter tips), each with where it appears, the English, the current draft, **OK?** (Yes / No / Unsure) and **Your correction**.
3. **How voters ask**: 20 topics; the reviewer writes two natural ways people would ask each one.
4. **Election words**: 37 election terms; the reviewer writes the words people actually use.

It takes about 90–120 minutes. Only the yellow cells need input.

## Voice Check (the recorded Nigerian voices)

The app reads tips, replies and law quotes aloud with recorded Nigerian voices (YarnGPT2). A native speaker
should listen to each one. Send them the link for their language; it works on a phone and takes about
15 minutes (39 clips each for Yorùbá, Igbo, Hausa and Pidgin; 84 for English, including the law quotes):

| Language | Link |
|---|---|
| Yorùbá | https://aivd-five.vercel.app/listen?lang=yo |
| Igbo | https://aivd-five.vercel.app/listen?lang=ig |
| Hausa | https://aivd-five.vercel.app/listen?lang=ha |
| Pidgin | https://aivd-five.vercel.app/listen?lang=pcm |
| English | https://aivd-five.vercel.app/listen?lang=en |

For each clip they tap ▶ Play, then ✅ Sounds right, ⚠️ Small problem or ❌ Wrong, with a note for problems.
Answers are kept on their phone until they tap **Send results** (share sheet or a CSV download) or
**Copy** (paste into WhatsApp or email). When the file comes back:

```bash
python3 scripts/import_voice_review.py returned/AIVD-voice-check-yo-*.csv           # report
python3 scripts/import_voice_review.py --apply returned/AIVD-voice-check-yo-*.csv   # record it; switch off clips marked wrong
```

`--apply` writes the verdicts to `review/voice_check.json` and removes clips marked **wrong** from
`data/voice_clips.js`, so the phone's own voice reads that text until it is re-recorded (the report prints
the re-record command). A result only applies to the exact recording that was checked.

## When a workbook comes back

```bash
python3 scripts/import_reviews.py --check returned/AIVD-review-Yoruba.xlsx   # see the report first
python3 scripts/import_reviews.py returned/AIVD-review-Yoruba.xlsx           # write data/translations_reviewed.js
node tests/run.js && node tests/eval_reviewer_questions.js                   # re-test
```

Then commit, push and redeploy. The report lists:

- **open** rows: marked No without a correction, Unsure, or left blank. The draft stays; ask the reviewer about them.
- **rejected** rows: a correction that dropped a placeholder such as `{label}` or `{s}`, or changed the number of `|` choices. Fix the cell and import again.

A language becomes **reviewed**, which removes the "draft" notice in the app, only when every phrase is confirmed or corrected **and** the sign-off is complete. Importing the same language again replaces its previous import. Only the "Credit me as" name is stored in the repository.

## Regenerating the workbooks

After interface text changes:

```bash
node scripts/translations_sheet.js --json /tmp/phrases.json
python3 scripts/review_workbooks.py /tmp/phrases.json review/
```

Tests: `python3 tests/test_review_roundtrip.py` fills a workbook like a reviewer, imports it, and checks that the app uses the result.
