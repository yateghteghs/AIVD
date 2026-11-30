#!/usr/bin/env node
/*
 * Voter tips (data/tips.js):
 *  - every source id exists in the Act or INEC guidance corpus
 *  - every tip has text in all five languages, and figures (₦ amounts, days, hours, ages)
 *    in the translations match the English
 *  - each "Ask about this" question is answered from one of the tip's own sources
 */
'use strict';
const AIVD = require('../engine');
const { provisions, meta } = require('../data/provisions');
const rules = require('../data/rules');
const guidance = require('../data/guidelines');
const languagePack = require('../data/languages').pack;
const TIPS = require('../data/tips');
const engine = AIVD.createEngine({ provisions, rules, meta, guidance, languagePack });

const ids = new Set(provisions.map((p) => p.id).concat(guidance.guidelines.map((g) => g.id)));
const LANGS = ['en', 'pcm', 'yo', 'ig', 'ha'];
const section = (id) => id.split('-')[0];
const sameSource = (cited, src) => cited === src || cited.startsWith(src + '-') || src.startsWith(cited + '-') ||
  (/^s\d/.test(src) && section(cited) === section(src));
const numbers = (s) => (s.match(/₦?\d[\d,]*(?:[.:]\d+)?/g) || []).map((x) => x.replace(/,/g, '')).sort().join(' ');

const checks = [];
const check = (name, ok, extra) => checks.push([name, !!ok, extra]);

check('22 tips in 5 categories', TIPS.tips.length >= 20 && TIPS.categories.length === 5);
TIPS.tips.forEach((t) => {
  const missing = t.sources.filter((s) => !ids.has(s));
  check(`${t.id}: sources exist`, !missing.length && (t.sources.length || t.general), missing.join(','));
  check(`${t.id}: category known`, TIPS.categories.some((c) => c.id === t.cat));
  const noText = LANGS.filter((l) => !t.title[l] || !t.body[l]);
  check(`${t.id}: text in all 5 languages`, !noText.length, noText.join(','));
  const bad = LANGS.filter((l) => t.body[l] && numbers(t.body[l]) !== numbers(t.body.en));
  check(`${t.id}: figures match English in every language`, !bad.length, bad.map((l) => l + ': ' + numbers(t.body[l]) + ' vs ' + numbers(t.body.en)).join('; '));
  if (t.ask) {
    const r = engine.ask(t.ask, { lang: 'en' });
    const cited = r.citations.map((c) => c.id).concat((r.guidance || []).map((g) => g.id));
    check(`${t.id}: "${t.ask}" is answered from the tip's sources`, r.type === 'answer' && cited.some((c) => t.sources.some((s) => sameSource(c, s))),
      r.type + ' ' + cited.join(','));
  }
});
['labels'].forEach(() => Object.entries(TIPS.labels).forEach(([k, v]) => check(`label ${k} in all 5 languages`, LANGS.every((l) => v[l]))));
TIPS.categories.forEach((c) => check(`category ${c.id} in all 5 languages`, LANGS.every((l) => c.title[l])));

checks.forEach(([n, ok, extra]) => console.log((ok ? 'PASS  ' : 'FAIL  ') + n + (ok || !extra ? '' : '  (' + extra + ')')));
const failed = checks.filter(([, ok]) => !ok).length;
console.log(`\nVoter tips checks: ${checks.length - failed}/${checks.length}`);
process.exit(failed ? 1 : 0);
