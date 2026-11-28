/* Review Desk tabs per role, activity log, data deletion and CSV access (demo mode + mocked Supabase). */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
(async () => {
  const [dist, out] = process.argv.slice(2);
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (!path.extname(p)) p += '.html';
    const f = path.join(dist, p); if (!fs.existsSync(f)) { res.writeHead(404); return res.end('{}'); }
    res.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(f).pipe(res);
  }).listen(5099);
  const b = await chromium.launch(); const errs = [];
  const tabs = (p) => p.$$eval('.tabs button', bs => bs.filter(x => !x.hidden).map(x => x.textContent.trim()));
  // demo super admin
  let p = await b.newPage({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2 }); p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:5099/admin?demo'); await p.waitForSelector('.tile');
  console.log('SUPER ADMIN  badge:', await p.textContent('#roleBadge'), '| tabs:', (await tabs(p)).join(' | '));
  await p.click('#tab-btn-activity'); await p.waitForSelector('#activityList table');
  console.log('  activity rows:', await p.$$eval('#activityList tbody tr', r => r.length), '| first:', (await p.textContent('#activityList tbody tr')).replace(/\s+/g, ' ').slice(0, 110));
  await p.click('#tab-btn-data');
  console.log('  CSV button visible:', await p.isVisible('#csv'));
  await p.fill('#purgeDate', new Date(Date.now() - 3 * 864e5).toISOString().slice(0, 10));
  await p.click('#purgePreview'); await p.waitForTimeout(100);
  console.log('  preview:', await p.textContent('#purgeMsg'), '| button:', await p.textContent('#purgeBtn'));
  await p.click('#purgeBtn'); console.log('  first click:', await p.textContent('#purgeBtn'));
  await p.click('#purgeBtn'); await p.waitForTimeout(100);
  console.log('  after confirm:', await p.textContent('#purgeMsg'));
  await p.click('#tab-btn-activity'); console.log('  logged:', (await p.textContent('#activityList tbody tr')).replace(/\s+/g, ' ').slice(0, 90));
  await p.click('#tab-btn-team'); await p.waitForSelector('#teamPanel tr[data-id]');
  await p.screenshot({ path: out + '/tabs-super.png', clip: { x: 0, y: 0, width: 1100, height: 520 } });
  // keyboard: arrow keys move between tabs
  await p.focus('#tab-btn-team'); await p.keyboard.press('ArrowRight'); console.log('  ArrowRight from Team ->', await p.evaluate(() => document.activeElement.id));
  // demo reviewer
  const r = await b.newPage({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2 }); r.on('pageerror', e => errs.push(e.message));
  await r.goto('http://localhost:5099/admin?demo=reviewer'); await r.waitForSelector('.tile');
  console.log('REVIEWER     badge:', await r.textContent('#roleBadge'), '| tabs:', (await tabs(r)).join(' | '), '| CSV reachable:', await r.isVisible('#csv'));
  await r.evaluate(() => sessionStorage.setItem('aivd.admin.tab', '"data"')); await r.reload(); await r.waitForSelector('.tile');
  console.log('  forcing the Data tab via saved state shows:', await r.$eval('.tabs [aria-selected="true"]', x => x.textContent.trim()));
  await r.screenshot({ path: out + '/tabs-reviewer.png', clip: { x: 0, y: 0, width: 1100, height: 520 } });
  // real mode, super admin, mocked Supabase: activity + count + rpc
  const ctx = await b.newContext(); const q = await ctx.newPage(); q.on('pageerror', e => errs.push(e.message)); const calls = [];
  await q.route('https://example.supabase.co/**', async (route) => {
    const req = route.request(), u = new URL(req.url()); calls.push(req.method() + ' ' + u.pathname);
    const json = (o, st = 200, h = {}) => route.fulfill({ status: st, contentType: 'application/json', headers: h, body: JSON.stringify(o) });
    if (u.pathname === '/auth/v1/user') return json({ email: 'boss@example.org' });
    if (u.pathname === '/rest/v1/reviewers') return json([{ email: 'boss@example.org', role: 'super_admin' }]);
    if (u.pathname === '/rest/v1/activity_log') return json([{ at: new Date().toISOString(), actor_email: 'rev@example.org', action: 'flag_triaged', target: 'flag_x', details: { from: 'open', to: 'resolved', resolution: 'fixed' } }]);
    if (req.headers()['prefer'] === 'count=exact') return json([], 206, { 'content-range': '0-0/' + (u.pathname.endsWith('questions') ? 120 : 30), 'access-control-expose-headers': 'Content-Range', 'access-control-allow-origin': '*' });
    if (u.pathname === '/rest/v1/rpc/purge_old_data') { calls.push('RPC ' + req.postData()); return json({ questions: 120, feedback: 30, flags: 0 }); }
    return json([]);
  });
  await q.route('http://localhost:5099/api/team', rt => rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ me: { user_id: 'u1', email: 'boss@example.org', role: 'super_admin' }, members: [] }) }));
  await q.goto('http://localhost:5099/admin#access_token=T&refresh_token=R&expires_in=3600'); await q.waitForSelector('#dash:not([hidden])');
  await q.click('#tab-btn-activity'); await q.waitForSelector('#activityList table');
  console.log('REAL  activity:', (await q.textContent('#activityList tbody tr')).replace(/\s+/g, ' ').slice(0, 80));
  await q.click('#tab-btn-data'); await q.click('#purgePreview'); await q.waitForTimeout(300);
  console.log('  preview:', await q.textContent('#purgeMsg'));
  await q.click('#purgeBtn'); await q.click('#purgeBtn'); await q.waitForTimeout(300);
  console.log('  result:', await q.textContent('#purgeMsg'), '| rpc sent:', calls.find(c => c.startsWith('RPC')));
  await q.setViewportSize({ width: 360, height: 800 }); console.log('  mobile hscroll:', await q.evaluate(() => document.documentElement.scrollWidth > innerWidth));
  console.log('errors:', errs);
  await b.close(); srv.close();
})();
