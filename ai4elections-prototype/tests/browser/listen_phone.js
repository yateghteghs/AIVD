/* Read-aloud under phone rules (simulated speech engine):
 *  - speech is only allowed when started directly from the tap (like iPhone Safari / Android Chrome);
 *    anything started later is rejected with "not-allowed"
 *  - the voice list is empty at first and only arrives later (common on phones)
 *  - failures are reported to the voter instead of failing silently
 */
const { chromium, devices } = require('playwright');
const path = require('path');
const mock = (mode) => `
  window.__spoken = []; window.__blocked = 0; let inTap = false;
  document.addEventListener('click', () => { inTap = true; setTimeout(() => { inTap = false; }, 0); }, true);
  let voices = [];
  setTimeout(() => { voices = [{ name: 'English (Nigeria)', lang: 'en-NG', localService: true }]; (window.__vc || []).forEach((f) => f()); }, 2500);
  Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: class { constructor(t) { this.text = t; } } });
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
    speaking: false, pending: false, paused: false, resume() {},
    getVoices: () => voices,
    addEventListener(n, f) { if (n === 'voiceschanged') (window.__vc = window.__vc || []).push(f); },
    speak(u) {
      if (!inTap) { window.__blocked++; setTimeout(() => u.onerror && u.onerror({ error: 'not-allowed' }), 0); return; }
      this.speaking = true; window.__spoken.push({ text: u.text, lang: u.lang, voice: u.voice && u.voice.name });
      if (${JSON.stringify(mode)} === 'fail') setTimeout(() => u.onerror && u.onerror({ error: 'synthesis-failed' }), 10);
      else if (${JSON.stringify(mode)} === 'ok' && window.__spoken.length === 1) setTimeout(() => u.onstart && u.onstart(), 10);
    },
    cancel() { this.speaking = false; } } });`;

(async () => {
  // These checks are about the device voice: switch the recorded Nigerian clips off (tested in voice_clips.js)
  const noClips = "Object.defineProperty(window, 'AIVD_VOICE_CLIPS', { configurable: false, get: () => ({ clips: {} }), set: () => {} });";
  const [dist, out] = process.argv.slice(2);
  const url = 'file://' + path.join(dist, 'index.html');
  const b = await chromium.launch(); const errs = [];
  const checks = []; const check = (n, ok) => checks.push([n, !!ok]);
  const open = async (mode) => {
    const ctx = await b.newContext({ ...devices['Pixel 7'] });
    await ctx.addInitScript(mock(mode)); await ctx.addInitScript(noClips);
    const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(url);
    await p.fill('#q', 'Is my vote secret?'); await p.press('#q', 'Enter');
    await p.waitForSelector('.card .listen-btn');
    return p;
  };

  // 1. First tap, before the phone has listed any voices
  let p = await open('ok');
  await p.tap('.card .listen-btn'); await p.waitForTimeout(200);
  let r = await p.evaluate(() => ({ spoken: window.__spoken.length, blocked: window.__blocked, lang: (window.__spoken[0] || {}).lang }));
  check('phone: Listen speaks on the first tap, even before voices are listed', r.spoken > 0 && r.blocked === 0);
  check('phone: with no voice list yet, it uses the phone default for English (en-NG)', r.lang === 'en-NG');
  check('button shows Stop while reading', (await p.textContent('.card .listen-btn')).includes('Stop'));
  await p.tap('.card .listen-btn');
  check('tapping Stop stops', (await p.textContent('.card .listen-btn')).includes('Listen'));
  await p.waitForTimeout(2700);   // voices arrive
  await p.tap('.card .listen-btn'); await p.waitForTimeout(200);
  r = await p.evaluate(() => ({ voice: (window.__spoken[window.__spoken.length - 1] || {}).voice, blocked: window.__blocked }));
  check('later taps use the phone voice once it is listed', r.voice === 'English (Nigeria)' && r.blocked === 0);
  await p.context().close();

  // 2. The phone's speech engine reports an error
  p = await open('fail');
  await p.tap('.card .listen-btn'); await p.waitForTimeout(300);
  check('engine error: the voter is told why (volume / silent mode / install a voice)', /volume|silent/i.test(await p.textContent('.card .listen-note')) &&
    (await p.textContent('.card .listen-btn')).includes('Listen'));
  await p.screenshot({ path: out + '/listen_phone_error.png' });
  await p.context().close();

  // 3. Nothing ever starts (no speech engine on the phone)
  p = await open('silent');
  await p.tap('.card .listen-btn'); await p.waitForTimeout(6500);
  check('no sound after 6 s: the voter is told, button resets', /volume|silent/i.test(await p.textContent('.card .listen-note')) &&
    (await p.textContent('.card .listen-btn')).includes('Listen'));
  await p.context().close();

  check('no page errors', errs.length === 0);
  await b.close();
  checks.forEach(([n, ok]) => console.log((ok ? 'PASS  ' : 'FAIL  ') + n));
  const failed = checks.filter(([, ok]) => !ok).length;
  console.log(`\nRead-aloud on phones: ${checks.length - failed}/${checks.length}` + (errs.length ? '\n' + errs.join('\n') : ''));
  process.exit(failed ? 1 : 0);
})();
