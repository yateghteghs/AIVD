#!/usr/bin/env node
/*
 * Lists every fixed text that gets a pre-recorded Nigerian voice clip, as JSON:
 *   [{ id, lang, text }]
 * ids:  tip:<tipId>:<lang>   msg:<key>:<lang>   guard:<id>:<lang>   prov:<provisionId>
 * Used by scripts/make_voice_clips.py. The app computes the same hash of the same text,
 * so a clip is only played if the text it was recorded from is still the text on screen.
 *
 *   node scripts/voice_texts.js [--provisions s47-3,s12-1,...] > texts.json
 */
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');
const AIVD = require(path.join(root, 'engine.js'));
const rules = require(path.join(root, 'data', 'rules.js'));
const L = require(path.join(root, 'data', 'languages.js'));
const TIPS = require(path.join(root, 'data', 'tips.js'));
const { provisions, meta } = require(path.join(root, 'data', 'provisions.js'));
let reviewed = null;
try { reviewed = require(path.join(root, 'data', 'translations_reviewed.js')); } catch (e) { /* none */ }
AIVD.applyReviewed(reviewed, { rules, tips: TIPS, ui: L.ui });

const LANGS = ['en', 'pcm', 'yo', 'ig', 'ha'];

// Every clip text. provisionIds: which law quotes are recorded (default: those already in the manifest).
function voiceTexts(provisionIds) {
const out = [];
const add = (id, lang, text) => { if (text && String(text).trim()) out.push({ id, lang, text: String(text).trim() }); };

TIPS.tips.forEach((t) => LANGS.forEach((l) => t.title[l] && t.body[l] && add(`tip:${t.id}:${l}`, l, AIVD.tipSpeech(t, l))));
['notCovered', 'caveat', 'guidanceCaveat', 'audioLead', 'offTopic'].concat(Object.keys(rules.messages).filter((k) => /^chat_/.test(k) && k !== 'chat_funFact')).forEach((k) => LANGS.forEach((l) => rules.messages[k] && rules.messages[k][l] && add(`msg:${k}:${l}`, l, rules.messages[k][l])));
rules.guardrails.forEach((g) => LANGS.forEach((l) => g.message[l] && add(`guard:${g.id}:${l}`, l, g.message[l])));

const want = provisionIds || [];
provisions.filter((p) => want.includes(p.id)).forEach((p) => add('prov:' + p.id, 'en', AIVD.provisionSpeech(p, meta.actName)));
return out;
}
module.exports = { voiceTexts };

if (require.main === module) {
  const at = process.argv.indexOf('--provisions');
  process.stdout.write(JSON.stringify(voiceTexts(at > 0 ? process.argv[at + 1].split(',') : []), null, 1));
}
