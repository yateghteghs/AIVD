/* Conversation beyond legal questions: small talk, "not found" with the closest topics,
 * off-topic, fun fact and the quick quiz.
 *   node chat_fun.js <dist> <out>
 */
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const [dist, out] = process.argv.slice(2);
  const url = 'file://' + path.join(dist, 'index.html');
  const b = await chromium.launch(); const errs = [];
  const checks = []; const check = (n, ok) => checks.push([n, !!ok]);
  const ctx = await b.newContext({ ...devices['Pixel 7'] });
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url);
  const say = async (q) => { await p.fill('#q', q); await p.press('#q', 'Enter'); await p.waitForTimeout(800); };
  const last = '#feed .card:last-child';

  check('start screen offers the quick quiz', (await p.textContent('#chips .quizchip')).includes('Quick quiz'));

  await say('Hi');
  check('"Hi" gets a friendly greeting, not "Not covered"', /Hello! .*AI Voter Desk/.test(await p.textContent(last + ' .answer-text')) && !(await p.$(last + ' .tag.not_covered')));
  check('greeting: no rating or report buttons, no language tag', !(await p.isVisible(last + ' .actions')) && !(await p.$(last + ' .bubble .meta .tag')));
  check('greeting: suggests topics and the quiz', (await p.$$(last + ' .followup .chip')).length >= 3 && /Quick quiz/.test(await p.textContent(last + ' .followup')));

  await say('Sannu');
  check('"Sannu" is answered in Hausa', /Sannu! .*Ni ne AI Voter Desk/.test(await p.textContent(last + ' .answer-text')));

  await say('Can my brother collect my PVC for me?');
  check('not found: says so kindly and offers to rephrase', /couldn't find a clear answer.*ask it another way/.test(await p.textContent(last + ' .answer-text')));
  check('not found: still marked "Not covered", still can be rated and reported', !!(await p.$(last + ' .tag.not_covered')) && await p.isVisible(last + ' .flagbtn'));
  await say('Can I vote with my national ID card?');
  const chips = await p.$$eval(last + ' .followup .chip', (e) => e.map((x) => x.textContent));
  check('not found, but close: the closest sections are offered as chips', chips.some((c) => /^📖 s\. \d+/.test(c)));
  await p.click(last + ' .followup .chip:first-child'); await p.waitForTimeout(800);
  check('tapping one reads that section', /s\. (21|16)/.test(await p.textContent(last + ' .cites')));

  await say('What is the weather in Lagos?');
  check('off-topic: explains what AIVD knows', /outside what I know/.test(await p.textContent(last + ' .answer-text')) && !(await p.$(last + ' .tag.not_covered')));

  await say('Thank you!');
  check('"Thank you" gets "You\'re welcome"', /You're welcome/.test(await p.textContent(last + ' .answer-text')));
  await say('Hi, is vote buying an offence?');
  check('a greeting in front of a real question still gets the law', /s\. (22|125)/.test(await p.textContent(last + ' .cites')));
  await say('Hello, who should I vote for?');
  check('a greeting does not get around the voting-advice refusal', !!(await p.$(last + ' .tag.refused')));

  await say('tell me a joke');
  check('"tell me a joke" gets a cited fun fact', !!(await p.$(last + ' .fact .tip-src')));

  // the quiz
  await p.click(last + ' .followup .chip:last-child'); await p.waitForTimeout(1500);
  check('quiz: AIVD explains the game', /Let's play/.test(await p.textContent('#feed .card:nth-last-child(2) .answer-text')));
  check('quiz: question 1 of 5 with "Show answer"', /Question 1 of 5/.test(await p.textContent(last)) && await p.isVisible(last + ' .quiz-show'));
  for (let i = 0; i < 5; i++) {
    await p.click('#feed .quizcard:last-child .quiz-show');
    await p.click('#feed .quizcard:last-child ' + (i < 4 ? '.quiz-yes' : '.quiz-no'));
    await p.waitForTimeout(700);
  }
  check('quiz: score at the end (4 of 5) with "Play again"', /You knew 4 of 5/.test(await p.textContent(last)) && /Play again/.test(await p.textContent(last + ' .followup')));
  check('quiz and small talk are not logged as questions', await p.evaluate(() => !document.querySelector('#feed .quizcard .flagbtn')));
  await p.screenshot({ path: out + '/chat_fun_quiz.png' });

  // language switch keeps small talk as small talk
  await p.selectOption('#langSel', 'yo'); await p.waitForTimeout(300);
  check('switching to Yorùbá re-says the greeting in Yorùbá', /Èmi ni AI Voter Desk/.test(await p.textContent('#feed .card:nth-child(1) .answer-text')));
  check('no sideways scrolling', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  check('no page errors', errs.length === 0);
  await b.close();
  checks.forEach(([n, ok]) => console.log((ok ? 'PASS  ' : 'FAIL  ') + n));
  const failed = checks.filter(([, ok]) => !ok).length;
  console.log(`\nChat and fun checks: ${checks.length - failed}/${checks.length}` + (errs.length ? '\n' + errs.join('\n') : ''));
  process.exit(failed ? 1 : 0);
})();
