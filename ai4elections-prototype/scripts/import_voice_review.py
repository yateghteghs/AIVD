#!/usr/bin/env python3
"""
Read Voice Check results (the CSV a native speaker sends back from /listen) and act on them.

    python3 scripts/import_voice_review.py returned/AIVD-voice-check-yo-*.csv            # report only
    python3 scripts/import_voice_review.py --apply returned/AIVD-voice-check-yo-*.csv    # record and switch off "wrong" clips

Report: how many clips were marked right / small problem / wrong / not checked, with the
reviewer's notes, and the command to re-record the ones marked wrong.

--apply:
  * writes the verdicts to review/voice_check.json (newest result per clip wins);
  * removes clips marked "wrong" from data/voice_clips.js, so the app reads that text with the
    phone's own voice until the clip is re-recorded. The audio file is left in place.
Clips marked "small problem" stay in use; their notes are listed for re-recording later.
A verdict only counts for the exact recording that was checked (the text hash in the CSV must
still match the manifest), so an old result never switches off a newer recording.
"""
import csv, json, os, sys
from datetime import date

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
MANIFEST = os.path.join(ROOT, 'data', 'voice_clips.js')
LOG = os.path.join(ROOT, 'review', 'voice_check.json')


def load_manifest():
    src = open(MANIFEST, encoding='utf-8').read()
    return src, json.loads(src[src.index('/*JSON*/') + 8:src.index('/*END*/')])


def save_manifest(src, m):
    body = json.dumps(m, ensure_ascii=False, indent=1, sort_keys=True)
    open(MANIFEST, 'w', encoding='utf-8').write(src[:src.index('/*JSON*/') + 8] + body + src[src.index('/*END*/'):])


def main(argv):
    apply = '--apply' in argv
    files = [a for a in argv if not a.startswith('--')]
    if not files:
        print(__doc__); return 2
    src, m = load_manifest()
    clips = m.get('clips', {})
    rows = []
    for f in files:
        with open(f, encoding='utf-8-sig', newline='') as fh:
            text = fh.read()
        start = text.find('clip,lang,hash')   # "Copy" output starts with a summary line
        if start < 0:
            print(f'{f}: not a Voice Check file (no clip,lang,hash header)'); return 1
        for r in csv.DictReader(text[start:].splitlines()):
            if r.get('clip'):
                r['_file'] = os.path.basename(f); rows.append(r)

    by = {'ok': [], 'minor': [], 'wrong': [], '': []}
    stale = []
    for r in rows:
        v = (r.get('verdict') or '').strip()
        cur = clips.get(r['clip'])
        if v and (not cur or cur.get('h') != r.get('hash')):
            stale.append(r); continue
        by.setdefault(v, []).append(r)

    langs = sorted({r['lang'] for r in rows})
    who = sorted({(r.get('reviewer') or '').strip() for r in rows if (r.get('reviewer') or '').strip()})
    print(f"Voice Check: {len(rows)} clips · {', '.join(langs)} · reviewer: {', '.join(who) or '(no name)'}")
    print(f"  ✅ sounds right   {len(by['ok'])}")
    print(f"  ⚠️  small problem  {len(by['minor'])}")
    print(f"  ❌ wrong          {len(by['wrong'])}")
    print(f"  not checked      {len(by[''])}")
    if stale:
        print(f"  ignored          {len(stale)} (the clip was re-recorded or removed since this check)")
    for label, key in (('Wrong', 'wrong'), ('Small problem', 'minor')):
        if by[key]:
            print(f'\n{label}:')
            for r in by[key]:
                print(f"  {r['clip']:<34} {(r.get('note') or '(no note)').strip()}")
                print(f"      text: {r['text'][:110]}")

    if by['wrong']:
        ids = ','.join(r['clip'] for r in by['wrong'])
        print('\nTo re-record the wrong clips after --apply (try respelling the word in the text, or another voice):')
        print(f'  python scripts/make_voice_clips.py texts.json --models <models> --yarngpt <src> --only "{ids}"')

    if not apply:
        print('\n(report only: add --apply to record these results and switch off the clips marked wrong)')
        return 0

    log = json.load(open(LOG, encoding='utf-8')) if os.path.exists(LOG) else {'clips': {}}
    today = date.today().isoformat()
    for r in rows:
        v = (r.get('verdict') or '').strip()
        if not v or r in stale:
            continue
        log['clips'][r['clip']] = {'verdict': v, 'hash': r['hash'], 'note': (r.get('note') or '').strip(),
                                   'reviewer': (r.get('reviewer') or '').strip(), 'checked': today}
    os.makedirs(os.path.dirname(LOG), exist_ok=True)
    json.dump(log, open(LOG, 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=True)
    off = [r['clip'] for r in by['wrong'] if r['clip'] in clips]
    for cid in off:
        del clips[cid]
    if off:
        save_manifest(src, m)
    print(f'\nRecorded {sum(1 for r in rows if (r.get("verdict") or "").strip() and r not in stale)} verdicts in review/voice_check.json; '
          f'switched off {len(off)} clip(s) marked wrong (the phone voice reads them until re-recorded).')
    print('Then: rebuild, run the tests, commit and push.')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
