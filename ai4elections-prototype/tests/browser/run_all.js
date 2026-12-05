/* Run every browser test against the build it needs, and report one line per suite.
 *
 *   node tests/browser/run_all.js [path/to/axe.min.js]      (or: npm run test:browser)
 *
 * Three builds are made: the plain app, one with (fake) Supabase settings for the Review Desk
 * tests, and one with a (fake) speech-service address for the voice-input test. Nothing is sent
 * anywhere: the tests answer those requests themselves. The plain build is left in dist/.
 * A suite passes when it exits cleanly, prints no FAIL line, reports no page errors
 * ("errors: []") and, for accessibility, no violations. Needs Playwright with Chromium.
 */
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');

const app = path.join(__dirname, '..', '..');
const dist = path.join(app, '..', 'dist');
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'aivd-browser-'));
const out = path.join(work, 'out'); fs.mkdirSync(out);
const axe = process.argv[2] || process.env.AXE_PATH || '';

function build(name, env) {
  execFileSync(process.execPath, [path.join(app, 'scripts', 'build_web.js')], { env: { ...process.env, SUPABASE_URL: '', SUPABASE_ANON_KEY: '', ASR_URL: '', ...env }, stdio: 'ignore' });
  const dir = path.join(work, name);
  fs.cpSync(dist, dir, { recursive: true });
  return dir;
}
const builds = {
  review: build('review', { SUPABASE_URL: 'https://example.supabase.co', SUPABASE_ANON_KEY: 'sb_publishable_TEST' }),
  voice: build('voice', { ASR_URL: 'https://asr.example.test' }),
  plain: build('plain', {})   // last, so dist/ ends up as the plain app
};

const suites = [
  ['chat_fun', 'plain'], ['conversation', 'plain', axe], ['simple_ui', 'plain'], ['theme_and_phone', 'plain'],
  ['voter_tips', 'plain'], ['language_switch', 'plain'], ['languages_ui', 'plain'], ['listen_controls', 'plain'],
  ['listen_phone', 'plain'], ['voice_clips', 'plain'], ['voice_check', 'plain'], ['offline_and_bandwidth', 'plain'],
  ['team_panel', 'review'], ['review_desk', 'review'], ['roles_tabs', 'review'], ['password_signin', 'review'],
  ['voice_input', 'voice']
];
if (axe) suites.unshift(['accessibility', 'plain', null, [builds.plain, axe, path.join(out, 'accessibility.json')]]);
else console.log('(accessibility skipped: pass the path to axe.min.js to include it)\n');

let failed = 0;
for (const [name, b, extra, args] of suites) {
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [path.join(__dirname, name + '.js')].concat(args || [builds[b], out].concat(extra ? [extra] : [])),
    { encoding: 'utf8', timeout: 600000, cwd: path.join(app, '..') });
  const text = (r.stdout || '') + (r.stderr || '');
  const problems = [];
  if (r.status !== 0) problems.push(r.signal ? 'stopped (' + r.signal + ')' : 'exit code ' + r.status);
  text.split('\n').filter((l) => /^FAIL\b/.test(l)).forEach((l) => problems.push(l.trim()));
  const errLine = text.split('\n').find((l) => /^errors: \[/.test(l));
  if (errLine && errLine.trim() !== 'errors: []') problems.push(errLine.trim());
  if (/violations: [1-9]/.test(text)) problems.push('accessibility violations (see ' + path.join(out, 'accessibility.json') + ')');
  const summary = (text.trim().split('\n').reverse().find((l) => /checks: \d+\/\d+|Read-aloud on phones: \d/.test(l)) || '').trim();
  console.log(`${problems.length ? 'FAIL' : 'PASS'}  ${name.padEnd(22)} ${b.padEnd(7)} ${((Date.now() - t0) / 1000).toFixed(0).padStart(3)}s  ${summary}`);
  if (problems.length) {
    failed++;
    problems.slice(0, 6).forEach((p) => console.log('        ' + p));
    if (r.status !== 0 && !problems.some((p) => /^FAIL/.test(p))) console.log(text.trim().split('\n').slice(-8).map((l) => '        | ' + l).join('\n'));
  }
}
console.log(`\nBrowser suites: ${suites.length - failed}/${suites.length} passed. Screenshots and reports: ${out}`);
process.exit(failed ? 1 : 0);
