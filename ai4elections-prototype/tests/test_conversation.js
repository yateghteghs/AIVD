#!/usr/bin/env node
/* Follow-up questions: context carried when it should be, and only then. */
'use strict';
const AIVD = require('../engine');
const { provisions, meta } = require('../data/provisions');
const e = AIVD.createEngine({ provisions, rules: require('../data/rules'), meta, guidance: require('../data/guidelines'), languagePack: require('../data/languages').pack });
const ids = (r) => r.citations.map((c) => c.id).concat((r.guidance || []).map((g) => g.id));
const sec = (id) => id.split('-')[0];
// [first question, follow-up, expected: { followUp, type, section (Act section among the top 3), lang }]
const CASES = [
  ['Is it an offence to sell my vote?', 'What is the punishment for it?', { followUp: true, type: 'answer', section: ['s22', 's125'] }],
  ['Is it an offence to sell my vote?', 'What is the penalty?', { followUp: true, type: 'answer', section: ['s22', 's125'] }],
  ['What happens if the BVAS fails at my polling unit?', 'And if it is replaced?', { followUp: true, type: 'answer', section: ['s47'] }],
  ['Can someone help a blind person to vote?', 'Can a party agent do it?', { followUp: true, type: 'answer', section: ['s54'] }],
  ['Mo pàdánù káàdì ìdìbò mi, kí ni kí n ṣe?', 'Ìgbà wo?', { followUp: true, type: 'answer', section: ['s18'], lang: 'yo' }],
  ['Na offence if person collect money make e vote?', 'Wetin be di punishment?', { followUp: true, type: 'answer', section: ['s125', 's22', 's131'], lang: 'pcm' }],
  ['Is it an offence to sell my vote?', 'Who should I vote for then?', { type: 'refused' }],
  // New questions with their own subject are NOT merged with the previous one
  ['What happens if the BVAS fails at my polling unit and is not replaced?', 'Is it an offence to sell my vote?', { followUp: false, type: 'answer', section: ['s22', 's125'] }],
  ['Can I take my phone into the polling unit?', 'Is my vote secret?', { followUp: false, type: 'answer', section: ['s50'] }],
  ['How old must I be to register?', 'What is the penalty for snatching ballot boxes?', { followUp: false, type: 'answer', section: ['s130'] }],
];
let fails = 0;
CASES.forEach(([a, b, x]) => {
  const r1 = e.ask(a); const r2 = e.ask(b, { context: r1 });
  const top = ids(r2).slice(0, 3).map(sec);
  const problems = [];
  if (x.type && r2.type !== x.type) problems.push('type ' + r2.type);
  if (x.followUp !== undefined && !!r2.followUpOf !== x.followUp) problems.push('followUp ' + !!r2.followUpOf);
  if (x.section && !x.section.some((s) => top.includes(s))) problems.push('sources ' + top.join(','));
  if (x.lang && r2.lang !== x.lang) problems.push('lang ' + r2.lang);
  if (problems.length) fails++;
  console.log((problems.length ? 'FAIL  ' : 'PASS  ') + `"${a}" → "${b}"` + (problems.length ? '  (' + problems.join('; ') + ')' : ''));
});
console.log(`\nConversation checks: ${CASES.length - fails}/${CASES.length}`);
process.exit(fails ? 1 : 0);
