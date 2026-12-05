#!/usr/bin/env node
/*
 * Builds the deployable site into ../dist (used by Vercel; see /vercel.json).
 * Copies only what the browser needs and writes config.js from env vars:
 *   SUPABASE_URL, SUPABASE_ANON_KEY  (optional; enable the shared review queue)
 */
'use strict';
const fs = require('fs');
const path = require('path');

const app = path.join(__dirname, '..');
const out = path.join(app, '..', 'dist');
const files = ['index.html', 'admin.html', 'privacy.html', 'terms.html', 'listen.html', 'engine.js', 'data/provisions.js', 'data/rules.js', 'data/guidelines.js', 'data/languages.js', 'data/translations_reviewed.js', 'data/tips.js', 'data/voice_clips.js',
  'manifest.webmanifest', 'sw.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];

fs.rmSync(out, { recursive: true, force: true });
// Recorded voice clips (scripts/make_voice_clips.py)
if (fs.existsSync(path.join(app, 'audio'))) fs.cpSync(path.join(app, 'audio'), path.join(out, 'audio'), { recursive: true });
for (const f of files) {
  fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true });
  fs.copyFileSync(path.join(app, f), path.join(out, f));
}

let url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
let key = (process.env.SUPABASE_ANON_KEY || '').trim();

// Be forgiving about how values were pasted: labels like "A = ", quotes, spaces,
// or a trailing path such as /rest/v1/. Keep only the part we need.
const urlMatch = url.match(/(?:https?:\/\/)?([a-z0-9-]+\.supabase\.(?:co|in))/i);
if (urlMatch) url = 'https://' + urlMatch[1].toLowerCase();
if (!/sb_secret_/.test(key)) {
  const keyMatch = key.match(/sb_publishable_[A-Za-z0-9_-]+/) || key.match(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/);
  if (keyMatch) key = keyMatch[0];
}

// Safety checks: this file is served to every visitor, so never publish a secret key.
function jwtRole(k) {
  try { return JSON.parse(Buffer.from(k.split('.')[1], 'base64url').toString()).role; } catch (e) { return null; }
}
// Which code is live: the git commit Vercel built (VERCEL_GIT_COMMIT_SHA), plus the build time.
const build = ((process.env.VERCEL_GIT_COMMIT_SHA || '').slice(0, 7) || 'local') + ' · ' + new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
// Voice input (optional): address of the N-ATLaS speech-to-text Space, e.g. https://name-aivd-asr.hf.space
let asrUrl = (process.env.ASR_URL || '').trim();
const asrMatch = asrUrl.match(/https:\/\/[a-z0-9.-]+(?::\d+)?/i);
asrUrl = asrMatch ? asrMatch[0].toLowerCase() : '';
if (process.env.ASR_URL && !asrUrl) console.warn('ASR_URL is not an https:// address; voice input is OFF for this build.');
const problems = [];
// Short codes (never values) written into config.js so the site can explain itself.
const codes = [];
if (!process.env.SUPABASE_URL) codes.push('url_missing');
if (!process.env.SUPABASE_ANON_KEY) codes.push('key_missing');
if (url && !/^https:\/\/[a-z0-9-]+\.supabase\.(co|in)$|^https:\/\/[a-z0-9.-]+$/i.test(url)) {
  codes.push(/^sb_/.test(url) ? 'url_is_a_key' : 'url_not_address');
  problems.push('SUPABASE_URL must be your project address, like https://abcdefgh.supabase.co (got something that is not a URL).');
}
if (/sb_secret_/.test(key) || /sb_secret_/.test(url) || jwtRole(key) === 'service_role') {
  codes.push('key_is_secret');
  problems.push('SUPABASE_ANON_KEY is a SECRET key. Use the publishable key (sb_publishable_...) or the legacy anon key instead, and revoke the secret key in Supabase.');
}
if (key && !/^sb_publishable_/.test(key) && jwtRole(key) !== 'anon') {
  if (!codes.includes('key_is_secret')) codes.push(/^https?:/.test(key) ? 'key_is_url' : 'key_not_publishable');
  problems.push('SUPABASE_ANON_KEY must be the publishable key (sb_publishable_...) or the legacy anon key.');
}
if (problems.length) {
  console.warn('\n*** Supabase settings rejected; shared features are OFF for this build ***');
  problems.forEach((p) => console.warn(' - ' + p));
  console.warn('');
  url = ''; key = '';
}
fs.writeFileSync(path.join(out, 'config.js'),
  '/* Generated at build time by scripts/build_web.js */\n' +
  'window.AIVD_CONFIG = ' + JSON.stringify({ supabaseUrl: url, supabaseAnonKey: key, configProblems: codes, asrUrl: asrUrl, build: build }, null, 2) + ';\n');

// Stamp the service worker with this build, so every deploy refreshes the offline cache.
const swPath = path.join(out, 'sw.js');
fs.writeFileSync(swPath, fs.readFileSync(swPath, 'utf8').replace('__BUILD__', build.replace(/[^\w.-]+/g, '-')));

// Voice Check page (listen.html): every recorded clip whose text is still current, with that text,
// so native speakers can listen and mark each one. Built here so it always matches the app.
const clipManifest = require(path.join(app, 'data', 'voice_clips.js')).clips || {};
const { voiceTexts } = require(path.join(app, 'scripts', 'voice_texts.js'));
const { hashText } = require(path.join(app, 'engine.js'));
const reviewClips = voiceTexts(Object.keys(clipManifest).filter((k) => /^prov:/.test(k)).map((k) => k.slice(5)))
  .filter((x) => clipManifest[x.id] && clipManifest[x.id].h === hashText(x.text))
  .map((x) => ({ id: x.id, lang: x.lang, text: x.text, h: clipManifest[x.id].h, s: clipManifest[x.id].s, f: clipManifest[x.id].f + '?h=' + clipManifest[x.id].h }));
fs.writeFileSync(path.join(out, 'data', 'voice_review.js'), '/* Generated by scripts/build_web.js for listen.html */\nwindow.AIVD_VOICE_REVIEW = ' + JSON.stringify({ clips: reviewClips }) + ';\n');

const { meta } = require(path.join(app, 'data', 'provisions.js'));
console.log(`Built ${files.length + 1} files into dist/ · corpus: ${meta.corpus}${meta.verified ? ' (verified)' : ' (SAMPLE)'} · shared review queue: ${url && key ? 'on' : 'off'}`);
