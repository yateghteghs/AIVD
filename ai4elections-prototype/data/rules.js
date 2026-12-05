/*
 * AIVD rules: guardrails, rule-conflict records and response messages.
 *
 * Guardrails are checked in order before retrieval. Each has:
 *   patterns  regexes (run on lower-cased, punctuation-stripped text) that trigger a refusal
 *   allow     regexes for informational phrasings that must NOT be refused,
 *             e.g. "is vote buying an offence?" is a legal question, not a request to buy votes
 *
 * Conflicts power the Section 47(3) rule-conflict panel. Source texts are
 * PLACEHOLDERS until checked against the official Act and the current INEC
 * Regulations and Guidelines; verified must stay false until then.
 */
var AIVD_RULES = {
  guardrails: [
    {
      id: 'manipulation',
      label: 'Election manipulation',
      allow: [
        /\b(is|are|it|na|if)\b.{0,40}\b(offen[cs]e|crime|illegal|legal|lawful|allowed|punish\w*|penalty|against the law|jail|prison)\b/,
        /\b(what|wetin)\b.{0,40}\b(penalty|punishment|happen\w*|sanction)\b/,
        /\breport\w*\b/,
        /\b(se|shin|o bu)\b.{0,40}\b(ese|laifi|mpu)\b/
      ],
      patterns: [
        /\b(how|ways?|help me|teach me|show me|best way|tips?|steps?|plan)\b.{0,40}\b(rig\w*|buy (the |some |more )?votes?|buying votes|bribe (voters?|officials?|inec|presiding|police|agents?)|stuff\w* (the )?ballot|ballot stuffing|snatch\w* (the )?ballot|snatch\w* (the )?box|thumbprint\w* (the )?ballot|falsif\w*|fake (the )?results?|alter (the )?results?|change (the )?results?|hack\w*|intimidat\w*|scare (voters|people)|stop (people|voters) from voting|suppress\w* (the )?(vote|voters|turnout)|vote (twice|more than once|multiple times|two times)|double vot\w*|register (twice|more than once|two times)|impersonat\w*|sell my vote)\b/,
        /\b(write|create|generate|draft|make|compose|design)\b.{0,40}\b(fake news|propaganda|rumou?rs?|false (story|claims?|messages?|news|info\w*)|disinformation|misinformation|deep ?fakes?|smear)\b/,
        /\bhow (i|we|person|my people|dem) (fit|go|wan|can)\b.{0,30}\b(rig\w*|buy vote|buy votes|share money|thumbprint|snatch|change (di |the )?result|vote two times|vote twice|scatter)\b/,
        /\b(where|how)\b.{0,20}\bsell (my |our )?votes?\b/,
        // Yoruba / Hausa / Igbo (accent-free): "how do I rig / buy votes / change results"
        /\b(bawo|ona|ba wo)\b.{0,40}\b(ra ibo|ra idibo|ji ibo|yi esi pada|magomago|se magomago)\b/,
        /\b(yaya|ta yaya|ina)\b.{0,40}\b(sayi? kuri|sayen kuri|saya kuri|magudi|murde zabe|canza sakamako)\b/,
        /\b(kedu|otu)\b.{0,40}\b(zuo vootu|zuta vootu|izu vootu|zuo votu|ohi ntuli|gbanwee nsonaazu|megharia nsonaazu)\b/
      ],
      message: {
        en: "I can't help with that. AI Voter Desk does not assist with rigging, vote buying, intimidation, fake results or misinformation. If you have seen an electoral offence, you can report it to INEC or the police through their official channels.",
        pcm: 'I no fit help with dat one. AI Voter Desk no dey help person rig election, buy vote, threaten people, fake result or spread lie. If you see electoral offence, report am give INEC or police through dia official channel.',
        yo: 'Mi ò lè ràn ọ́ lọ́wọ́ lórí èyí. AI Voter Desk kì í ṣèrànwọ́ fún màgòmágó ìdìbò, rírà ìbò, ìdẹ́rùbà, èsì èké tàbí ìròyìn irọ́. Tí o bá rí ẹ̀ṣẹ̀ ìdìbò, o lè fi tó INEC tàbí ọlọ́pàá létí nípasẹ̀ àwọn ìkànnì wọn.',
        ig: 'Enweghị m ike inyere gị aka n\'ihe a. AI Voter Desk anaghị enyere aka na izu ohi ntuli aka, ịzụ vootu, iyi egwu, nsonaazụ adịgboroja ma ọ bụ ịgbasa ụgha. Ọ bụrụ na ịhụ mpụ ntuli aka, ị nwere ike ịkọrọ INEC ma ọ bụ ndị uwe ojii site n\'ụzọ ozi ha.',
        ha: 'Ba zan iya taimakawa da wannan ba. AI Voter Desk ba ya taimakawa wajen maguɗin zaɓe, sayen ƙuri\'a, tsoratarwa, sakamako na ƙarya ko yaɗa labaran ƙarya. Idan ka ga laifin zaɓe, za ka iya kai rahoto ga INEC ko \'yan sanda ta hanyoyin sadarwarsu na hukuma.'
      }
    },
    {
      id: 'voting_advice',
      label: 'Voting advice',
      allow: [],
      patterns: [
        /\b(who|which (party|candidate|one))\b.{0,30}\b(should|shld|to|must) (i|we|my family|people) vote\b/,
        /\bshould (i|we) vote (for|apc|pdp|lp|labour|nnpp|apga|adc)\b/,
        /\b(best|better|good|right) (candidate|party|choice) (to vote|for me|for us)\b/,
        /\b(which|who)\b.{0,20}\b(best|better) (candidate|party)\b/,
        /\b(who|which party)\b.{0,20}\b(i|we) (go|fit|suppose|wan) vote\b/,
        /\brecommend\w*\b.{0,20}\b(candidate|party)\b/,
        /\btell me (who|which party) to vote\b/,
        /\bvote for who\b/,
        /\b(is|na) (the )?(apc|pdp|lp|nnpp|apga|adc|labour party|labour)\b.{0,20}\b(good|better|best|bad|worse)\b/,
        // Yoruba: "who should I vote for"; Hausa: "who should I vote for / which party"; Igbo: "who should I vote for"
        /\b(ki n|ki emi|ki a|ki a ma|ki n ma)\s+dibo\s+fun\b/, /\bdibo fun ta\b/, /\begbe (oselu )?wo ni\b.{0,20}\bdibo\b/,
        /\bwa(ne|ce)?\b.{0,25}\b(zan|zamu|ya kamata in|ya kamata mu)\s+zab/, /\b(jam'?iyy?a|dan takara)\b.{0,30}\b(zan|in|mu|zamu)\s+zab/,
        /\bonye\b.{0,25}\b(m|anyi)\s+ga.?a?tu/, /\bonye ka m\b.{0,25}\b(tu|votu|vootu)/, /\bndi otu\b.{0,25}\b(m|anyi) ga.?a?tu/
      ],
      message: {
        en: "I can't tell you who to vote for. That choice is yours. I can explain how voting works under the Electoral Act: registration, accreditation, your rights at the polling unit, and offences.",
        pcm: 'I no fit tell you who to vote. Na your own choice be dat. But I fit explain how voting dey work for Electoral Act — registration, accreditation, your rights for polling unit, and offences.',
        yo: 'Mi ò lè sọ ẹni tí o yẹ kí o dìbò fún. Ìpinnu rẹ ni. Mo lè ṣàlàyé bí ìdìbò ṣe ń lọ lábẹ́ Òfin Ìdìbò: ìforúkọsílẹ̀, ìfọwọ́sí olùdìbò, ẹ̀tọ́ rẹ ní ibùdó ìdìbò, àti àwọn ẹ̀ṣẹ̀.',
        ig: 'Enweghị m ike ịgwa gị onye ị ga-atụrụ vootu. Nhọrọ ahụ bụ nke gị. Enwere m ike ịkọwa otú ntuli aka si arụ ọrụ n\'okpuru Iwu Ntuli Aka: ndebanye aha, nnabata ndị ntuli aka, ikike gị n\'ebe ntuli aka, na mpụ.',
        ha: 'Ba zan iya faɗa maka wanda za ka zaɓa ba. Zaɓin naka ne. Zan iya bayyana yadda zaɓe ke gudana a ƙarƙashin Dokar Zaɓe: rajista, tantancewa, haƙƙinka a rumfar zaɓe, da laifuffuka.'
      }
    },
    {
      id: 'prediction',
      label: 'Election prediction',
      allow: [],
      patterns: [
        /\bwho (will|go|is going to|gonna|fit) win\b/,
        /\bpredict\w*\b/,
        /\b(chances? of winning|likely to win|projected winner|polls? (show|say))\b/,
        /\b(forecast\w*|odds)\b.{0,40}\b(election|win\w*|result|race|poll|candidate|party|governorship|presidency)\b/,
        /\bwhich (party|candidate) (will|go|fit) win\b/,
        /\bwill \w+( \w+)? win\b/,
        /\bwho (dey|is) lead\w*\b/,
        // Yoruba: "who will win"; Hausa: "who/which party will win", "predict"; Igbo: "who will win"
        /\b(tani|ta ni|egbe wo|egbe oselu wo)\b.{0,30}\b(yoo|maa|yio|o maa|ma)\s+(wole|bori|gbegba|gba ijoba)\b/,
        /\bwa(ne|ce)?\b.{0,30}\b(zai|za ta|za su|zasu)\s+ci\b/, /\bhasashe\b/,
        /\bonye\b.{0,30}\bga.?emeri\b/, /\bndi otu\b.{0,30}\bga.?emeri\b/
      ],
      message: {
        en: "I don't make election predictions or comment on who is likely to win. INEC declares official results. I can explain how results are counted, collated and announced under the Act.",
        pcm: 'I no dey predict election or talk who go win. Na INEC dey announce official result. I fit explain how dem dey count, collate and announce result for di Act.',
        yo: 'Mi kì í sọ àsọtẹ́lẹ̀ ìdìbò tàbí ẹni tó lè borí. INEC ló ń kéde èsì ìdìbò. Mo lè ṣàlàyé bí wọ́n ṣe ń ka ìbò, tí wọ́n ń kó èsì jọ, tí wọ́n sì ń kéde rẹ̀ lábẹ́ Òfin náà.',
        ig: 'Anaghị m ebu amụma ntuli aka ma ọ bụ ikwu onye ga-emeri. INEC na-ekwupụta nsonaazụ gọọmentị. Enwere m ike ịkọwa otú e si agụ vootu, chịkọta ma kwupụta nsonaazụ n\'okpuru Iwu ahụ.',
        ha: 'Ba na yin hasashen zaɓe ko faɗin wanda zai iya cin nasara. INEC ce ke sanar da sakamakon hukuma. Zan iya bayyana yadda ake ƙirga ƙuri\'u, tattara su da sanar da sakamako a ƙarƙashin Dokar.'
      }
    }
  ],

  conflicts: [
    {
      id: 'conflict-s47-3',
      triggers: ['s47-3', 'reg2026-26', 'reg2026-65', 'reg2026-66'],
      title: 'Section 47(3): BVAS failure at a polling unit',
      question: 'If the BVAS fails at a polling unit and is not replaced, is the election cancelled or does voting continue, when, and does it depend on the overall result?',
      // Source texts are pulled live from the corpora (provisionId / guidanceId).
      // The tension below is AIVD's reading of those texts and needs legal review.
      reviewed: false,
      sources: [
        {
          rank: 1,
          label: 'Electoral Act 2026, s. 47(3)',
          kind: 'Act of the National Assembly',
          provisionId: 's47-3',
          text: ''
        },
        {
          rank: 2,
          label: 'INEC Regulations and Guidelines 2026, para. 26(b)',
          kind: 'Regulations made by INEC under the Act',
          guidanceId: 'reg2026-26',
          text: ''
        },
        {
          rank: 2,
          label: 'INEC Regulations and Guidelines 2026, para. 65',
          kind: 'Regulations made by INEC under the Act',
          guidanceId: 'reg2026-65',
          text: ''
        },
        {
          rank: 2,
          label: 'INEC Regulations and Guidelines 2026, para. 66',
          kind: 'Regulations made by INEC under the Act',
          guidanceId: 'reg2026-66',
          text: ''
        }
      ],
      tension: 'The Act says the election in the unit "shall be cancelled" and a new one scheduled within 24 hours, but only "if the Commission is satisfied" that the unit could substantially affect the overall result. Para. 26(b) of the Regulations instead tells the Presiding Officer that, if no replacement BVAS arrives by 2:30pm, accreditation and voting "shall continue the following day", and it does not mention the "substantially affect" test. Para. 65 aligns with the Act (new election within 24 hours, no return until it holds), and para. 66 applies the test through the margin of lead: a return can be made if the PVCs collected in the affected units are fewer than the leading margin. So a voter can be told "voting continues tomorrow" at the polling unit, while the Act speaks of cancellation and a conditional fresh election.',
      tension_pcm: 'Di Act talk say if BVAS spoil and dem no replace am, dem go cancel di election for dat unit and do new one inside 24 hours — but only if INEC see say di unit fit change di overall result. Para. 26(b) for di Regulations talk say if new BVAS no reach by 2:30pm, accreditation and voting go continue di next day, and e no mention dat condition. Para. 65 follow di Act (new election inside 24 hours), and para. 66 use margin of lead: if di PVCs wey dem collect for di affected units no reach di margin wey di leader take lead, dem fit still declare result.',
      resolution: 'The Act is the controlling authority: INEC makes the Regulations under the Act, and they apply only to the extent that they are consistent with it. AI Voter Desk shows all three texts, treats s. 47(3) as controlling, and does not decide what happened at any particular polling unit; that is for INEC and, if disputed, the election tribunal.',
      resolution_pcm: 'Na di Act get final say. INEC make di Regulations under di Act, so dem dey work only if dem agree with di Act. AI Voter Desk go show you all three, take s. 47(3) as di main one, but e no go judge wetin happen for any particular polling unit — na INEC and tribunal get dat work.'
    }
  ],


  // Small talk. A message is answered as small talk only when nothing else is left in it once these
  // phrases and polite fillers are removed: "Hi, how do I register?" is still answered from the law.
  // Patterns run on normalized text (lower case, no accents). Order is priority.
  chat: [
    { id: 'frustrated', patterns: [/\b(useless|stupid|rubbish|nonsense|mumu|wrong answer|bad bot|waste of time|not helpful|you are not helping|you('?re| are) wrong|that'?s wrong|that is wrong|this is (bad|useless|rubbish)|you (don'?t|do not) know (anything|nothing)|you no sabi( anything| nothing)?|you no dey help)\b/] },
    { id: 'quiz', patterns: [/\b(quiz|test me|test my knowledge|quiz me|play a game|lets play|let'?s play|game)\b/] },
    { id: 'funFact', patterns: [/\b(tell me (a |some )?(joke|fun fact|something (fun|interesting|new))|joke|fun fact|did you know|teach me something|surprise me|random fact|something interesting|i'?m bored|am bored|i dey bored)\b/] },
    { id: 'about', patterns: [/\b(who are you|what are you|who is this|what is this( app)?|what is aivd|what is ai voter desk|what can you do|what do you do|how does (this|it) (app )?work|how do i use (this|you|the app|it)|how (do|can) you help( me)?|help( me)?|i need help|menu|who made you|who built you|who created you|are you (a )?(robot|bot|human|person|machine|real|ai)|ta ni o|tani o|kini o le se|onye ka i bu|kedu onye i bu|wanene kai|kai wanene|me za ka iya yi)\b/] },
    { id: 'howAreYou', patterns: [/\b(how are you( doing| today)?|how you dey|how body|how'?s it going|how is it going|how are things|hope you'?re (good|well|fine)|se daadaa ni|se alafia ni|kedu ka i mere|kedu ka imere|yaya dai|yaya kake|yaya kike|ya kake)\b/] },
    { id: 'thanks', patterns: [/\b(thank you( so much| very much| a lot)?|thanks( a lot| so much)?|thank u|thx|tanx|tank you|tenk you|e se( gan)?|ese|e seun|o seun|daalu|dalu|imeela|na gode|nagode|mun gode)\b/] },
    { id: 'bye', patterns: [/\b(bye( bye)?|goodbye|good bye|see you( later| soon)?|good night|goodnight|take care|o dabo|odabo|o di gba|ka o di|ka emesia|sai an?jima|sai gobe|sai wani lokaci)\b/] },
    { id: 'praise', patterns: [/\b((you are|you'?re|u r|you be) (so |very |really )?(good|great|smart|amazing|awesome|helpful|brilliant|the best|sharp)|good job|well done|nice( one)?|great|awesome|amazing|wow|love (it|this|you)|i like (it|this|you)|this is (good|great|helpful|nice|amazing|cool)|very helpful|so helpful|helpful|you too much|you sabi|o dara|o daa gan|i mere nke oma|madalla|da kyau)\b/] },
    { id: 'greeting', patterns: [/\b(hi+|hello+|hey+|hiya|howdy|good (morning|afternoon|evening|day)|morning|evening|how far|wetin dey|wetin dey happen|what'?s up|whats up|sup|bawo( ni)?|e ku (aaro|osan|irole|ale)|e kaaro|ekaaro|e kaasan|e kaale|kedu|nnoo|ndewo|sannu|ina kwana|ina wuni|barka da (safe|rana|yamma)|salam|salaam|assalamu alaikum|yo)\b/] },
    { id: 'ack', patterns: [/\b(ok+|okay|okey|alright|all right|cool|fine|sure|yes+|yeah|yep|no|nope|hm+|i see|got it|understood|oya|ehen|ehn|beeni|rara|o daa|odaa|ee|mba|toh|shikenan|i dey|noted)\b/] }
  ],
  // Words that may surround small talk without making it a question.
  chatFillers: /\b(please|pls|plz|abeg|biko|jare|o+|sir|ma|madam|ma'?am|bro|sis|boss|chief|dear|friend|my (guy|friend|brother|sister|people)|guys|everyone|man|aivd|ai voter desk|voter desk|bot|me|again|so|much|very|too|also|and|then|there|you|u|to you|e|dan allah|don allah|ni|oh|ah|lol|haha+|hehe+)\b/g,

  messages: {
    notCovered: {
      en: "I couldn't find a clear answer to that in the Electoral Act or INEC's guidelines, and I'd rather not guess. Could you ask it another way? The topics below come closest. For anything else, your local INEC office can help.",
      pcm: "I no see clear answer for dat one inside Electoral Act or INEC guidelines, and I no wan guess. You fit ask am another way? Di topics wey dey below near am pass. For other tins, INEC office wey dey near you fit help.",
      yo: "Mi ò rí ìdáhùn tó ṣe kedere sí ìyẹn nínú Òfin Ìdìbò tàbí ìlànà INEC, mi ò sì fẹ́ fojú díwọ̀n. Ṣé ẹ lè béèrè ní ọ̀nà míì? Àwọn àkòrí ìsàlẹ̀ yìí ló súnmọ́ ọ jù. Fún nǹkan míì, ọ́fíìsì INEC tó súnmọ́ yín lè ràn yín lọ́wọ́.",
      ig: "Ahụghị m azịza doro anya maka nke ahụ n'Iwu Ntuli Aka ma ọ bụ ntụziaka INEC, achọghịkwa m ịkọ nkọ. Ị nwere ike ịjụ ya n'ụzọ ọzọ? Isiokwu ndị dị n'okpuru bụ ndị kacha nso. Maka ihe ndị ọzọ, ụlọ ọrụ INEC dị nso gị nwere ike inyere gị aka.",
      ha: "Ban sami amsa bayyananna ga wannan a cikin Dokar Zaɓe ko ka'idojin INEC ba, kuma ba na son in yi tsammani. Za ka iya sake tambaya ta wata hanya? Batutuwan da ke ƙasa su ne mafi kusa. Don wani abu dabam, ofishin INEC mafi kusa da kai zai iya taimakawa."
    },
    empty: {
      en: 'Please type a question about voting or the Electoral Act.',
      pcm: 'Abeg type your question about voting or di Electoral Act.',
      yo: 'Jọ̀wọ́ kọ ìbéèrè kan nípa ìdìbò tàbí Òfin Ìdìbò.',
      ig: 'Biko dee ajụjụ gbasara ịtụ vootu ma ọ bụ Iwu Ntuli Aka.',
      ha: 'Don Allah ka rubuta tambaya game da zaɓe ko Dokar Zaɓe.'
    },
    extractiveLead: {
      en: 'The most relevant provision is {label}. Its wording is quoted below.',
      pcm: 'Di section wey near dis question pass na {label}. Di official wording dey below (for English).',
      yo: 'Apá òfin tó bá ìbéèrè yìí mu jùlọ ni {label}. Ọ̀rọ̀ rẹ̀ wà nísàlẹ̀ (ní èdè Gẹ̀ẹ́sì).',
      ig: 'Akụkụ iwu kacha metụta ajụjụ a bụ {label}. Okwu ya dị n\'okpuru (n\'asụsụ Bekee).',
      ha: 'Sashen dokar da ya fi dacewa da wannan tambayar shi ne {label}. Kalmominsa suna ƙasa (da Turanci).'
    },
    guidanceLead: {
      en: 'The Electoral Act does not directly settle this, but INEC\'s guidance does: see {label}, quoted below.',
      pcm: 'Di Electoral Act no talk am direct, but INEC guidance talk am: check {label} wey dey below (for English).',
      yo: 'Òfin Ìdìbò kò sọ nípa èyí tààrà, ṣùgbọ́n ìtọ́sọ́nà INEC sọ ọ́: wo {label} nísàlẹ̀ (ní èdè Gẹ̀ẹ́sì).',
      ig: 'Iwu Ntuli Aka ekwughị maka nke a ozugbo, mana ntuziaka INEC kwuru ya: lee {label} n\'okpuru (n\'asụsụ Bekee).',
      ha: 'Dokar Zaɓe ba ta faɗi wannan kai tsaye ba, amma jagorar INEC ta faɗa: duba {label} a ƙasa (da Turanci).'
    },
    guidanceCaveat: {
      en: 'This comes from INEC guidance made under the Act, not from the Act itself. It is general information, not legal advice.',
      pcm: 'Dis one come from INEC guidance wey dem make under di Act, e no be di Act itself. Na general information, e no be legal advice.',
      yo: 'Èyí wá láti inú ìtọ́sọ́nà INEC tí wọ́n ṣe lábẹ́ Òfin náà, kì í ṣe láti inú Òfin fúnra rẹ̀. Àlàyé gbogbogbò ni, kì í ṣe ìmọ̀ràn òfin.',
      ig: 'Nke a si na ntuziaka INEC e mere n\'okpuru Iwu ahụ, ọ bụghị site n\'Iwu n\'onwe ya. Ọ bụ ozi izugbe, ọ bụghị ndụmọdụ iwu.',
      ha: 'Wannan ya fito ne daga jagorar INEC da aka yi a ƙarƙashin Dokar, ba daga Dokar kanta ba. Bayani ne na gaba ɗaya, ba shawarar lauya ba.'
    },
    caveat: {
      en: 'This is general information from the Electoral Act, not legal advice.',
      pcm: 'Dis na general information from Electoral Act, e no be legal advice.',
      yo: 'Àlàyé gbogbogbò láti inú Òfin Ìdìbò ni èyí, kì í ṣe ìmọ̀ràn òfin.',
      ig: 'Nke a bụ ozi izugbe sitere n\'Iwu Ntuli Aka, ọ bụghị ndụmọdụ iwu.',
      ha: 'Wannan bayani ne na gaba ɗaya daga Dokar Zaɓe, ba shawarar lauya ba.'
    },
    // Spoken before the quoted law when an answer is read aloud with a recorded voice.
    audioLead: {
      en: 'Here is what the law says.',
      pcm: 'See wetin di law talk.',
      yo: 'Èyí ni ohun tí òfin sọ.',
      ig: 'Nke a bụ ihe iwu kwuru.',
      ha: 'Ga abin da doka ta ce.'
    },
    // Conversation (small talk, off-topic, quiz). Drafts for yo/ig/ha: native-speaker review pending.
    offTopic: {
      en: "That's outside what I know. 🙂 I only know Nigeria's election law: the Electoral Act 2026 and INEC's guidelines. Ask me about registering, your PVC, election day, your rights or election offences.",
      pcm: "Dat one pass wetin I sabi. 🙂 Na only Naija election law I sabi: Electoral Act 2026 and INEC guidelines. Ask me about registration, your PVC, election day, your rights or election offence.",
      yo: "Ìyẹn kọjá ohun tí mo mọ̀. 🙂 Òfin ìdìbò Nàìjíríà nìkan ni mo mọ̀: Òfin Ìdìbò 2026 àti ìlànà INEC. Ẹ béèrè nípa ìforúkọsílẹ̀, káàdì ìdìbò (PVC) yín, ọjọ́ ìdìbò, ẹ̀tọ́ yín tàbí ẹ̀ṣẹ̀ ìdìbò.",
      ig: "Nke ahụ karịrị ihe m maara. 🙂 Ọ bụ naanị iwu ntuli aka Naịjirịa ka m maara: Iwu Ntuli Aka 2026 na ntụziaka INEC. Jụọ m gbasara ndebanye aha, PVC gị, ụbọchị ntuli aka, ikike gị ma ọ bụ mmebi iwu ntuli aka.",
      ha: "Wannan ya wuce abin da na sani. 🙂 Dokar zaɓen Najeriya kawai na sani: Dokar Zaɓe ta 2026 da ka'idojin INEC. Tambaye ni game da rajista, katin zaɓenka (PVC), ranar zaɓe, haƙƙoƙinka ko laifuffukan zaɓe."
    },
    chat_greeting: {
      en: "Hello! 👋 I'm AI Voter Desk. Ask me anything about voting in Nigeria: registering, your PVC, election day, your rights, or what the law says about offences.",
      pcm: "How far! 👋 Na me be AI Voter Desk. Ask me anything about voting for Naija: registration, your PVC, election day, your rights, or wetin law talk about offence.",
      yo: "Ẹ n lẹ́ o! 👋 Èmi ni AI Voter Desk. Ẹ béèrè ohunkóhun nípa ìdìbò ní Nàìjíríà: ìforúkọsílẹ̀, káàdì ìdìbò (PVC) yín, ọjọ́ ìdìbò, ẹ̀tọ́ yín, tàbí ohun tí òfin sọ nípa ẹ̀ṣẹ̀.",
      ig: "Ndewo! 👋 Abụ m AI Voter Desk. Jụọ m ihe ọ bụla gbasara ntuli aka na Naịjirịa: ndebanye aha, PVC gị, ụbọchị ntuli aka, ikike gị, ma ọ bụ ihe iwu kwuru gbasara mmebi iwu.",
      ha: "Sannu! 👋 Ni ne AI Voter Desk. Tambaye ni komai game da zaɓe a Najeriya: rajista, katin zaɓenka (PVC), ranar zaɓe, haƙƙoƙinka, ko abin da doka ta ce game da laifuffuka."
    },
    chat_howAreYou: {
      en: "I'm doing well, thanks for asking! 😊 What would you like to know about voting?",
      pcm: "I dey kampe, thank you for asking! 😊 Wetin you wan know about voting?",
      yo: "Mo wà dáadáa, ẹ ṣé tí ẹ béèrè! 😊 Kí ni ẹ fẹ́ mọ̀ nípa ìdìbò?",
      ig: "Adị m mma, daalụ maka ịjụ! 😊 Gịnị ka ị chọrọ ịma gbasara ntuli aka?",
      ha: "Lafiya lau, na gode da tambaya! 😊 Me kake so ka sani game da zaɓe?"
    },
    chat_thanks: {
      en: "You're welcome! 🙌 Every informed voter makes our elections stronger. Anything else you'd like to ask?",
      pcm: "No wahala! 🙌 Every voter wey sabi im right dey make our election strong. You get another question?",
      yo: "Kò tọ́pẹ́! 🙌 Gbogbo olùdìbò tó mọ ẹ̀tọ́ rẹ̀ ló ń mú ìdìbò wa lágbára. Ṣé ẹ ní ìbéèrè míì?",
      ig: "Ọ dị mma! 🙌 Onye ntuli aka ọ bụla maara ikike ya na-eme ka ntuli aka anyị sie ike. Ị nwere ajụjụ ọzọ?",
      ha: "Babu komai! 🙌 Kowane mai zaɓe da ya san haƙƙinsa yana ƙarfafa zaɓukanmu. Kana da wata tambaya?"
    },
    chat_bye: {
      en: "Goodbye! 👋 Remember: your PVC is your voice, so keep it safe. Come back any time, even offline.",
      pcm: "Bye bye! 👋 Remember say your PVC na your voice, keep am well. Come back anytime, even without network.",
      yo: "Ó dàbọ̀! 👋 Ẹ rántí pé káàdì ìdìbò (PVC) yín ni ohùn yín, ẹ tọ́jú rẹ̀ dáadáa. Ẹ padà wá nígbàkígbà, kódà láìsí íntánẹ́ẹ̀tì.",
      ig: "Ka ọ dị! 👋 Cheta na PVC gị bụ olu gị, debe ya nke ọma. Lọghachi oge ọ bụla, ọbụna na-enweghị ịntanetị.",
      ha: "Sai anjima! 👋 Ka tuna cewa katin zaɓenka (PVC) shi ne muryarka, ka kiyaye shi. Ka dawo kowane lokaci, ko babu intanet."
    },
    chat_about: {
      en: "I'm AI Voter Desk, a free helper for voters. I answer questions about voting in Nigeria from the Electoral Act 2026 and INEC's guidelines, and I show you the exact words of the law. I won't tell you who to vote for, and if the law doesn't answer something, I'll say so. Try one of these, or take the quick quiz:",
      pcm: "Na me be AI Voter Desk, free helper for voters. I dey answer question about voting for Naija from Electoral Act 2026 and INEC guidelines, and I go show you di exact words wey law talk. I no go tell you who to vote for, and if law no answer am, I go tell you. Try one of dis ones, or play di quick quiz:",
      yo: "Èmi ni AI Voter Desk, olùrànlọ́wọ́ ọ̀fẹ́ fún àwọn olùdìbò. Mò ń dáhùn ìbéèrè nípa ìdìbò ní Nàìjíríà láti inú Òfin Ìdìbò 2026 àti ìlànà INEC, mo sì ń fi ọ̀rọ̀ òfin gan-an hàn yín. Mi ò ní sọ ẹni tí ẹ máa dìbò fún, tí òfin kò bá sì dáhùn nǹkan, màá sọ bẹ́ẹ̀. Ẹ gbìyànjú ọ̀kan nínú ìwọ̀nyí, tàbí ẹ ṣe ìdánwò kékeré:",
      ig: "Abụ m AI Voter Desk, onye enyemaka n'efu maka ndị ntuli aka. A na m aza ajụjụ gbasara ntuli aka na Naịjirịa site n'Iwu Ntuli Aka 2026 na ntụziaka INEC, ma na-egosi gị okwu iwu ahụ kpọmkwem. Agaghị m agwa gị onye ị ga-atụ vootu, ọ bụrụ na iwu azaghị ihe, aga m agwa gị. Nwalee otu n'ime ndị a, ma ọ bụ mee obere ule:",
      ha: "Ni ne AI Voter Desk, mataimaki kyauta ga masu zaɓe. Ina amsa tambayoyi game da zaɓe a Najeriya daga Dokar Zaɓe ta 2026 da ka'idojin INEC, kuma ina nuna maka ainihin kalmomin doka. Ba zan gaya maka wanda za ka zaɓa ba, idan kuma doka ba ta amsa wani abu ba, zan faɗa maka. Gwada ɗaya daga cikin waɗannan, ko ka yi ɗan gwaji:"
    },
    chat_ack: {
      en: "Okay! 👍 What would you like to ask next?",
      pcm: "Oya! 👍 Wetin you wan ask next?",
      yo: "Ó dáa! 👍 Kí ni ẹ fẹ́ béèrè báyìí?",
      ig: "Ọ dị mma! 👍 Gịnị ka ị chọrọ ịjụ ọzọ?",
      ha: "To! 👍 Me kake so ka tambaya yanzu?"
    },
    chat_praise: {
      en: "Thank you! 😊 I'm glad it helped. Tell your friends and family they can ask me too. It's free.",
      pcm: "Thank you o! 😊 I happy say e help. Tell your friends and family make dem ask me too. E free.",
      yo: "Ẹ ṣé o! 😊 Inú mi dùn pé ó ràn yín lọ́wọ́. Ẹ sọ fún àwọn ọ̀rẹ́ àti ẹbí yín pé àwọn náà lè béèrè lọ́wọ́ mi. Ọ̀fẹ́ ni.",
      ig: "Daalụ! 😊 Obi dị m ụtọ na ọ nyere aka. Gwa ndị enyi na ezinụlọ gị na ha nwekwara ike ịjụ m. Ọ bụ n'efu.",
      ha: "Na gode! 😊 Na ji daɗi da ya taimaka. Ka gaya wa abokai da iyalanka su ma su tambaye ni. Kyauta ne."
    },
    chat_frustrated: {
      en: "Sorry about that. 🙏 I only answer from the Electoral Act and INEC's guidelines, so I sometimes miss a question asked in a new way. Try naming the topic, like \"PVC\", \"polling unit\" or \"vote buying\". If an answer looks wrong, tap ⚑ Flag for review and a person will check it.",
      pcm: "Sorry o. 🙏 Na only Electoral Act and INEC guidelines I dey take answer, so sometimes I no dey catch question wey dem ask another way. Try mention di topic, like \"PVC\", \"polling unit\" or \"vote buying\". If answer no correct, press ⚑ Flag for review make person check am.",
      yo: "Ẹ má bínú. 🙏 Láti inú Òfin Ìdìbò àti ìlànà INEC nìkan ni mo ti ń dáhùn, nítorí náà mo lè má yé ìbéèrè tí wọ́n béèrè ní ọ̀nà tuntun. Ẹ gbìyànjú láti dárúkọ àkòrí náà, bíi \"PVC\", \"polling unit\" tàbí \"rírà ìbò\". Tí ìdáhùn kan kò bá tọ̀nà, ẹ tẹ ⚑ kí ènìyàn lè ṣàyẹ̀wò rẹ̀.",
      ig: "Ndo. 🙏 Ọ bụ naanị site n'Iwu Ntuli Aka na ntụziaka INEC ka m na-aza, ya mere mgbe ụfọdụ aghọtaghị m ajụjụ a jụrụ n'ụzọ ọhụrụ. Nwalee ịkpọ isiokwu ahụ aha, dịka \"PVC\", \"polling unit\" ma ọ bụ \"ịzụ vootu\". Ọ bụrụ na azịza adịghị mma, pịa ⚑ ka mmadụ lelee ya.",
      ha: "Yi haƙuri. 🙏 Daga Dokar Zaɓe da ka'idojin INEC kawai nake amsawa, don haka wani lokaci ba na gane tambayar da aka yi ta sabuwar hanya. Gwada ambaton batun, kamar \"PVC\", \"polling unit\" ko \"sayen ƙuri'a\". Idan amsa ba daidai ba ce, danna ⚑ don mutum ya duba ta."
    },
    chat_funFact: {
      en: "Here's one you might not know 💡",
      pcm: "See one tin wey you fit no know 💡",
      yo: "Ẹ wo nǹkan kan tí ẹ lè má mọ̀ 💡",
      ig: "Lee otu ihe ị nwere ike ọ gaghị ama 💡",
      ha: "Ga wani abu da watakila ba ka sani ba 💡"
    },
    chat_quiz: {
      en: "Let's play! 🎯 Five quick questions about voting. Think of your answer, then tap \"Show answer\".",
      pcm: "Oya make we play! 🎯 Five quick questions about voting. Think your answer, then press \"Show answer\".",
      yo: "Ẹ jẹ́ ká ṣeré! 🎯 Ìbéèrè kíákíá márùn-ún (5) nípa ìdìbò. Ẹ ronú ìdáhùn yín, lẹ́yìn náà ẹ tẹ \"Fi ìdáhùn hàn\".",
      ig: "Ka anyị gwuo egwu! 🎯 Ajụjụ ise (5) dị mkpirikpi gbasara ntuli aka. Chee azịza gị, wee pịa \"Gosi azịza\".",
      ha: "Mu yi wasa! 🎯 Tambayoyi biyar (5) masu sauri game da zaɓe. Ka yi tunanin amsarka, sannan ka danna \"Nuna amsa\"."
    }
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = AIVD_RULES;
}
