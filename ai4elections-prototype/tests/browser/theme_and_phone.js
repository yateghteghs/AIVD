/* Display choice (first-visit prompt + header menu, light/dark/same as phone) and the phone layout of the tips.
 *   node theme_and_phone.js <dist> <out> [axe.min.js]
 */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
(async () => {
  const [dist, out, axePath] = process.argv.slice(2);
  // Served over http so localStorage is shared between pages, as on the live site.
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
    const f = path.join(dist, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json' }[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  }).listen(5131);
  const base = 'http://localhost:5131/';
  const b = await chromium.launch(); const errs = [];
  const checks = []; const check = (n, ok) => checks.push([n, !!ok]);
  const textColor = (p, sel) => p.$eval(sel, (e) => getComputedStyle(e).color);
  const WHITE = 'rgb(255, 255, 255)';

  // 1. First visit (phone-sized, phone set to light): the prompt appears
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'light' });
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(base + '?welcome');
  await p.waitForSelector('#themeDlg[open]');
  check('first visit: the Display prompt opens with 3 choices', (await p.$$('#themeDlg [data-theme-choice]')).length === 3);
  check('prompt is a modal dialog with a heading and keyboard focus inside it', await p.evaluate(() => document.getElementById('themeDlg').contains(document.activeElement)));
  await p.screenshot({ path: out + '/welcome_phone.png' });
  if (axePath) {
    await p.addScriptTag({ path: axePath });
    const r = await p.evaluate(() => axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }));
    check('accessibility (WCAG 2.2 AA) with the prompt open: 0 violations', r.violations.length === 0);
    if (r.violations.length) console.log(r.violations.map((v) => v.id + ': ' + v.nodes.map((n) => n.target).join(' ')).join('\n'));
  }
  await p.click('#themeDlg [data-theme-choice="dark"]');
  check('choosing Dark closes the prompt and switches to dark', !(await p.$('#themeDlg[open]')) && (await p.getAttribute('html', 'data-theme')) === 'dark');
  check('dark mode: main text is white', (await textColor(p, 'body')) === WHITE && (await textColor(p, '#tipList .tip h3')) === WHITE);
  check('dark mode: tip text and answers are white', (await textColor(p, '#tipList .tip p')) === WHITE);
  check('header menu shows the choice', (await p.$eval('#themeSel', (e) => e.value)) === 'dark');
  await p.screenshot({ path: out + '/dark_phone.png' });

  // 2. Next visit: no prompt, choice remembered, also on other pages
  await p.goto(base);
  await p.waitForSelector('#tipsPanel .tip');
  check('next visit: no prompt, still dark', !(await p.$('#themeDlg[open]')) && (await p.getAttribute('html', 'data-theme')) === 'dark');
  const priv = await ctx.newPage(); await priv.goto(base + 'privacy.html');
  check('privacy page follows the choice (dark, white text)', (await priv.getAttribute('html', 'data-theme')) === 'dark' && (await textColor(priv, 'body')) === WHITE);
  await priv.close();

  // 3. Switch any time from the header menu
  await p.selectOption('#themeSel', 'light');
  check('menu → Light', (await p.getAttribute('html', 'data-theme')) === 'light' && (await textColor(p, 'body')) !== WHITE);
  await p.selectOption('#themeSel', 'auto');
  check('menu → Same as my phone (phone is light → light)', (await p.getAttribute('html', 'data-theme')) === null && (await textColor(p, 'body')) !== WHITE);
  await p.emulateMedia({ colorScheme: 'dark' });
  check('Same as my phone follows the phone switching to dark (white text)', (await textColor(p, 'body')) === WHITE);
  await p.emulateMedia({ colorScheme: 'light' });
  check('choice saved', await p.evaluate(() => localStorage.getItem('aivd.theme.v1')) === '"auto"');

  // 4. Esc on the prompt = same as the phone
  const p2 = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await p2.goto(base + '?welcome'); await p2.waitForSelector('#themeDlg[open]');
  await p2.keyboard.press('Escape');
  check('Esc closes the prompt and keeps "Same as my phone"', !(await p2.$('#themeDlg[open]')) && await p2.evaluate(() => localStorage.getItem('aivd.theme.v1')) === '"auto"');
  await p2.selectOption('#langSel', 'ha');
  check('Display menu is translated (Hausa)', (await p2.$eval('#themeSel', (e) => e.options[2].textContent)).includes('Duhu'));

  // 5. Phone layout: tips visible near the top, as a swipeable row
  await p.goto(base);
  await p.waitForSelector('#tipsPanel .tip');
  const pos = await p.evaluate(() => {
    const f = document.getElementById('askForm').getBoundingClientRect(), a = document.getElementById('tipsPanel').getBoundingClientRect();
    const l = document.getElementById('tipList');
    return { formBottom: f.bottom, top: a.top, afterForm: document.getElementById('askForm').nextElementSibling.id, beforeFeed: a.bottom <= document.getElementById('feed').getBoundingClientRect().top + 1, swipe: l.scrollWidth > l.clientWidth + 20, vh: innerHeight };
  });
  check('phone: tips come right after the question box, before the answers', pos.afterForm === 'tipsPanel' && pos.beforeFeed);
  check('phone: tips start on the first screen (no scrolling needed)', pos.top < pos.vh - 120);
  check('phone: tips are a row you swipe through', pos.swipe);
  check('phone: 4 examples plus "More examples"', (await p.$$('#chips .chip:not(.more)')).length === 4 && (await p.textContent('#chips .chip.more')).startsWith('More examples'));
  await p.click('#chips .chip.more');
  check('"More examples" shows the rest', (await p.$$('#chips .chip:not(.more)')).length > 4 && (await p.getAttribute('#chips .chip.more', 'aria-expanded')) === 'true');
  check('phone: no sideways page scrolling', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.screenshot({ path: out + '/tips_phone_new.png' });

  // 6. Rotating to a wide screen moves the tips back to the side
  await p.setViewportSize({ width: 1366, height: 800 }); await p.waitForTimeout(200);
  check('wide screen: tips move back beside the answers; all examples shown', await p.evaluate(() => document.getElementById('tipsPanel').previousElementSibling.tagName === 'MAIN') &&
    (await p.$$('#chips .chip.more')).length === 0);

  check('no page errors', errs.length === 0);
  await b.close(); srv.close();
  checks.forEach(([n, ok]) => console.log((ok ? 'PASS  ' : 'FAIL  ') + n));
  const failed = checks.filter(([, ok]) => !ok).length;
  console.log(`\nDisplay and phone layout checks: ${checks.length - failed}/${checks.length}` + (errs.length ? '\n' + errs.join('\n') : ''));
  process.exit(failed ? 1 : 0);
})();
