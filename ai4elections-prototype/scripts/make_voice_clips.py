#!/usr/bin/env python3
"""
Pre-record Nigerian voice clips with YarnGPT2 (Apache-2.0, saheedniyi/YarnGPT2) for every
fixed text listed by scripts/voice_texts.js: voter tips, messages, refusals, quoted provisions.

    node scripts/voice_texts.js [--provisions s47-3,...] > texts.json
    <python with torch, transformers, outetts, yarngpt> scripts/make_voice_clips.py texts.json \
        --models <dir with YarnGPT2/, wavtokenizer .ckpt and .yaml> --yarngpt <dir containing yarngpt/>

Writes audio/<lang>/<id>.mp3 (32 kbps mono) and data/voice_clips.js. Incremental: a clip is
re-made only when its text changed (same FNV-1a hash as AIVD.hashText in engine.js), and the
manifest is saved after every clip, so a long run can be stopped and resumed.
"""
import argparse, json, os, re, subprocess, sys, tempfile, time

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
MANIFEST = os.path.join(ROOT, 'data', 'voice_clips.js')
AUDIO = os.path.join(ROOT, 'audio')
VOICES = {'en': ('english', 'idera'), 'pcm': ('english', 'idera'), 'yo': ('yoruba', 'yoruba_female2'),
          'ig': ('igbo', 'igbo_female2'), 'ha': ('hausa', 'hausa_female1')}


def fnv(s):   # same as AIVD.hashText: FNV-1a over UTF-16 code units
    h = 0x811c9dc5
    b = s.encode('utf-16-le')
    for i in range(0, len(b), 2):
        h ^= b[i] | (b[i + 1] << 8)
        h = (h * 16777619) & 0xffffffff
    return '%08x' % h


def speakable(text, lang):
    t = text
    t = re.sub(r'\bs\.\s*(\d+[A-Z]?)\((\d+)\)', r'section \1, subsection \2', t)
    t = re.sub(r'\bs\.\s*(\d+[A-Z]?)', r'section \1', t)
    t = re.sub(r'\bparas?\.\s*(\d+)\(([a-z])\)', r'paragraph \1 \2', t)
    t = re.sub(r'\bparas?\.\s*(\d+)', r'paragraph \1', t)
    t = re.sub(r'[₦N](\d{1,3}(?:,\d{3})+|\d+)', lambda m: m.group(1).replace(',', '') + ' naira', t)
    t = re.sub(r'(\d+):00\s*am\b', r'\1 a.m.', t).replace('a.m..', 'a.m.')
    t = t.replace('…', ' ').replace('—', ', ').replace('’', "'")
    t = re.sub(r'[☀-➿⭐⭕️‍🀀-🫿]', '', t)   # emoji are not read out
    if lang in ('en', 'pcm'):
        t = re.sub(r'(\d+)(?:,(\d{3}))+', lambda m: m.group(0).replace(',', ''), t)
    return re.sub(r'\s+', ' ', t).strip()


def sentences(text):
    out = []
    for s in re.split(r'(?<=[.!?;:])\s+', text):
        s = s.strip()
        while len(s) > 220:
            cut = s.rfind(',', 0, 220)
            if cut < 80:
                cut = s.rfind(' ', 0, 220)
            out.append(s[:cut + 1].strip()); s = s[cut + 1:].strip()
        if s:
            out.append(s)
    return out


def load_manifest():
    if not os.path.exists(MANIFEST):
        return {'model': 'YarnGPT2 (Apache-2.0)', 'voices': {k: v[1] for k, v in VOICES.items()}, 'clips': {}}
    src = open(MANIFEST, encoding='utf-8').read()
    return json.loads(src[src.index('/*JSON*/') + 8:src.index('/*END*/')])


def save_manifest(m):
    body = json.dumps(m, ensure_ascii=False, indent=1, sort_keys=True)
    with open(MANIFEST, 'w', encoding='utf-8') as f:
        f.write('/* Pre-recorded Nigerian voice clips (scripts/make_voice_clips.py). id -> { f: file, h: hash of the text, s: seconds }.\n'
                '   Voices: YarnGPT2 (huggingface.co/saheedniyi/YarnGPT2, Apache-2.0). A clip is played only while its hash matches the current text. */\n'
                'var AIVD_VOICE_CLIPS = /*JSON*/' + body + '/*END*/;\n'
                "if (typeof module !== 'undefined' && module.exports) module.exports = AIVD_VOICE_CLIPS;\n")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('texts'); ap.add_argument('--models', required=True); ap.add_argument('--yarngpt', required=True)
    ap.add_argument('--only', default='', help='comma-separated id prefixes, e.g. msg:,guard:,tip:')
    a = ap.parse_args()
    items = json.load(open(a.texts, encoding='utf-8'))
    if a.only:
        items = [x for x in items if any(x['id'].startswith(p) for p in a.only.split(','))]
    m = load_manifest()
    todo = [x for x in items if m['clips'].get(x['id'], {}).get('h') != fnv(x['text'])]
    print('%d clips, %d to make' % (len(items), len(todo)), flush=True)
    if not todo:
        return save_manifest(m)

    sys.path.insert(0, a.yarngpt)
    import numpy as np, soundfile as sf, torch
    from transformers import AutoModelForCausalLM
    from yarngpt.audiotokenizer import AudioTokenizerV2
    torch.set_num_threads(os.cpu_count() or 4)
    tok = AudioTokenizerV2(os.path.join(a.models, 'YarnGPT2'), os.path.join(a.models, 'wavtokenizer_large_speech_320_v2.ckpt'),
                           os.path.join(a.models, 'wavtokenizer.yaml'))
    model = AutoModelForCausalLM.from_pretrained(os.path.join(a.models, 'YarnGPT2'), torch_dtype='auto').to(tok.device)

    def say(text, lang):
        mlang, spk = VOICES[lang]
        ids = tok.tokenize_prompt(tok.create_prompt(text, lang=mlang, speaker_name=spk))
        with torch.no_grad():
            out = model.generate(input_ids=ids, do_sample=True, temperature=0.1, repetition_penalty=1.1, max_length=4000)
        return tok.get_audio(tok.get_codes(out)).squeeze().cpu().numpy().astype(np.float32)

    gap = np.zeros(int(24000 * 0.22), dtype=np.float32)
    for n, x in enumerate(todo, 1):
        t0 = time.time()
        lang = x['lang']
        parts = [say(s, lang) for s in sentences(speakable(x['text'], lang))]
        audio = np.concatenate([np.concatenate([p, gap]) for p in parts]) if parts else gap
        rel = 'audio/%s/%s.mp3' % (lang, re.sub(r'[^a-z0-9-]+', '-', x['id'].rsplit(':', 1)[0] if x['id'].count(':') > 1 else x['id'], flags=re.I).strip('-').lower())
        dst = os.path.join(ROOT, rel); os.makedirs(os.path.dirname(dst), exist_ok=True)
        with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
            sf.write(tmp.name, audio, 24000)
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp.name, '-ac', '1', '-ar', '24000', '-b:a', '32k', dst], check=True)
        m['clips'][x['id']] = {'f': rel, 'h': fnv(x['text']), 's': round(len(audio) / 24000, 1)}
        save_manifest(m)
        print('[%d/%d] %s  %.1fs audio in %.0fs' % (n, len(todo), x['id'], len(audio) / 24000, time.time() - t0), flush=True)


if __name__ == '__main__':
    main()
