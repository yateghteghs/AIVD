/* Simplified interface: what a voter sees first, and what is folded away until needed. */
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const [dist] = process.argv.slice(2);
  const url = 'file://' + path.join(dist, 'index.html');
  const b = await chromium.launch(); const errs = [];
  const checks = []; const check = (n, ok) => checks.push([n, !!ok]);
  const vis = (p, sel) => p.isVisible(sel);

  for (const [label, opts] of [['laptop', { viewport: { width: 1366, height: 768 } }], ['phone', devices['Pixel 7']]]) {
    const ctx = await b.newContext(opts); const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(url);
    const header = await p.$$eval('header.top select, header.top button', (els) => els.filter((e) => e.offsetParent).map((e) => e.id));
    check(`${label}: header has only Language and Display`, header.join(',') === 'langSel,themeSel');
    check(`${label}: banner is one plain sentence`, /^✓ Answers come from the official Electoral Act 2026 and INEC guidelines\.$/.test((await p.textContent('#corpusBanner')).trim()));
    check(`${label}: technical source details kept in the footer`, /provisions/.test(await p.textContent('#siteFooter')));
    check(`${label}: "My reports" is in the footer and opens the list`, await vis(p, 'footer #queueBtn') && (await p.click('#queueBtn'), await p.waitForSelector('#queueDlg[open]'), true));
    await p.click('#queueClose');
    check(`${label}: start screen is quiet: no keyboard tip, 4 example questions plus "More examples"`, !(await vis(p, '#kbdTip')) &&
      (await p.$$('#chips .chip:not(.more):not(.quizchip)')).length === 4 && await vis(p, '#chips .chip.more'));

    await p.fill('#q', 'What happens if the BVAS fails at my polling unit and is not replaced?'); await p.press('#q', 'Enter');
    await p.waitForSelector('#feed .card'); await p.waitForTimeout(900);
    const card = '#feed .card';
    check(`${label}: the new question is visible, not under the header`, await p.$eval(card + ' .q', (e) => { const r = e.getBoundingClientRect(), h = document.querySelector('header.top').getBoundingClientRect(); return r.top >= (getComputedStyle(document.querySelector('header.top')).position === 'sticky' ? h.bottom : 0) - 1 && r.top < innerHeight; }));
    check(`${label}: no "Answer" label clutter on answers`, !(await p.$(card + ' .bubble > .meta .tag.answer')));
    check(`${label}: one main source shown open`, (await p.$$eval(card + ' .bubble > ul.cites details[open]', (e) => e.length)) === 1);
    check(`${label}: other sources folded under "More sources (n)"`, /More sources \(\d\)/.test(await p.textContent(card + ' .more-src > summary')) && !(await p.$eval(card + ' .more-src', (d) => d.open)));
    check(`${label}: Listen is one button; speed and voice folded in "Voice settings"`, await vis(p, card + ' .listen-btn') && !(await vis(p, card + ' .speed')) && await vis(p, card + ' .voiceset > summary'));
    check(`${label}: rule conflict shows the conclusion; full texts folded`, await vis(p, card + ' .conflict .resolution') && !(await vis(p, card + ' .conflict .sources')));
    await p.click(card + ' .conflict .cmp > summary');
    check(`${label}: "Compare the texts" opens the full texts`, await vis(p, card + ' .conflict .sources'));
    check(`${label}: no sideways scrolling`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (label === 'phone') check('phone: after a question, the reply, suggestions and message box come before the tips', await p.evaluate(() =>
      document.querySelector('#feed .followup').getBoundingClientRect().bottom <= document.getElementById('tipsPanel').getBoundingClientRect().top + 1 &&
      document.getElementById('tipsPanel').previousElementSibling.id === 'askForm'));
    await ctx.close();
  }
  check('no page errors', errs.length === 0);
  await b.close();
  checks.forEach(([n, ok]) => console.log((ok ? 'PASS  ' : 'FAIL  ') + n));
  const failed = checks.filter(([, ok]) => !ok).length;
  console.log(`\nSimple interface checks: ${checks.length - failed}/${checks.length}` + (errs.length ? '\n' + errs.join('\n') : ''));
  process.exit(failed ? 1 : 0);
})();
