/* Voice Check page (/listen): a native speaker plays each recorded clip, marks it, and sends the
 * results; scripts/import_voice_review.py reads them back. Audio playback is simulated.
 *   node voice_check.js <dist> <out>
 */
const { chromium, devices } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
(async () => {
  const [dist, out] = process.argv.slice(2);
  const app = path.join(__dirname, '..', '..');
  const b = await chromium.launch(); const errs = [];
  const checks = []; const check = (n, ok) => checks.push([n, !!ok]);
  const ctx = await b.newContext({ ...devices['Pixel 7'], acceptDownloads: true });
  await ctx.addInitScript(() => {
    window.__played = [];
    HTMLMediaElement.prototype.play = function () { window.__played.push(this.src); return Promise.resolve(); };
    HTMLMediaElement.prototype.pause = function () {};
    delete Navigator.prototype.canShare; delete Navigator.prototype.share;   // desktop path: download the file
  });
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('file://' + path.join(dist, 'listen.html') + '?lang=yo');

  const n = (await p.$$('.clip')).length;
  check('opens on the language in the link (Yorùbá) with its clips', (await p.$eval('#lang', (s) => s.value)) === 'yo' && n >= 30);
  check('each clip shows where it is heard and its text', /Voter tip|Chat reply|Refusal|reply/.test(await p.textContent('.clip .where')) && (await p.textContent('.clip .text')).length > 10);
  await p.fill('#who', 'Test Reviewer');

  await p.click('.clip:nth-child(1) .play');
  check('Play plays that clip', (await p.evaluate(() => window.__played.length)) === 1 && /audio\/yo\/.+\.mp3\?h=/.test(await p.evaluate(() => window.__played[0])));
  check('…and the button becomes Stop', (await p.textContent('.clip:nth-child(1) .play')).includes('Stop'));

  await p.click('.clip:nth-child(1) [data-v="ok"]');
  check('"Sounds right" needs no note', await p.isHidden('.clip:nth-child(1) .note'));
  await p.click('.clip:nth-child(2) [data-v="wrong"]');
  check('"Wrong" opens a note box', await p.isVisible('.clip:nth-child(2) .note textarea'));
  await p.fill('.clip:nth-child(2) textarea', 'ìdìbò is said with the wrong tone');
  await p.click('.clip:nth-child(3) [data-v="minor"]');
  check('progress counts checked clips', (await p.textContent('#prog')) === `3 of ${n} checked`);

  await p.reload();
  check('answers are kept on the phone after a reload', (await p.textContent('#prog')) === `3 of ${n} checked` &&
    (await p.inputValue('.clip:nth-child(2) textarea')).includes('wrong tone') && (await p.inputValue('#who')) === 'Test Reviewer');

  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#send')]);
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'aivd-vc-')), dl.suggestedFilename());
  await dl.saveAs(file);
  check('Send results saves a CSV named for the language and reviewer', /^AIVD-voice-check-yo-Test-Reviewer\.csv$/.test(dl.suggestedFilename()));
  check('…and says what to do with it', /Send this file to the AIVD team\. .*1 right, 1 small problem, 1 wrong/.test(await p.textContent('#msg')));
  const rows = fs.readFileSync(file, 'utf8').trim().split('\n');
  check('the CSV has a header and one row per clip', rows[0] === 'clip,lang,hash,verdict,note,reviewer,text' && rows.length === n + 1);
  await p.screenshot({ path: out + '/voice_check.png' });

  // The team imports it (report only: nothing in the repository changes)
  const before = fs.readFileSync(path.join(app, 'data', 'voice_clips.js'), 'utf8');
  const report = execFileSync('python3', [path.join(app, 'scripts', 'import_voice_review.py'), file], { encoding: 'utf8' });
  check('import report: counts, the note, and the re-record command', /✅ sounds right\s+1/.test(report) && /❌ wrong\s+1/.test(report) &&
    /wrong tone/.test(report) && /--only "/.test(report));
  check('report only: the manifest is unchanged', fs.readFileSync(path.join(app, 'data', 'voice_clips.js'), 'utf8') === before);

  // --apply on a copy of the app's data
  const tmpApp = fs.mkdtempSync(path.join(os.tmpdir(), 'aivd-vc-app-'));
  fs.mkdirSync(path.join(tmpApp, 'scripts')); fs.mkdirSync(path.join(tmpApp, 'data'));
  fs.copyFileSync(path.join(app, 'scripts', 'import_voice_review.py'), path.join(tmpApp, 'scripts', 'import_voice_review.py'));
  fs.copyFileSync(path.join(app, 'data', 'voice_clips.js'), path.join(tmpApp, 'data', 'voice_clips.js'));
  execFileSync('python3', [path.join(tmpApp, 'scripts', 'import_voice_review.py'), '--apply', file], { encoding: 'utf8' });
  const wrongId = rows[2].split(',')[0];
  const m = require(path.join(tmpApp, 'data', 'voice_clips.js'));
  const log = JSON.parse(fs.readFileSync(path.join(tmpApp, 'review', 'voice_check.json'), 'utf8'));
  check('--apply switches off only the clip marked wrong', !m.clips[wrongId] && Object.keys(m.clips).length === Object.keys(require(path.join(app, 'data', 'voice_clips.js')).clips).length - 1);
  check('--apply records the verdicts with the reviewer and note', Object.keys(log.clips).length === 3 && log.clips[wrongId].verdict === 'wrong' && log.clips[wrongId].reviewer === 'Test Reviewer');
  const again = execFileSync('python3', [path.join(tmpApp, 'scripts', 'import_voice_review.py'), file], { encoding: 'utf8' });
  check('a result for a clip that is no longer there is ignored, not applied twice', /ignored\s+1/.test(again));

  await p.selectOption('#lang', 'ha');
  check('switching language lists that language', /Hausa/.test(await p.$eval('#lang', (s) => s.selectedOptions[0].textContent)) && (await p.textContent('#prog')).startsWith('0 of'));
  check('no sideways scrolling on a phone', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  check('no page errors', errs.length === 0);
  await b.close();
  checks.forEach(([name, ok]) => console.log((ok ? 'PASS  ' : 'FAIL  ') + name));
  const failed = checks.filter(([, ok]) => !ok).length;
  console.log(`\nVoice Check checks: ${checks.length - failed}/${checks.length}` + (errs.length ? '\n' + errs.join('\n') : ''));
  process.exit(failed ? 1 : 0);
})();
