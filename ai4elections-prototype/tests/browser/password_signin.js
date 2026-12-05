/* Review Desk password sign-in, wrong password, change password (mocked Supabase). */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
(async () => {
  const [dist, out] = process.argv.slice(2);
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; if (!path.extname(p)) p += '.html';
    const f = path.join(dist, p); if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript' }[path.extname(f)] || 'text/plain' }); fs.createReadStream(f).pipe(res);
  }).listen(5097);
  const b = await chromium.launch(); const errs = []; const calls = [];
  const ctx = await b.newContext({ viewport: { width: 1000, height: 900 } }); const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.route('https://example.supabase.co/**', async (route) => {
    const r = route.request(), u = new URL(r.url()); const json = (o, s = 200) => route.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) });
    calls.push(r.method() + ' ' + u.pathname + u.search);
    if (u.pathname === '/auth/v1/token' && u.searchParams.get('grant_type') === 'password') {
      const b2 = JSON.parse(r.postData());
      return b2.password === 'correct-horse-battery' ? json({ access_token: 'TOK', refresh_token: 'R', expires_in: 3600 }) : json({ error: 'invalid_grant', error_description: 'Invalid login credentials' }, 400);
    }
    if (u.pathname === '/auth/v1/user' && r.method() === 'PUT') return json({ id: 'u1', email: 'boss@example.org' });
    if (u.pathname === '/auth/v1/user') return (r.headers().authorization === 'Bearer TOK') ? json({ id: 'u1', email: 'boss@example.org' }) : json({}, 401);
    if (u.pathname === '/rest/v1/reviewers') return json([{ email: 'boss@example.org', role: 'super_admin' }]);
    return json([]);
  });
  await p.route('http://localhost:5097/api/team', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ me: { user_id: 'u1', email: 'boss@example.org', role: 'super_admin' }, members: [{ user_id: 'u1', email: 'boss@example.org', role: 'super_admin', added_at: new Date().toISOString() }] }) }));
  await p.goto('http://localhost:5097/admin');
  console.log('sign-in form: password field', await p.isVisible('#password'), '| link button', await p.textContent('#sendLink'));
  await p.fill('#email', 'boss@example.org'); await p.fill('#password', 'wrong'); await p.click('#signinBtn'); await p.waitForTimeout(300);
  console.log('wrong password:', await p.textContent('#signinMsg'));
  await p.screenshot({ path: out + '/signin.png' });
  await p.fill('#password', 'correct-horse-battery'); await p.click('#signinBtn');
  await p.waitForSelector('#dash:not([hidden])');
  console.log('signed in as:', await p.textContent('#who'), '| team panel:', await p.isVisible('#teamPanel'), '| change password button:', await p.isVisible('#pwBtn'));
  await p.click('#pwBtn'); await p.fill('#newPw', 'short'); await p.fill('#newPw2', 'short'); await p.click('#pwForm button[type=submit]');
  console.log('short password blocked by the form (at least 10 characters):', await p.$eval('#newPw', (e) => e.validity.tooShort || !e.checkValidity()));
  await p.fill('#newPw', 'a-much-longer-password'); await p.fill('#newPw2', 'a-much-longer-password'); await p.click('#pwForm button[type=submit]'); await p.waitForTimeout(300);
  console.log('change password:', await p.textContent('#pwMsg'), '| request sent:', calls.some(c => c.startsWith('PUT /auth/v1/user')));
  await p.reload(); await p.waitForSelector('#dash:not([hidden])'); console.log('still signed in after reload:', await p.textContent('#who'));
  await p.click('#signOut'); await p.waitForURL('http://localhost:5097/'); await p.waitForSelector('#q');
  console.log('signed out -> landing page:', p.url(), '| voter app shown:', await p.isVisible('#q'));
  await p.goto('http://localhost:5097/admin'); await p.waitForSelector('#signinPanel:not([hidden])');
  console.log('admin again after sign-out -> sign-in form (session cleared):', await p.isVisible('#signinPanel'));
  await p.setViewportSize({ width: 375, height: 800 }); console.log('mobile hscroll:', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth));
  // demo team panel temp password
  const d = await b.newPage(); await d.goto('http://localhost:5097/admin?demo'); await d.click('#tab-btn-team'); await d.waitForSelector('#teamPanel tr[data-id]');
  await d.fill('#inviteEmail', 'new.reviewer@example.org'); await d.click('#inviteBtn'); await d.waitForTimeout(150);
  console.log('demo add with temp password:', (await d.textContent('#teamMsg')).slice(0, 140));
  console.log('errors:', errs);
  await b.close(); srv.close();
})();
