/*
 * AI Voter Desk (AIVD) — answer engine
 * Index Prima · AI4Elections prototype
 *
 * Extractive, citation-first question answering over the Electoral Act.
 * No LLM: every answer is built from provision text that ships with the app,
 * so every claim can be traced to a cited section.
 *
 * Works in the browser (window.AIVD) and in Node (require('./engine')).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AIVD = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // Text utilities
  // ---------------------------------------------------------------------------

  var STOPWORDS = new Set((
    // English
    'a an and are as at be been being but by can could did do does doing for from had has have ' +
    'how i if in into is it its me my of on or our please should so than that the their them then ' +
    'there these they this those to was we were what when where which who whom why will with would ' +
    'you your yours about any also am get got just let more must not now only other own same some ' +
    'such tell too very want know there\'s what\'s happen happens happening' +
    // Nigerian Pidgin function words
    ' law laws talk talks electoral act broda sista someone somebody person people inec suppose' +
    ' abeg wetin dey na wey una dem don go fit make sabi say e im am oga madam sef o ehn abi ' +
    'wahala how far no be dis dat di for di wan wan im ya'
  ).split(/\s+/));

  // Pidgin / colloquial -> canonical English terms (query expansion only).
  var LEXICON = {
    pikin: ['child', 'minor'],
    cari: ['carry'], carry: ['carry', 'take'],
    pvc: ['permanent', 'voter', 'card'], card: ['card'],
    vote: ['vote', 'voting', 'voter'], votes: ['vote'], voting: ['vote', 'voting'],
    shine: ['register'],
    register: ['register', 'registration'], registration: ['registration', 'register'],
    collect: ['collect', 'collection'], collection: ['collection', 'collect'],
    money: ['money', 'inducement', 'gift'], owo: ['money', 'inducement'],
    buy: ['buy', 'inducement', 'bribe', 'corruptly', 'induce'], buying: ['buy', 'inducement', 'bribe', 'corruptly', 'induce'],
    box: ['box', 'material', 'materials'], boxes: ['box', 'material', 'materials'], bribe: ['bribe', 'inducement'],
    result: ['result', 'results'], results: ['result', 'results'],
    count: ['count', 'counting'], counting: ['count', 'counting'],
    transmit: ['transmit', 'transmission', 'electronic'], upload: ['transmit', 'transmission', 'electronic'],
    bvas: ['bvas', 'accreditation', 'device', 'technological'],
    machine: ['device', 'technological', 'bvas'],
    spoil: ['fail', 'malfunction'], spoilt: ['fail', 'malfunction'], 'no work': ['fail'],
    fail: ['fail', 'malfunction'], fails: ['fail'], failed: ['fail'],
    cancel: ['cancel', 'cancelled'], cancelled: ['cancel'],
    rig: ['rig', 'falsify', 'malpractice'],
    campaign: ['campaign', 'campaigning'],
    blind: ['disability', 'visually', 'impaired', 'assist'],
    disabled: ['disability'], disability: ['disability'],
    old: ['age', 'years'], age: ['age', 'years'], years: ['age', 'years'],
    move: ['transfer'], relocate: ['transfer'], transfer: ['transfer'],
    court: ['petition', 'tribunal'], tribunal: ['tribunal', 'petition'], petition: ['petition', 'tribunal'],
    phone: ['phone', 'telephone', 'device', 'electronic'], phones: ['phone', 'telephone', 'device', 'electronic'],
    snap: ['photograph', 'picture'], photo: ['photograph', 'picture'], photos: ['photograph', 'picture'],
    picture: ['photograph', 'picture'], selfie: ['photograph', 'picture'],
    secret: ['secrecy', 'secret'], secrecy: ['secrecy', 'secret'],
    accredit: ['accreditation'], accreditation: ['accreditation'],
    see: ['visually', 'impaired'], help: ['assist'], sell: ['inducement', 'buy'], selling: ['inducement', 'buy'],
    time: ['hour', 'date'], start: ['commence', 'begin', 'open'], starts: ['commence', 'begin', 'open'],
    begin: ['commence', 'start'], end: ['close'], ends: ['close'], finish: ['close'], close: ['close'], gun: ['weapon', 'offensive'], guns: ['weapon', 'offensive'], knife: ['weapon', 'offensive'],
    cutlass: ['weapon', 'offensive'], machete: ['weapon', 'offensive'], weapon: ['weapon', 'offensive'],
    punishment: ['liable', 'conviction', 'fine', 'imprisonment', 'offence'], penalty: ['liable', 'conviction', 'fine', 'imprisonment', 'offence'],
    punish: ['liable', 'conviction', 'offence'], jail: ['imprisonment'], prison: ['imprisonment'],
    snatch: ['snatch', 'destroy', 'materials'], snatching: ['snatch', 'destroy', 'materials'],
    shirt: ['dress', 'wear', 'badge', 'symbol'], tshirt: ['dress', 'wear', 'badge', 'symbol'], cap: ['dress', 'wear', 'badge', 'symbol'],
    lost: ['replacement'], replace: ['replacement'], replacement: ['replacement']
  };

  // Fold accents so Yoruba, Igbo and Hausa match with or without diacritics
  // (ẹ→e, ọ→o, ṣ→s, ụ→u, ị→i, ń→n) plus the Hausa hooked letters.
  var SPECIAL = { 'ɗ': 'd', 'ƙ': 'k', 'ɓ': 'b', 'ƴ': 'y', 'ŋ': 'n' };
  function fold(s) {
    return String(s || '').toLowerCase()
      .replace(/[ɗƙɓƴŋ]/g, function (c) { return SPECIAL[c]; })
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function normalize(s) {
    return fold(s)
      .replace(/[‘’]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/[^a-z0-9'()\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      // "carry out" in the Act means perform; on its own (Pidgin "wetin I go carry") it means bring.
      .replace(/\bcarr(?:y|ies|ied|ying) out\b/g, 'perform')
      .trim();
  }

  // Light stemmer: strip one common suffix, then cap at 6 characters so that
  // accredit/accredited/accreditation and register/registered/registration
  // land on the same stem. Short words (vote, poll, card) are left alone.
  // Words whose 6-letter stems would collide with unrelated words.
  var STEM_EXCEPTIONS = { displaced: 'displc', displacement: 'displc', displace: 'displc', idp: 'displc', idps: 'displc',
    bribery: 'brib', bribes: 'brib', induce: 'induce', induced: 'induce', inducement: 'induce' };

  function stem(w) {
    if (STEM_EXCEPTIONS[w]) return STEM_EXCEPTIONS[w];
    if (/^\d+$/.test(w)) return w;
    if (w.length <= 4) return w.length === 4 ? w.replace(/(e|s)$/, '') : w;   // vote/votes/voter/voting -> vot
    var m = w.match(/^(.{3,}?)(ations|ation|ings|ing|ies|ers|er|ed|es|s|e)$/);
    var base = m ? m[1] : w;
    return base.length > 6 ? base.slice(0, 6) : base;
  }

  function tokenize(s) {
    return normalize(s)
      .replace(/[()'-]/g, ' ')
      .split(' ')
      .filter(function (w) { return w && !STOPWORDS.has(w); });
  }

  var QUERY_ONLY = Object.create(null);   // filled by registerLanguagePack

  function expand(tokens, isQuery) {
    var out = [];
    tokens.forEach(function (t) {
      out.push(t);
      // Words from the Nigerian-language packs translate questions only: applied to the official
      // English text they misfire (INEC's "RA", Registration Area, is Yoruba "ra", to buy).
      if (isQuery || !QUERY_ONLY[t]) (LEXICON[t] || []).forEach(function (x) { out.push(x); });
      // A bare small number in a voter question is almost always an age ("I am 17").
      if (isQuery && /^\d{1,2}$/.test(t)) out.push('age', 'years', 'attained');
    });
    return out.map(stem);
  }

  // ---------------------------------------------------------------------------
  // Language detection (English vs Nigerian Pidgin)
  // ---------------------------------------------------------------------------

  // [pattern, weight]. Strong markers rarely occur in English; weak ones do.
  var PIDGIN_MARKERS = [
    [/\bwetin\b/, 2], [/\bdey\b/, 2], [/\babeg\b/, 2], [/\buna\b/, 2], [/\bpikin\b/, 2],
    [/\bsabi\b/, 2], [/\bdi\b/, 2], [/\bwahala\b/, 2], [/\bshey\b/, 2], [/\bbroda\b/, 2],
    [/\bsista\b/, 2], [/\bdis\b/, 1], [/\bdat\b/, 1], [/\bna\b/, 1], [/\bwey\b/, 1],
    [/\bfit\b/, 1], [/\bdon\b/, 1], [/\bwan\b/, 1], [/\bdem\b/, 1], [/\bim\b/, 1],
    [/\bsef\b/, 1], [/\bcari\b/, 1], [/\bmake (i|e|we|dem|una|person)\b/, 1],
    [/\bhow (i|we|person) (go|fit)\b/, 1], [/\bno be\b/, 1], [/\bfor where\b/, 1],
    [/\b(go|fit|don) (win|vote|do|collect|happen|be|register|transfer)\b/, 1],
    [/\bperson (fit|go|collect|wan|suppose)\b/, 1], [/\bsuppose be\b/, 1],
    [/\bno fit\b/, 1], [/\b(help|tell|give|carry|show|take) am\b/, 1], [/\bwho go\b/, 1]
  ];

  var LANG_MARKERS = { pcm: PIDGIN_MARKERS };

  function detectLanguage(q) {
    var n = normalize(q), best = 'en', bestScore = 1;
    Object.keys(LANG_MARKERS).forEach(function (lang) {
      var score = LANG_MARKERS[lang].reduce(function (c, m) { return c + (m[0].test(n) ? m[1] : 0); }, 0);
      if (score > bestScore) { best = lang; bestScore = score; }
    });
    return best;
  }

  // Merge a language pack (data/languages.js): detection markers, stopwords, lexicon.
  function registerLanguagePack(pack) {
    if (!pack) return;
    Object.keys(pack.markers || {}).forEach(function (l) { LANG_MARKERS[l] = pack.markers[l]; });
    (pack.stopwords || []).forEach(function (w) { if (w && !LEXICON[w]) STOPWORDS.add(w); });
    Object.keys(pack.lexicon || {}).forEach(function (w) { if (!LEXICON[w]) { LEXICON[w] = pack.lexicon[w]; QUERY_ONLY[w] = true; } });
  }


  // Apply native-speaker review results (data/translations_reviewed.js, written by
  // scripts/import_reviews.py) over the draft translations. Pass whichever targets exist:
  // { languages: [...], ui: {code: {...}}, rules: AIVD_RULES, pack: AIVD_LANGUAGE_PACK }.
  function applyReviewed(rev, t) {
    if (!rev || !t) return t;
    if (t.languages) t.languages.forEach(function (l) {
      var r = (rev.languages || {})[l.code];
      if (r) { l.status = r.status || l.status; if (r.reviewer) l.reviewer = r.reviewer; if (r.date) l.reviewedOn = r.date; }
    });
    if (t.ui) Object.keys(rev.ui || {}).forEach(function (c) {
      t.ui[c] = t.ui[c] || {};
      Object.keys(rev.ui[c]).forEach(function (k) { t.ui[c][k] = rev.ui[c][k]; });
    });
    if (t.rules) {
      Object.keys(rev.messages || {}).forEach(function (k) {
        t.rules.messages[k] = t.rules.messages[k] || {};
        Object.keys(rev.messages[k]).forEach(function (c) { t.rules.messages[k][c] = rev.messages[k][c]; });
      });
      (t.rules.guardrails || []).forEach(function (g) {
        var m = (rev.guardrails || {})[g.id];
        if (m) Object.keys(m).forEach(function (c) { g.message[c] = m[c]; });
      });
      (t.rules.conflicts || []).forEach(function (cf) {
        var m = (rev.conflicts || {})[cf.id];
        if (m) Object.keys(m).forEach(function (c) {
          if (m[c].resolution) cf['resolution_' + c] = m[c].resolution;
          if (m[c].tension) cf['tension_' + c] = m[c].tension;
        });
      });
    }
    if (t.tips) Object.keys(rev.tips || {}).forEach(function (key) {
      // keys: label.<name> | cat.<id> | <tipId>.title | <tipId>.body
      var parts = key.split('.'), vals = rev.tips[key], target = null;
      if (parts[0] === 'label') target = t.tips.labels[parts[1]];
      else if (parts[0] === 'cat') target = (t.tips.categories.filter(function (c) { return c.id === parts[1]; })[0] || {}).title;
      else {
        var tip = t.tips.tips.filter(function (x) { return x.id === parts[0]; })[0];
        target = tip && tip[parts[1]];
      }
      if (target) Object.keys(vals).forEach(function (c) { target[c] = vals[c]; });
    });
    if (t.pack) {
      t.pack.lexicon = t.pack.lexicon || {};
      Object.keys(rev.glossary || {}).forEach(function (c) {
        Object.keys(rev.glossary[c]).forEach(function (w) {
          var cur = t.pack.lexicon[w] || [];
          rev.glossary[c][w].forEach(function (x) { if (cur.indexOf(x) < 0) cur = cur.concat([x]); });
          t.pack.lexicon[w] = cur;
        });
      });
    }
    return t;
  }

  // ---------------------------------------------------------------------------
  // Retrieval (BM25 over provisions)
  // ---------------------------------------------------------------------------

  function buildIndex(provisions) {
    var docs = provisions.map(function (p) {
      var field = [p.title, p.title, p.text, (p.keywords || []).join(' '), (p.keywords || []).join(' ')].join(' ');
      var toks = expand(tokenize(field));
      var tf = Object.create(null);
      toks.forEach(function (t) { tf[t] = (tf[t] || 0) + 1; });
      return { p: p, tf: tf, len: toks.length };
    });
    var df = Object.create(null);
    docs.forEach(function (d) { Object.keys(d.tf).forEach(function (t) { df[t] = (df[t] || 0) + 1; }); });
    var avgLen = docs.reduce(function (s, d) { return s + d.len; }, 0) / Math.max(1, docs.length);
    return { docs: docs, df: df, N: docs.length, avgLen: avgLen };
  }

  function hasKeyTerm(res, hit) { return res.key < 0 || !!hit.has[res.key]; }

  function search(index, query, k, vocabulary) {
    var qTerms = Array.from(new Set(expand(tokenize(query), true)));
    // Each meaningful word of the question, with the stems it may match: its own stem
    // plus the stems of its synonyms (looked up by the whole word, then by its stem).
    var seen = Object.create(null);
    var base = [];
    tokenize(query).forEach(function (w) {
      var st = stem(w);
      if (seen[st]) return;
      seen[st] = true;
      var v = [st].concat((LEXICON[w] || LEXICON[st] || []).map(stem));
      if (/^\d{1,2}$/.test(w)) v = v.concat(['age', 'years', 'attained'].map(stem));
      base.push({ stem: st, variants: v });
    });
    var baseTerms = base.map(function (b) { return b.stem; });
    var k1 = 1.4, b = 0.75;
    // A content word that appears nowhere in the corpus (and has no synonym that does)
    // usually means the question is about something the documents don't cover, so it
    // counts double against coverage.
    var vocab = vocabulary || index.df;
    var denom = base.reduce(function (n, b) {
      var t = b.stem, variants = b.variants;
      var known = /^\d+$/.test(t) || variants.some(function (v) { return vocab[v]; });
      return n + (known || t.length < 5 ? 1 : 2);
    }, 0);
    var scored = index.docs.map(function (d) {
      var score = 0, matchedBase = 0;
      qTerms.forEach(function (t) {
        var f = d.tf[t];
        if (!f) return;
        var idf = Math.log(1 + (index.N - index.df[t] + 0.5) / (index.df[t] + 0.5));
        score += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.len / index.avgLen));
      });
      base.forEach(function (b) {
        var variants = b.variants;
        if (variants.some(function (v) { return d.tf[v]; })) matchedBase++;
      });
      return { p: d.p, score: score, coverage: denom ? matchedBase / denom : 0, matched: matchedBase,
        has: base.map(function (b) { return b.variants.some(function (v) { return d.tf[v]; }); }) };
    });
    // The most distinctive word of the question: the known word whose variants are rarest in this index.
    var key = -1, keyDf = Infinity;
    base.forEach(function (b, i) {
      var dfs = b.variants.map(function (v) { return index.df[v] || 0; }).filter(Boolean);
      if (!dfs.length) return;
      var df = Math.max.apply(null, dfs);
      if (df < keyDf) { keyDf = df; key = i; }
    });
    scored.sort(function (a, b2) { return b2.score - a.score; });
    return { hits: scored.slice(0, k || 3), queryTerms: baseTerms, key: key };
  }

  // ---------------------------------------------------------------------------
  // Guardrails
  // ---------------------------------------------------------------------------

  function checkGuardrails(rules, query) {
    var n = normalize(query);
    for (var i = 0; i < rules.guardrails.length; i++) {
      var g = rules.guardrails[i];
      // "allow" patterns are informational phrasings that must NOT be refused
      // (e.g. "is vote buying an offence?").
      if ((g.allow || []).some(function (re) { return re.test(n); })) continue;
      if (g.patterns.some(function (re) { return re.test(n); })) return g;
    }
    return null;
  }

  // ---------------------------------------------------------------------------
  // Answer composition
  // ---------------------------------------------------------------------------

  // ---------------------------------------------------------------------------
  // Spoken text for pre-recorded voice clips (scripts/voice_texts.js uses the same functions,
  // and the app plays a clip only if its hash still matches the text, so edits never play stale audio).
  function hashText(s) {   // FNV-1a over UTF-16 code units, hex
    var h = 0x811c9dc5;
    s = String(s);
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  }
  function tipSpeech(tip, lang) { return (tip.title[lang] || tip.title.en) + '. ' + (tip.body[lang] || tip.body.en); }
  function provisionSpeech(p, actName) {
    return (actName || 'Electoral Act 2026') + ', section ' + p.section + (p.subsection ? ', subsection ' + p.subsection : '') + '. ' + p.text;
  }

  function citationLabel(p, actName) {
    if (!p.section) return actName + ' (section number to be confirmed)';
    return actName + ', s. ' + p.section + (p.subsection ? '(' + p.subsection + ')' : '');
  }

  function excerpt(text, queryTerms, maxLen) {
    maxLen = maxLen || 420;
    // (No regex lookbehind: Safari before iOS 16.4 can't parse it.)
    var sentences = String(text).replace(/([.;:])\s+/g, '$1\u0000').split('\u0000');
    if (text.length <= maxLen) return text;
    // Pick the sentence window with the most query-term hits.
    var best = 0, bestScore = -1;
    sentences.forEach(function (s, i) {
      var toks = new Set(tokenize(s).map(stem));
      var sc = queryTerms.reduce(function (c, t) { return c + (toks.has(t) ? 1 : 0); }, 0);
      if (sc > bestScore) { bestScore = sc; best = i; }
    });
    var out = '';
    for (var j = best; j < sentences.length && (out + sentences[j]).length <= maxLen; j++) out += (out ? ' ' : '') + sentences[j];
    if (!out) out = sentences[best].slice(0, maxLen);
    return (best > 0 ? '… ' : '') + out + (out.length < text.length ? ' …' : '');
  }

  // Message in the requested language, falling back to English when not translated yet.
  function msg(obj, lang) { return (obj && (obj[lang] || obj.en)) || ''; }

  // ---------------------------------------------------------------------------
  // Small talk ("Hi", "Thank you", "Who are you?", "Tell me a joke")
  // ---------------------------------------------------------------------------
  // A message counts as small talk only when nothing is left once the small-talk phrases
  // (rules.chat) and polite fillers are removed, so "Hi, how do I register?" is still
  // answered from the law. Replies are fixed, reviewed texts (rules.messages.chat_<id>).
  var CHAT_LANG = [
    ['pcm', /\b(how far|wetin|how you dey|how body|abeg|oya|no wahala|you sabi|kampe|i dey bored|you no sabi|you too much)\b/],
    ['yo', /\b(bawo|e ku|e kaaro|ekaaro|e kaasan|e kaale|e se|ese|e seun|o seun|o dabo|odabo|o dara|o daa|se daadaa|se alafia|ta ni o|tani o|kini o le se|beeni|rara|o di gba)\b/],
    ['ig', /\b(kedu|nnoo|ndewo|daalu|dalu|imeela|ka o di|ka emesia|onye ka i bu|kedu onye|i mere nke oma|biko|mba)\b/],
    ['ha', /\b(sannu|ina kwana|ina wuni|barka da|na gode|nagode|mun gode|sai an?jima|sai gobe|sai wani|yaya|madalla|da kyau|wanene|me za ka iya yi|toh|shikenan|dan allah|don allah)\b/]
  ];
  function smallTalk(rules, query) {
    var list = rules.chat || [];
    if (!list.length) return null;
    var n = normalize(query), found = null;
    list.forEach(function (c) {
      c.patterns.forEach(function (re) {
        var g = new RegExp(re.source, 'g');
        if (g.test(n)) { found = found || c.id; n = n.replace(new RegExp(re.source, 'g'), ' '); }
      });
    });
    if (!found) return null;
    if (rules.chatFillers) n = n.replace(new RegExp(rules.chatFillers.source, 'g'), ' ');
    if (n.replace(/[^a-z0-9]/g, '')) return null;   // something else is being asked
    var lang = null, all = normalize(query);
    CHAT_LANG.forEach(function (x) { if (!lang && x[1].test(all)) lang = x[0]; });
    return { id: found, lang: lang };
  }

  function createEngine(opts) {
    registerLanguagePack(opts.languagePack);
    var provisions = opts.provisions;
    var rules = opts.rules;
    var meta = opts.meta || {};
    var actName = meta.actName || 'Electoral Act 2026';
    var T = Object.assign({ minScore: 2.2, minCoverage: 0.6, relatedMinCoverage: 0.4, guidanceMinTerms: 3, relatedRatio: 0.6, maxCitations: 3 }, opts.thresholds || {});
    var index = buildIndex(provisions);
    var M = rules.messages;

    var byId = Object.create(null);
    provisions.forEach(function (p) { byId[p.id] = p; });

    // INEC guidance (optional): supporting documents, ranked below the Act.
    var G = opts.guidance || { documents: [], guidelines: [] };
    var docsById = Object.create(null);
    (G.documents || []).forEach(function (d) { docsById[d.id] = d; });
    var guidance = (G.guidelines || []).filter(function (g) { return docsById[g.docId]; });
    var gById = Object.create(null);
    guidance.forEach(function (g) { gById[g.id] = g; });
    var gIndex = guidance.length ? buildIndex(guidance) : null;
    var vocab = Object.assign(Object.create(null), index.df, gIndex ? gIndex.df : {});

    // Fill Act-sourced conflict text from the corpus, so the panel always
    // shows the same wording that the citations show.
    function resolveConflict(c) {
      var sources = c.sources.map(function (s) {
        var p = s.provisionId && byId[s.provisionId];
        if (p) return Object.assign({}, s, { text: p.text, page: p.page || null, verified: !!p.verified });
        var g = s.guidanceId && gById[s.guidanceId];
        if (g) {
          var d = docsById[g.docId];
          return Object.assign({}, s, { text: g.text, page: g.page || null, verified: !!g.verified, ocr: !!g.ocr,
            proofread: g.proofread || null, url: d.url, status: d.status });
        }
        return Object.assign({ verified: false }, s);
      });
      return Object.assign({}, c, { sources: sources });
    }

    function sectionReference(q) {
      var out = [];
      var re = /\b(?:section|sect\.?|sec\.?|s\.)\s*(\d{1,3}[a-z]?)\s*(?:\(\s*(\d{1,2})\s*\))?/gi, m;
      while ((m = re.exec(q))) {
        var sec = m[1].toUpperCase(), sub = m[2];
        var hits = provisions.filter(function (p) {
          return String(p.section || '').toUpperCase() === sec && (!sub || p.subsection === sub);
        });
        hits.slice(0, sub ? 1 : 2).forEach(function (p) { if (out.indexOf(p) < 0) out.push(p); });
      }
      return out;
    }

    // Follow-up questions ("What is the punishment for it?", "And if I am blind?"): when the
    // voter is continuing a conversation, the previous question's words are added to the search.
    // The combined result is used only if it is a sourced answer; refusals still apply.
    // A question is read as a follow-up only when it has almost no subject of its own
    // ("What is the penalty?", "Ìgbà wo?", "Can a party agent do it?") or clearly continues
    // ("And if…", "What about…"). "Is it an offence to sell my vote?" has its own subject (sell, vote).
    var CONTINUES = /^(and|but|so|then|what about|how about|what if|and if|if so|wetin about|and wetin|nko|kedu maka|fa)\b/;
    function looksLikeFollowUp(q) {
      var words = tokenize(q).length;
      return words <= 2 || (words <= 4 && CONTINUES.test(normalize(q)));
    }
    function ask(question, options) {
      options = options || {};
      var prev = options.context;
      var single = askOne(question, options);
      if (!prev || !prev.question || single.type === 'refused' || single.type === 'chat' || single.reason === 'empty' || !looksLikeFollowUp(single.question)) return single;
      // A whole sentence about something the documents never mention ("What is the weather in Lagos?")
      // is a new subject, not a follow-up; a word or two ("Ìgbà wo?", "When?") may still continue.
      if (single.reason === 'off_topic' && String(single.question).trim().split(/\s+/).length >= 4) return single;
      // A short follow-up often looks English to the detector; keep the conversation's language.
      var lang = options.lang && options.lang !== 'auto' ? options.lang
        : (single.lang === 'en' && prev.lang && prev.lang !== 'en' && tokenize(single.question).length <= 6 ? prev.lang : single.lang);
      // A "topic" is a section of the Act (s125) or a paragraph of INEC guidance (reg2026-21).
      var topicOf = function (id) { id = String(id); return /^s\d/.test(id) ? id.split('-')[0] : id.split('-').slice(0, 2).join('-'); };
      var prevSections = {};
      (prev.citations || []).concat(prev.guidance || []).forEach(function (c) { prevSections[topicOf(c.id)] = true; });
      var sameTopic = function (r) {   // the main (first) source must be on the same topic as before
        var first = r.type === 'answer' && r.citations.concat(r.guidance || [])[0];
        return !!first && !!prevSections[topicOf(first.id)];
      };
      // On its own the follow-up already lands in the same section as before ("the punishment for it"
      // → the penalty subsection of the same section): that is the most precise answer.
      var alone = single.lang === lang ? single : askOne(question, Object.assign({}, options, { lang: lang }));
      if (sameTopic(alone)) return Object.assign(alone, { followUpOf: prev.question });
      var combined = askOne(prev.question + ' ' + single.question, Object.assign({}, options, { lang: lang }));
      if (combined.type === 'refused') return Object.assign(combined, { question: single.question, followUpOf: prev.question });
      if (combined.type !== 'answer') return alone;
      // The merged search drifted to an unrelated topic while the question has its own answer:
      // treat it as a new question ("Is my vote secret?" after a question about phones).
      if (!sameTopic(combined) && (alone.type === 'answer' || alone.reason === 'off_topic')) return alone;
      return Object.assign(combined, { question: single.question, followUpOf: prev.question });
    }

    function askOne(question, options) {
      options = options || {};
      var q = String(question || '').trim();
      var lang = options.lang && options.lang !== 'auto' ? options.lang : detectLanguage(q);
      var base = { question: q, lang: lang, citations: [], conflicts: [], unverified: false, askedAt: new Date().toISOString() };


      var chat = smallTalk(rules, q);
      if (chat) {
        if (chat.lang && !(options.lang && options.lang !== 'auto')) base.lang = lang = chat.lang;
        return Object.assign(base, { type: 'chat', reason: chat.id, text: msg(M['chat_' + chat.id], lang) });
      }
      if (q.length < 3) {
        return Object.assign(base, { type: 'not_covered', reason: 'empty', text: msg(M.empty, lang) });
      }

      var g = checkGuardrails(rules, q);
      if (g) {
        return Object.assign(base, { type: 'refused', reason: g.id, text: msg(g.message, lang), guardrail: g.id });
      }


      var r = search(index, q, 5, vocab);
      // "What is the punishment/penalty?": prefer provisions that actually state one
      // ("liable on conviction to a fine / imprisonment") over ones that only mention the word.
      var PENALTY_Q = /\b(punish\w*|penalt\w*|sentence\w*|jail\w*|prison\w*|fine|fines|ijiya|hukunci\w*|ntaramahuhu)\b/;
      var STATES_PENALTY = /liable on conviction|imprisonment for a term|maximum fine|a fine of/i;
      if (PENALTY_Q.test(normalize(q))) {
        r.hits.forEach(function (h) { if (STATES_PENALTY.test(h.p.text)) h.score *= 1.6; });
        r.hits.sort(function (a, b) { return b.score - a.score; });
      }
      var debug = r.hits.map(function (h) { return { id: h.p.id, score: +h.score.toFixed(3), coverage: +h.coverage.toFixed(2) }; });
      function cite(p) {
        return {
          id: p.id,
          label: citationLabel(p, actName),
          title: p.title,
          excerpt: excerpt(p.text, r.queryTerms),
          page: p.page || null,
          verified: !!p.verified
        };
      }

      function citeGuidance(h) {
        var g = h.p, d = docsById[g.docId];
        return {
          id: g.id,
          label: d.short + ', ' + g.ref,
          title: g.title,
          excerpt: excerpt(g.text, r.queryTerms),
          page: g.page || null,
          url: d.url + (g.page ? '#page=' + g.page : ''),
          docTitle: d.title,
          year: d.year,
          basis: d.basis,
          status: d.status,
          note: d.note || null,
          ocr: !!g.ocr,
          proofread: g.proofread || null,
          verified: !!g.verified
        };
      }
      // Guidance hits: current documents first, then by score. Strong = same bar as the Act.
      var gr = gIndex ? search(gIndex, q, 8, vocab) : { hits: [] };
      var gStrong = gr.hits.filter(function (h) { return h.score >= T.minScore && h.coverage >= T.minCoverage; });
      var gCurrent = gStrong.filter(function (h) { return docsById[h.p.docId].status === 'current'; });
      var gDated = gStrong.filter(function (h) { return docsById[h.p.docId].status !== 'current'; });
      var guidanceCites = gCurrent.slice(0, 2).concat(gDated.slice(0, 1)).map(citeGuidance);
      debug = debug.concat(gr.hits.slice(0, 3).map(function (h) { return { id: h.p.id, score: +h.score.toFixed(3), coverage: +h.coverage.toFixed(2) }; }));

      function conflictsFor(ids) {
        return (rules.conflicts || []).filter(function (c) {
          return c.triggers.some(function (t) { return ids.has(t); });
        }).map(resolveConflict);
      }

      // A question that names a section ("section 47(3)", "s. 12") gets that provision first.
      var named = sectionReference(q);
      var top = r.hits[0];
      var chosen;
      if (named.length) {
        chosen = named.map(function (p) { return { p: p }; }).concat(
          r.hits.filter(function (h) { return h.coverage >= T.minCoverage && named.indexOf(h.p) < 0; }).slice(0, 1)
        ).slice(0, T.maxCitations);
      } else if (!top || top.score < T.minScore || top.coverage < T.minCoverage) {
        // The Act doesn't settle it. Current INEC guidance may; dated guidance never does on its own.
        // Guidance alone may answer only when it matches at least 3 meaningful words of the question.
        // ...and must contain the question's most distinctive word (the rarest one the corpus knows),
        // so "report vote buying" is not answered by a paragraph about officers' reports.
        var gAlone = gCurrent.filter(function (h) { return h.matched >= T.guidanceMinTerms && hasKeyTerm(gr, h); });
        if (gAlone.length) {
          var gc = gAlone.slice(0, 2).map(citeGuidance);
          return Object.assign(base, {
            type: 'answer',
            basis: 'guidance',
            text: msg(M.guidanceLead, lang).replace('{label}', gc[0].label),
            caveat: msg(M.guidanceCaveat, lang),
            citations: [],
            guidance: gc,
            conflicts: conflictsFor(new Set(gc.map(function (c) { return c.id; }))),
            unverified: gc.some(function (c) { return !c.verified; }),
            debug: debug
          });
        }
        // Weaker matches are offered as reading, never as the answer.
        var related = r.hits.filter(function (h) { return h.score >= T.minScore && h.coverage >= T.relatedMinCoverage; })
          .slice(0, 2).map(function (h) { return cite(h.p); })
          .concat(guidanceCites.slice(0, 1));
        // Not one word of the question appears in the Act or the guidance: it is about something else.
        if (!related.length && r.key < 0 && !(gr.key >= 0) && M.offTopic) return Object.assign(base, { type: 'not_covered', reason: 'off_topic', text: msg(M.offTopic, lang), related: [], debug: debug });
        return Object.assign(base, { type: 'not_covered', reason: 'low_confidence', text: msg(M.notCovered, lang), related: related, debug: debug });
      } else {
        chosen = r.hits.filter(function (h, i) {
          return i === 0 || (h.score >= top.score * T.relatedRatio && h.coverage >= T.minCoverage);
        }).slice(0, T.maxCitations);
      }

      var citations = chosen.map(function (h) { return cite(h.p); });

      var lead = chosen[0].p;
      var summary = lead['summary_' + lang] || (lang === 'en' ? lead.summary_en : null) || null;
      var text;
      if (summary) {
        text = summary;
      } else {
        text = msg(M.extractiveLead, lang).replace('{label}', citations[0].label);
      }

      var ids = new Set(citations.map(function (c) { return c.id; }).concat(guidanceCites.map(function (c) { return c.id; })));

      return Object.assign(base, {
        type: 'answer',
        basis: 'act',
        text: text,
        caveat: msg(M.caveat, lang),
        citations: citations,
        guidance: guidanceCites,
        conflicts: conflictsFor(ids),
        unverified: citations.some(function (c) { return !c.verified; }),
        debug: debug
      });
    }

    return { ask: ask, provisions: provisions, rules: rules, meta: meta, thresholds: T };
  }

  // ---------------------------------------------------------------------------
  // Flag-for-review record
  // ---------------------------------------------------------------------------

  function makeFlagRecord(result, note, reporter) {
    return {
      id: 'flag_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      flaggedAt: new Date().toISOString(),
      note: String(note || '').slice(0, 1000),
      reporter: reporter || null,
      question: result.question,
      lang: result.lang,
      type: result.type,
      reason: result.reason || null,
      answer: result.text,
      citations: (result.citations || []).concat(result.guidance || []).map(function (c) { return c.label; }),
      status: 'open'
    };
  }

  return {
    createEngine: createEngine,
    detectLanguage: detectLanguage,
    smallTalk: smallTalk,
    registerLanguagePack: registerLanguagePack,
    applyReviewed: applyReviewed,
    hashText: hashText,
    tipSpeech: tipSpeech,
    provisionSpeech: provisionSpeech,
    makeFlagRecord: makeFlagRecord,
    _internals: { tokenize: tokenize, expand: expand, normalize: normalize, stem: stem, search: search, LEXICON: LEXICON }
  };
});
