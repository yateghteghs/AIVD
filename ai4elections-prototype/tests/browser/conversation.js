/* Conversation as a chat: follow-up questions with context, one message box at the bottom, suggestions.
 *   node conversation.js <dist> <out> [axe.min.js]
 */
const { chromium, devices } = require('playwright');
const path = require('path');
(async () => {
  const [dist, out, axePath] = process.argv.slice(2);
  const url = 'file://' + path.join(dist, 'index.html');
  const b = await chromium.launch(); const errs = [];
  const checks = []; const check = (n, ok) => checks.push([n, !!ok]);

  for (const [label, opts] of [['laptop', { viewport: { width: 1366, height: 900 } }], ['phone', devices['Pixel 7']]]) {
    const ctx = await b.newContext(opts);
    const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(url);
    const cards = () => p.$$('#feed .card');
    await p.fill('#q', 'Is it an offence to sell my vote?'); await p.press('#q', 'Enter');
    await p.waitForSelector('#feed .card .followup');
    check(`${label}: chat layout: question on the right, reply on the left`, await p.evaluate(() => {
      const u = document.querySelector('#feed .card .msg.user .q').getBoundingClientRect(), b = document.querySelector('#feed .card .msg.bot .bubble').getBoundingClientRect();
      return u.right > b.left + b.width * 0.6 && u.bottom <= b.top + 1; }));
    check(`${label}: the quoted law is inside the reply`, !!(await p.$('#feed .card .bubble .cites details[open] blockquote')));
    check(`${label}: one message box, now under the conversation and kept at the bottom of the screen`, await p.evaluate(() =>
      document.getElementById('askForm').previousElementSibling.id === 'feed' && getComputedStyle(document.getElementById('askForm')).position === 'sticky'));
    await p.waitForTimeout(1200);   // read the answer first, like a person (lets the scroll to it finish)

    await p.fill('#q', 'What is the punishment for it?');
    await p.press('#q', 'Enter');
    await p.waitForSelector('#feed .card:nth-child(2)');
    const c2 = await p.textContent('#feed .card:nth-child(2)');
    check(`${label}: follow-up understood ("Following up on" the vote-selling question)`, /Following up on: “Is it an offence to sell my vote\?”/.test(c2));
    check(`${label}: follow-up answered from a vote-selling penalty provision (s. 22 or s. 125)`, /s\. (22|125)\b/.test(await p.textContent('#feed .card:nth-child(2) .cites')));
    check(`${label}: messages read oldest first (the new reply is below the first)`, await p.evaluate(() =>
      document.querySelector('#feed .card:nth-child(2)').getBoundingClientRect().top > document.querySelector('#feed .card:nth-child(1)').getBoundingClientRect().top));
    check(`${label}: only the latest reply has suggested questions`, (await p.$$('#feed .followup')).length === 1 && !!(await p.$('#feed .card:nth-child(2) .followup')));
    await p.waitForFunction(() => { const r = document.querySelector('#feed .card:nth-child(2)').getBoundingClientRect(); return r.top >= 0 && r.top < 120; }, null, { timeout: 4000 }).catch(() => {});   // smooth scroll settles
    check(`${label}: the new answer is scrolled into view`, await p.$eval('#feed .card:nth-child(2)', (e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }));

    const sugg = await p.$$('#feed .followup .chip');
    check(`${label}: 1-3 related questions suggested`, sugg.length >= 1 && sugg.length <= 3);
    await sugg[0].click();
    await p.waitForSelector('#feed .card:nth-child(3)');
    check(`${label}: tapping a suggestion asks it`, (await cards()).length === 3 && (await p.textContent('#feed .card:nth-child(3) .tag')).length > 0);

    await p.fill('#q', 'Who should I vote for then?'); await p.press('#q', 'Enter');
    await p.waitForSelector('#feed .card:nth-child(4)');
    check(`${label}: voting advice is still refused inside a conversation`, (await p.getAttribute('#feed .card:nth-child(4) .tag', 'class')).includes('refused'));

    if (label === 'laptop') {
      await p.screenshot({ path: out + '/conversation_laptop.png' });
      await p.selectOption('#langSel', 'yo'); await p.waitForTimeout(200);
      check('language switch keeps the conversation (follow-up still linked, suggestions on the last reply)',
        /Ó tẹ̀lé ìbéèrè/.test(await p.textContent('#feed .card:nth-child(2)')) && (await p.$$('#feed .followup')).length === 1 && !!(await p.$('#feed .card:nth-child(4) .followup')));
      await p.selectOption('#langSel', 'en');
      if (axePath) {
        await p.addScriptTag({ path: axePath });
        const r = await p.evaluate(() => axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }));
        check('accessibility (WCAG 2.2 AA) of a conversation: 0 violations', r.violations.length === 0);
        if (r.violations.length) console.log(r.violations.map((v) => v.id + ': ' + v.nodes.map((n) => n.target).join(' ')).join('\n'));
      }
    } else {
      check('phone: no sideways scrolling', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await p.screenshot({ path: out + '/conversation_phone.png' });
    }
    await ctx.close();
  }

  // Yoruba conversation: a two-word follow-up keeps the language and topic
  const p = await b.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url);
  await p.fill('#q', 'Mo pàdánù káàdì ìdìbò mi, kí ni kí n ṣe?'); await p.press('#q', 'Enter');
  await p.waitForSelector('#feed .card');
  await p.fill('#q', 'Ìgbà wo?'); await p.press('#q', 'Enter');
  await p.waitForSelector('#feed .card:nth-child(2)');
  check('Yorùbá follow-up "Ìgbà wo?" ("When?") answered in Yorùbá from s. 18 (lost PVC)',
    (await p.textContent('#feed .card:nth-child(2) .meta')).includes('Yorùbá') && /s\. 18/.test(await p.textContent('#feed .card:nth-child(2) .cites')));

  check('no page errors', errs.length === 0);
  await b.close();
  checks.forEach(([n, ok]) => console.log((ok ? 'PASS  ' : 'FAIL  ') + n));
  const failed = checks.filter(([, ok]) => !ok).length;
  console.log(`\nConversation checks: ${checks.length - failed}/${checks.length}` + (errs.length ? '\n' + errs.join('\n') : ''));
  process.exit(failed ? 1 : 0);
})();
