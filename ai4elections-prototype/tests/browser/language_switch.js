/* Choosing a language re-answers what is already on screen and swaps the example questions. */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [dist, out] = process.argv.slice(2);
  const b = await chromium.launch(); const errs = [];
  const p = await b.newPage({ viewport: { width: 1000, height: 1000 } });
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('file://' + path.join(dist, 'index.html'));
  const checks = []; const check = (n, ok) => checks.push([n, !!ok]);
  const askQ = async (q) => { await p.fill('#q', q); await p.press('#q', 'Enter'); };

  await askQ('Can I take a photo of my ballot with my phone?');
  await askQ('What happens if the BVAS fails at my polling unit and is not replaced?');
  await askQ('Who should I vote for?');
  await p.waitForSelector('#feed .card:nth-child(3)');
  await p.click('#feed .card:nth-child(1) .rate[data-rating="1"]');
  const texts = () => p.$$eval('#feed .answer-text', (els) => els.map((e) => e.textContent));
  const chips = () => p.$$eval('#chips .chip', (els) => els.map((e) => e.textContent));
  const en = await texts(); const chipsEn = await chips();

  await p.selectOption('#langSel', 'yo'); await p.waitForTimeout(200);
  const yo = await texts(); const chipsYo = await chips();
  check('all 3 answers re-rendered in Yorùbá (text changed)', yo.length === 3 && yo.every((x, i) => x !== en[i]));
  check('language tag on cards shows Yorùbá', (await p.$$eval('#feed .card .bubble > .meta', (els) => els.map((e) => e.textContent))).every((x) => x.includes('Yorùbá')));
  check('quoted law stays in English', /\b(the|shall)\b/i.test(await p.textContent('#feed .card:nth-child(2) blockquote')));
  check('conflict panel still shown for the BVAS question', await p.isVisible('#feed .card:nth-child(2) .conflict'));
  check('example questions switched to Yorùbá', chipsYo[0] !== chipsEn[0] && chipsYo.some((c) => /dìbò/.test(c)));
  check('earlier 👍 rating kept after the switch', await p.$eval('#feed .card:nth-child(1) .rate[data-rating="1"]', (e) => e.disabled && e.getAttribute('aria-pressed') === 'true'));
  check('cards not duplicated', (await p.$$('#feed .card')).length === 3);
  await p.screenshot({ path: out + '/language_switch_yo.png' });

  await p.selectOption('#langSel', 'ha'); await p.waitForTimeout(200);
  const ha = await texts();
  check('switching again (Hausa) re-renders again', ha.every((x, i) => x !== yo[i]));
  // In a chat the example chips are hidden; ask the first (now Hausa) example in the message box
  await p.fill('#q', (await chips())[0]); await p.press('#q', 'Enter'); await p.waitForSelector('#feed .card:nth-child(4)');
  check('Hausa example question answers in Hausa', (await p.textContent('#feed .card:nth-child(4) .meta')).includes('Hausa'));
  await p.selectOption('#langSel', 'en'); await p.waitForTimeout(200);
  const back = await texts();
  check('back to English restores the English answers', back.slice(0, 3).every((x, i) => x === en[i]));
  check('no page errors', errs.length === 0);
  await b.close();
  checks.forEach(([n, ok]) => console.log((ok ? 'PASS  ' : 'FAIL  ') + n));
  const failed = checks.filter(([, ok]) => !ok).length;
  console.log(`\nLanguage switch checks: ${checks.length - failed}/${checks.length}` + (errs.length ? '\n' + errs.join('\n') : ''));
  process.exit(failed ? 1 : 0);
})();
