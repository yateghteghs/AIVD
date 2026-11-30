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
  check('first visit: a full-screen welcome page opens before the app', await p.evaluate(() => {
    const r = document.getElementById('themeDlg').getBoundingClientRect(); return r.width >= innerWidth - 1 && r.height >= innerHeight - 1; }));
  check('welcome page offers Light, Dark and Same as my device', (await p.$$('#themeDlg [data-theme-choice]')).length === 3);
  check('welcome page says the app works offline after this first visit', /without internet/.test(await p.textContent('#themeDlg .offline-card')) && /first visit/.test(await p.textContent('#themeDlg .offline-card')));
  check('the app behind is inert until Continue (focus stays in the welcome page)', await p.evaluate(() => document.getElementById('themeDlg').contains(document.activeElement)));
  check('the welcome page opens at the top', await p.$eval('#themeDlg', (e) => e.scrollTop === 0));
  await p.screenshot({ path: out + '/welcome_phone.png' });
  if (axePath) {
    await p.addScriptTag({ path: axePath });
    const r = await p.evaluate(() => axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }));
    check('accessibility (WCAG 2.2 AA) of the welcome page: 0 violations', r.violations.length === 0);
    if (r.violations.length) console.log(r.violations.map((v) => v.id + ': ' + v.nodes.map((n) => n.target).join(' ')).join('\n'));
  }
  await p.click('#themeDlg [data-theme-choice="dark"]');
  check('choosing Dark previews it at once, welcome page stays open', (await p.getAttribute('html', 'data-theme')) === 'dark' && !!(await p.$('#themeDlg[open]')) &&
    (await p.getAttribute('#themeDlg [data-theme-choice="dark"]', 'aria-pressed')) === 'true');
  check('welcome page text is white in dark', (await textColor(p, '#welcomeTitle')) === WHITE && (await textColor(p, '#themeDlg .offline-card p')) === WHITE);
  await p.screenshot({ path: out + '/welcome_dark.png' });
  await p.selectOption('#welcomeLang', 'yo');
  check('language can be chosen on the welcome page (Yoruba)', (await p.textContent('#welcomeTitle')).includes('káàbọ̀') && (await p.$eval('#langSel', (e) => e.value)) === 'yo');
  await p.selectOption('#welcomeLang', 'en');
  await p.click('#welcomeGo');
  check('Continue enters the app in dark mode', !(await p.$('#themeDlg[open]')) && (await p.getAttribute('html', 'data-theme')) === 'dark' &&
    await p.evaluate(() => localStorage.getItem('aivd.theme.v1')) === '"dark"');
  check('dark mode: main text is white', (await textColor(p, 'body')) === WHITE && (await textColor(p, '#tipList .tip h3')) === WHITE);
  check('dark mode: tip text and answers are white', (await textColor(p, '#tipList .tip p')) === WHITE);
  check('header menu shows the choice', (await p.$eval('#themeSel', (e) => e.value)) === 'dark');
  await p.screenshot({ path: out + '/dark_phone.png' });

  // 1b. Laptop and desktop: two columns, everything (incl. Continue) on one screen
  for (const [w, h] of [[1280, 720], [1366, 768], [1920, 1080]]) {
    const L = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
    L.on('pageerror', (e) => errs.push(e.message));
    await L.goto(base + '?welcome'); await L.waitForSelector('#themeDlg[open]');
    const lay = await L.evaluate(() => {
      const d = document.getElementById('themeDlg'), i = document.querySelector('.welcome-intro').getBoundingClientRect(), c = document.querySelector('.welcome-choose').getBoundingClientRect();
      const go = document.getElementById('welcomeGo').getBoundingClientRect();
      return { fits: d.scrollHeight <= d.clientHeight + 1, twoCols: c.left >= i.right, goVisible: go.bottom <= innerHeight };
    });
    check(`${w}x${h}: welcome page in two columns, Continue visible without scrolling`, lay.fits && lay.twoCols && lay.goVisible);
    if (w === 1366) { await L.screenshot({ path: out + '/welcome_laptop.png' }); await L.click('[data-theme-choice="dark"]'); await L.screenshot({ path: out + '/welcome_laptop_dark.png' }); }
    await L.close();
  }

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
  check('menu → Same as my device (device is light → light)', (await p.getAttribute('html', 'data-theme')) === null && (await textColor(p, 'body')) !== WHITE);
  await p.emulateMedia({ colorScheme: 'dark' });
  check('Same as my device follows the device switching to dark (white text)', (await textColor(p, 'body')) === WHITE);
  await p.emulateMedia({ colorScheme: 'light' });
  check('choice saved', await p.evaluate(() => localStorage.getItem('aivd.theme.v1')) === '"auto"');

  // 4. Esc on the prompt = same as the phone
  const p2 = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await p2.goto(base + '?welcome'); await p2.waitForSelector('#themeDlg[open]');
  await p2.keyboard.press('Escape');
  check('Esc closes the welcome page and keeps the selected "Same as my device"', !(await p2.$('#themeDlg[open]')) && await p2.evaluate(() => localStorage.getItem('aivd.theme.v1')) === '"auto"');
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
