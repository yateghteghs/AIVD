/* Voter tips panel: side panel on desktop, under the answers on phones; contextual tip; languages. */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [dist, out] = process.argv.slice(2);
  const b = await chromium.launch(); const errs = [];
  const checks = []; const check = (n, ok) => checks.push([n, !!ok]);
  const url = 'file://' + path.join(dist, 'index.html');

  // Desktop
  const p = await b.newPage({ viewport: { width: 1366, height: 900 } });
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url);
  await p.waitForSelector('#tipsPanel:not([hidden]) .tip');
  const main = await p.$eval('main', (e) => e.getBoundingClientRect().toJSON());
  const side = await p.$eval('#tipsPanel', (e) => e.getBoundingClientRect().toJSON());
  check('desktop: tips panel is to the right of the answers', side.left >= main.right - 1 && side.top < 300);
  check('desktop: opens on "Before election day" with several tips', (await p.$$('#tipList .tip')).length >= 4 &&
    (await p.$eval('#tipCats button[aria-pressed="true"]', (e) => e.textContent)) === 'Before election day');
  check('every tip shows its source', (await p.$$eval('#tipList .tip-src', (els) => els.every((e) => /Electoral Act 2026, s\. \d+|para\. \d+/.test(e.textContent)))));
  await p.click('#tipCats button:nth-child(5)');
  const fake = await p.$$eval('#tipList .tip h3', (els) => els.map((e) => e.textContent));
  check('topic buttons switch the list (Spot fake news)', fake.includes('Before you forward a message'));
  check('general advice is labelled "not a legal rule"', (await p.textContent('#tipList [data-tip="before-forwarding"] .tip-src')).includes('not a legal rule'));
  check('no contextual tip before any question', await p.$eval('#tipNow', (e) => e.hidden));

  await p.click('#tipCats button:nth-child(2)');
  await p.click('#tipList [data-tip="bvas-fails"] .tip-ask');
  await p.waitForSelector('#feed .card');
  check('"Ask about this" asks AIVD the question', (await p.textContent('#feed .card .q')).includes('BVAS'));
  check('contextual tip appears for the answer ("For your question")', await p.$eval('#tipNow', (e) => !e.hidden && e.textContent.includes('If the BVAS fails')));
  check('desktop: panel scrolls back so "For your question" is visible', await p.$eval('#tipsPanel', (e) => e.scrollTop === 0));
  check('desktop: the in-card tip is hidden (shown in the panel instead)', !(await p.isVisible('#feed .card .card-tip')));
  await p.screenshot({ path: out + '/tips_desktop.png' });

  await p.fill('#q', 'Is it an offence to sell my vote?'); await p.press('#q', 'Enter');
  await p.waitForSelector('#feed .card:nth-child(2)');
  check('contextual tip follows the latest answer (vote selling)', (await p.textContent('#tipNow')).includes('Buying or selling votes'));
  await p.fill('#q', 'Who should I vote for?'); await p.press('#q', 'Enter');
  await p.waitForSelector('#feed .card:nth-child(3)');
  check('no tip for a refused question', await p.$eval('#tipNow', (e) => e.hidden));

  await p.selectOption('#langSel', 'ha'); await p.waitForTimeout(200);
  check('Hausa: panel heading, topics and tips switch', (await p.textContent('#tipsTitle')) === 'Shawarwari ga masu zaɓe' &&
    (await p.textContent('#tipCats')).includes('A ranar zaɓe') && (await p.textContent('#tipList')).includes('Idan BVAS ta lalace'));
  check('Hausa: draft tag on translated tips', (await p.textContent('#tipList .tip-src')).includes('·'));
  check('Hausa: quoted sources stay in English', (await p.textContent('#tipList .tip-src')).includes('Electoral Act 2026'));
  await p.selectOption('#langSel', 'tiv'); await p.waitForTimeout(200);
  check('Tiv: tips fall back to English', (await p.textContent('#tipsTitle')) === 'Voter tips');
  await p.selectOption('#langSel', 'en');

  // The sticky panel must never cover the footer, on short and tall screens, with and without answers.
  for (const [w, h] of [[1280, 650], [1366, 768], [1920, 1080]]) {
    const q = await b.newPage({ viewport: { width: w, height: h } });
    await q.goto(url); await q.waitForSelector('#tipsPanel .tip');
    const overlaps = async () => {
      await q.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await q.waitForTimeout(150);
      return q.evaluate(() => document.getElementById('tipsPanel').getBoundingClientRect().bottom > document.getElementById('siteFooterWrap').getBoundingClientRect().top + 1);
    };
    const empty = await overlaps();
    for (const x of ['What happens if the BVAS fails at my polling unit and is not replaced?', 'Is my vote secret?']) { await q.fill('#q', x); await q.press('#q', 'Enter'); }
    await q.waitForSelector('#feed .card:nth-child(2)');
    check(`${w}x${h}: tips panel does not cover the footer (before and after answers)`, !empty && !(await overlaps()));
    if (w === 1366) await q.screenshot({ path: out + '/tips_footer.png' });
    await q.close();
  }

  // Phone
  const m = await b.newPage({ viewport: { width: 375, height: 800 } });
  m.on('pageerror', (e) => errs.push(e.message));
  await m.goto(url);
  await m.waitForSelector('#tipsPanel:not([hidden]) .tip');
  const mm = await m.$eval('main', (e) => e.getBoundingClientRect().toJSON());
  const ms = await m.$eval('#tipsPanel', (e) => e.getBoundingClientRect().toJSON());
  check('phone: tips sit right under the question box, full width', ms.top >= (await m.$eval('#askForm', (e) => e.getBoundingClientRect().bottom)) - 1 && ms.width > 330);
  check('phone: no sideways scrolling', await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await m.fill('#q', 'Can someone help a blind person to vote?'); await m.press('#q', 'Enter');
  await m.waitForSelector('#feed .card');
  check('phone: the matching tip appears inside the answer card', await m.isVisible('#feed .card .card-tip') &&
    (await m.textContent('#feed .card .card-tip')).includes('Help for blind and disabled voters'));
  await m.screenshot({ path: out + '/tips_phone.png', fullPage: true });

  check('no page errors', errs.length === 0);
  await b.close();
  checks.forEach(([n, ok]) => console.log((ok ? 'PASS  ' : 'FAIL  ') + n));
  const failed = checks.filter(([, ok]) => !ok).length;
  console.log(`\nVoter tips (browser) checks: ${checks.length - failed}/${checks.length}` + (errs.length ? '\n' + errs.join('\n') : ''));
  process.exit(failed ? 1 : 0);
})();
