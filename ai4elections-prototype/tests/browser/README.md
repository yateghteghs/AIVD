# Browser tests

Run them all (builds the app three ways and runs each suite against the build it needs):

```bash
npm run test:browser -- path/to/axe.min.js
```

Without the axe path, the accessibility suite is skipped. The Review Desk suites (team_panel, review_desk,
roles_tabs, password_signin) use a build with fake Supabase settings and answer its requests themselves;
voice_input uses a fake speech-service address (https://asr.example.test) and simulates its replies.
Nothing is sent to a real service. Several Review Desk suites print what they see rather than PASS/FAIL
lines; the runner fails them on a crash, a timeout or any page error.

Running one suite by hand:

# Browser tests (Playwright + Chromium)

Each script takes the built site folder and an output folder for screenshots:

```bash
node ai4elections-prototype/scripts/build_web.js
node ai4elections-prototype/tests/browser/offline_and_bandwidth.js "$PWD/dist" /tmp
```

| Script | Checks |
|---|---|
| `offline_and_bandwidth.js` | service worker caches the app; answers offline; load times on emulated 2G / slow 3G / fast 3G with 4x CPU slowdown |
| `theme_and_phone.js` | first-visit Display prompt (light / dark / same as phone), header menu, white text in dark mode, choice shared with other pages; phone layout of tips and examples (pass axe.min.js as 3rd argument to scan the prompt) |
| `listen_phone.js` | read-aloud under phone rules: speech must start from the tap, voices listed late, errors reported to the voter |
| `voice_clips.js` | recorded Nigerian voices: clip played when every part is recorded and its text unchanged, device voice otherwise; tip 🔊 buttons |
| `simple_ui.js` | simplified interface: header holds only Language and Display, one-line banner, main source open and the rest folded, Listen as one button, conflict conclusion first (laptop + phone) |
| `conversation.js` | follow-up questions with context, follow-up box under the latest answer, suggested next questions, refusals still apply (laptop + phone, axe) |
| `voter_tips.js` | voter tips: side panel on desktop, under the answers on phones, contextual tip per answer, topics, languages |
| `language_switch.js` | choosing a language re-answers what is on screen; quoted law stays in English |
| `languages_ui.js` | language menu, translated interface, draft/pending notices, Tiv fallback |
| `listen_controls.js` | read-aloud voice ranking, Slow/Normal/Fast, voice menu, resume on change (simulated speech engine) |
| `voice_input.js` | 🎤 Speak end to end with a fake microphone; needs the speech service running locally with `ASR_FAKE=1` on port 7861 and `asrUrl` set in `dist/config.js` |
| `review_desk.js` | Review Desk demo mode, sign-in flow and flag triage against a mocked Supabase |
| `team_panel.js` | Team panel (invite, role change, remove) against a mocked `/api/team` |
| `accessibility.js` | axe-core WCAG 2.2 AA scan of every page in light and dark mode |
