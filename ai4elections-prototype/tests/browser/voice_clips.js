/* Recorded Nigerian voice clips: played when every part is recorded and the text still matches;
 * otherwise the device voice reads it. Audio playback and speech are simulated.
 *   node voice_clips.js <dist>
 */
const { chromium, devices } = require('playwright');
const path = require('path');
const fs = require('fs');
const init = `
  window.__played = []; window.__spoken = [];
  HTMLMediaElement.prototype.play = function () { window.__played.push(this.getAttribute('src')); window.__lastAudio = this; return Promise.resolve(); };
  HTMLMediaElement.prototype.pause = function () {};
  Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: class { constructor(t) { this.text = t; } } });
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
    speaking: false, pending: false, paused: false, resume() {}, getVoices: () => [], addEventListener() {},
    speak(u) { window.__spoken.push(u.text); setTimeout(() => u.onstart && u.onstart(), 5); }, cancel() {} } });`;

(async () => {
  const [dist] = process.argv.slice(2);
  const url = 'file://' + path.join(dist, 'index.html');
  const clips = require(path.join(dist, 'data', 'voice_clips.js')).clips;
  const b = await chromium.launch(); const errs = [];
  const checks = []; const check = (n, ok) => checks.push([n, !!ok]);
  const ctx = await b.newContext({ ...devices['Pixel 7'] });
  await ctx.addInitScript(init);
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url);

  check('clip files listed in data/voice_clips.js exist in the build', Object.values(clips).every((c) => fs.existsSync(path.join(dist, c.f))));

  // 1. A fully recorded reply: "not covered" in English (if recorded yet)
  if (clips['msg:notCovered:en']) {
    await p.fill('#q', 'What is the salary of the INEC chairman?'); await p.press('#q', 'Enter');
    await p.waitForSelector('#feed .card .listen-btn'); await p.waitForTimeout(400);
    await p.tap('#feed .card:last-child .listen-btn'); await p.waitForTimeout(100);
    const played = await p.evaluate(() => window.__played.slice());
    check('"Not covered" reply plays the recorded Nigerian voice', played.length === 1 && /audio\/en\/msg-notcovered\.mp3\?h=/.test(played[0]));
    check('the voter is told it is a Nigerian voice', /Nigerian voice/.test(await p.textContent('#feed .card:last-child .listen-note')));
    check('device voice not used when the clip exists', (await p.evaluate(() => window.__spoken.length)) === 0);
    await p.evaluate(() => window.__lastAudio.dispatchEvent(new Event('ended')));
    check('button resets when the clip ends', (await p.textContent('#feed .card:last-child .listen-btn')).includes('Listen'));
  } else check('(msg:notCovered:en not recorded yet: skipped)', true);

  // 2. An answer whose law quote is not recorded: the device voice reads everything
  await p.evaluate(() => { window.__played = []; window.__spoken = []; });
  await p.fill('#q', 'Is my vote secret?'); await p.press('#q', 'Enter');
  await p.waitForTimeout(500);
  const hasProv = await p.evaluate(() => { const id = document.querySelector('#feed .card:last-child .cites summary').textContent; return id; });
  await p.tap('#feed .card:last-child .listen-btn'); await p.waitForTimeout(100);
  const r2 = await p.evaluate(() => ({ played: window.__played.length, spoken: window.__spoken.length }));
  if (!clips['prov:s50-1']) check('answer with an unrecorded quote falls back to the device voice (no mixed playback)', r2.played === 0 && r2.spoken > 0);
  else check('fully recorded answer plays clips', r2.played === 1);

  // 3. Text changed since recording (e.g. a reviewer's correction): never play the outdated clip
  if (clips['msg:notCovered:en']) {
    await p.evaluate(() => { window.__played = []; window.__spoken = []; AIVD_VOICE_CLIPS.clips['msg:notCovered:en'].h = '00000000'; });
    await p.reload(); await p.evaluate(() => { window.__played = []; window.__spoken = []; });
    // (reload restores the real manifest; patch it again before asking)
    await p.evaluate(() => { AIVD_VOICE_CLIPS.clips['msg:notCovered:en'].h = '00000000'; });
    await p.fill('#q', 'What is the salary of the INEC chairman?'); await p.press('#q', 'Enter');
    await p.waitForTimeout(400);
    await p.tap('#feed .card:last-child .listen-btn'); await p.waitForTimeout(100);
    const r3 = await p.evaluate(() => ({ played: window.__played.length, spoken: window.__spoken.length }));
    check('clip whose text has changed is not played (device voice instead)', r3.played === 0 && r3.spoken > 0);
  }

  // 4. Tip cards have their own Listen button
  await p.reload(); await p.evaluate(() => { window.__played = []; window.__spoken = []; });
  await p.waitForSelector('#tipList .tip .tip-listen');
  await p.tap('#tipList .tip:first-child .tip-listen'); await p.waitForTimeout(100);
  const t = await p.evaluate(() => ({ played: window.__played, spoken: window.__spoken }));
  const tipId = 'tip:register-who:en';
  check('tip 🔊 reads the tip (recorded clip if available, otherwise the device voice)',
    clips[tipId] ? t.played.length === 1 && /tip-register-who/.test(t.played[0]) : t.spoken.length === 1 && /Who can register/.test(t.spoken[0]));
  check('tip 🔊 shows ■ while playing', (await p.textContent('#tipList .tip:first-child .tip-listen')) === '■');
  await p.tap('#tipList .tip:first-child .tip-listen');
  check('tapping again stops', (await p.textContent('#tipList .tip:first-child .tip-listen')) === '🔊');

  check('no page errors', errs.length === 0);
  await b.close();
  checks.forEach(([n, ok]) => console.log((ok ? 'PASS  ' : 'FAIL  ') + n));
  const failed = checks.filter(([, ok]) => !ok).length;
  console.log(`\nVoice clip checks: ${checks.length - failed}/${checks.length}` + (errs.length ? '\n' + errs.join('\n') : ''));
  process.exit(failed ? 1 : 0);
})();
