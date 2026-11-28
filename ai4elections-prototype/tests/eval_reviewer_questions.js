#!/usr/bin/env node
/*
 * How well does AIVD understand questions written by native-speaker reviewers
 * ("How voters ask" tab, imported by scripts/import_reviews.py)?
 *
 *   node tests/eval_reviewer_questions.js
 *
 * There is no hand-written gold answer for these, so each reviewer question is
 * compared with the English example it paraphrases: it "agrees" when AIVD answers
 * it and its top source matches one of the English question's top 3 sources.
 * Informational: always exits 0 (until reviewers have sent questions, it reports none).
 */
'use strict';
const path = require('path');
const AIVD = require('../engine');
const { provisions, meta } = require('../data/provisions');
const rules = require('../data/rules');
let guidance = null;
try { guidance = require('../data/guidelines'); } catch (e) { /* optional */ }
const languagePack = require('../data/languages').pack;
const reviewed = require('../data/translations_reviewed');
AIVD.applyReviewed(reviewed, { rules, pack: languagePack });
const engine = AIVD.createEngine({ provisions, rules, meta, guidance, languagePack });

const top = (r, n) => (r.citations || []).concat(r.guidance || []).slice(0, n).map((c) => c.id || c.provisionId || c.guidanceId);
const codes = Object.keys(reviewed.questions || {}).filter((c) => (reviewed.questions[c] || []).length);
if (!codes.length) { console.log('No reviewer questions imported yet (scripts/import_reviews.py).'); process.exit(0); }

codes.forEach((code) => {
  const qs = reviewed.questions[code];
  let answered = 0, agrees = 0, refused = 0, detected = 0;
  const misses = [];
  qs.forEach((q) => {
    const r = engine.ask(q.text, { lang: 'auto' });
    const ref = top(engine.ask(q.en, { lang: 'en' }), 3);
    if (r.lang === code) detected++;
    if (r.type === 'refused') refused++;
    if (r.type === 'answer') {
      answered++;
      if (ref.includes(top(r, 1)[0])) agrees++; else misses.push('  differs   ' + q.text);
    } else misses.push('  ' + (r.type === 'refused' ? 'refused ' : 'no answer') + ' ' + q.text);
  });
  const pct = (n) => Math.round((100 * n) / qs.length) + '%';
  console.log(`${code}: ${qs.length} questions | answered ${pct(answered)} | agrees with English ${pct(agrees)} | language detected ${pct(detected)} | refused ${refused}`);
  misses.slice(0, 10).forEach((m) => console.log(m));
});
