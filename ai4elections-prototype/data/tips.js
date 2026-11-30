/*
 * Voter tips: short, plain-language voter education shown beside the answers.
 *
 * Every tip restates ONE provision of the Electoral Act 2026 or INEC's Regulations and
 * Guidelines 2026 and lists it in `sources` (provision / guidance ids). Tips add no rule,
 * date or figure that the source does not state. The one tip without a source (`general`)
 * gives media-literacy advice only and is labelled "general tip, not a legal rule".
 *
 * English is the source text. Pidgin, Yorùbá, Igbo and Hausa are drafts until a native
 * speaker signs them off (review workbooks → scripts/import_reviews.py).
 *
 * `ask`: the question AI Voter Desk answers when a voter taps "Ask about this"
 * (tests/test_tips.js checks that each one is answered from the tip's own sources).
 */
var AIVD_TIPS = {
  labels: {
    tipsTitle: { en: 'Voter tips', pcm: 'Voter tips', yo: 'Ìmọ̀ràn fún olùdìbò', ig: 'Ndụmọdụ maka ndị ntuli aka', ha: 'Shawarwari ga masu zaɓe' },
    tipsIntro: {
      en: 'Short facts from the Electoral Act and INEC’s rules. Tap one to ask about it.',
      pcm: 'Short facts from Electoral Act and INEC rules. Press one make you ask about am.',
      yo: 'Àwọn òkodoro kúkúrú láti inú Òfin Ìdìbò àti ìlànà INEC. Tẹ ọ̀kan láti béèrè nípa rẹ̀.',
      ig: 'Eziokwu dị mkpirikpi sitere n’Iwu Ntuli Aka na iwu INEC. Pịa otu iji jụọ maka ya.',
      ha: 'Gajerun bayanai daga Dokar Zaɓe da ka’idojin INEC. Taɓa ɗaya don yin tambaya akai.'
    },
    tipNow: { en: 'For your question', pcm: 'For your question', yo: 'Fún ìbéèrè rẹ', ig: 'Maka ajụjụ gị', ha: 'Don tambayarka' },
    tipAsk: { en: 'Ask about this', pcm: 'Ask about am', yo: 'Béèrè nípa èyí', ig: 'Jụọ maka nke a', ha: 'Yi tambaya akan wannan' },
    tipGeneral: {
      en: 'General tip, not a legal rule', pcm: 'General advice, no be law', yo: 'Ìmọ̀ràn gbogbogbò, kì í ṣe òfin',
      ig: 'Ndụmọdụ izugbe, ọ bụghị iwu', ha: 'Shawara ta gaba ɗaya, ba doka ba'
    },
    tipCats: { en: 'Tip topics', pcm: 'Tip topics', yo: 'Àwọn àkòrí ìmọ̀ràn', ig: 'Isiokwu ndụmọdụ', ha: 'Batutuwan shawarwari' }
  },

  categories: [
    { id: 'before', title: { en: 'Before election day', pcm: 'Before election day', yo: 'Ṣáájú ọjọ́ ìdìbò', ig: 'Tupu ụbọchị ntuli aka', ha: 'Kafin ranar zaɓe' } },
    { id: 'day', title: { en: 'On election day', pcm: 'For election day', yo: 'Ní ọjọ́ ìdìbò', ig: 'N’ụbọchị ntuli aka', ha: 'A ranar zaɓe' } },
    { id: 'rights', title: { en: 'Your rights', pcm: 'Your rights', yo: 'Ẹ̀tọ́ rẹ', ig: 'Ikike gị', ha: 'Haƙƙoƙinka' } },
    { id: 'law', title: { en: 'Stay within the law', pcm: 'No break di law', yo: 'Má ṣe rú òfin', ig: 'Edebe iwu', ha: 'Kada ka karya doka' } },
    { id: 'fake', title: { en: 'Spot fake news', pcm: 'Know fake news', yo: 'Dá ìròyìn èké mọ̀', ig: 'Mata akụkọ ụgha', ha: 'Gane labaran ƙarya' } }
  ],

  tips: [
    {
      id: 'register-who', cat: 'before', sources: ['s12-1'], ask: 'Who is qualified to register as a voter?',
      title: { en: 'Who can register', pcm: 'Who fit register', yo: 'Ta ló lè forúkọsílẹ̀', ig: 'Onye nwere ike ịdebanye aha', ha: 'Wa zai iya yin rajista' },
      body: {
        en: 'You can register if you are a Nigerian citizen aged 18 or older and you live, work in or come from the area the registration centre covers.',
        pcm: 'You fit register if you be Nigerian wey don reach 18 years, and you dey live, work or come from di area wey di registration centre cover.',
        yo: 'O lè forúkọsílẹ̀ tí o bá jẹ́ ọmọ Nàìjíríà tí ó ti pé ọmọ ọdún méjìdínlógún (18), tí o sì ń gbé, ń ṣiṣẹ́ tàbí wá láti agbègbè tí ibùdó ìforúkọsílẹ̀ náà bò.',
        ig: 'Ị nwere ike ịdebanye aha ma ọ bụrụ na ị bụ onye Naịjirịa gbara afọ iri na asatọ (18) ma ọ bụ karịa, ma bi, rụọ ọrụ ma ọ bụ si n’ógbè ebe ndebanye aha ahụ kpuchiri.',
        ha: 'Za ka iya yin rajista idan kai ɗan Najeriya ne mai shekaru 18 ko fiye, kuma kana zaune, aiki ko ka fito daga yankin da cibiyar rajistar take kula da shi.'
      }
    },
    {
      id: 'register-once', cat: 'before', sources: ['s12-2'], ask: 'Can I register more than once?',
      title: { en: 'Register only once', pcm: 'Register only one time', yo: 'Forúkọsílẹ̀ lẹ́ẹ̀kan ṣoṣo', ig: 'Debanye aha naanị otu ugboro', ha: 'Yi rajista sau ɗaya kawai' },
      body: {
        en: 'Don’t register at more than one centre, or twice at the same centre. The Act forbids it.',
        pcm: 'No register for more than one centre, or two times for di same centre. Di Act no allow am.',
        yo: 'Má ṣe forúkọsílẹ̀ ní ibùdó ju ẹyọ kan lọ, tàbí lẹ́ẹ̀mejì ní ibùdó kan náà. Òfin kò fàyè gbà á.',
        ig: 'Edebanyela aha n’ebe karịrị otu, ma ọ bụ ugboro abụọ n’otu ebe. Iwu machibidoro ya.',
        ha: 'Kada ka yi rajista a cibiya fiye da ɗaya, ko sau biyu a cibiya ɗaya. Doka ta hana hakan.'
      }
    },
    {
      id: 'check-register', cat: 'before', sources: ['s19-1'], ask: 'When is the voters register displayed for checking?',
      title: { en: 'Check your name on the register', pcm: 'Check your name for di register', yo: 'Ṣàyẹ̀wò orúkọ rẹ nínú ìwé àkọsílẹ̀', ig: 'Lelee aha gị n’akwụkwọ ndebanye aha', ha: 'Duba sunanka a rajista' },
      body: {
        en: 'At least 90 days before a general election, INEC displays the voters’ register for 7 days at registration areas and on its website. Check your name then.',
        pcm: 'At least 90 days before general election, INEC go display di voters register for 7 days for registration areas and for im website. Check your name dat time.',
        yo: 'Ó kéré tán ọjọ́ 90 ṣáájú ìdìbò gbogbogbò, INEC máa ń ṣàfihàn ìwé àkọsílẹ̀ olùdìbò fún ọjọ́ méje (7) ní àwọn agbègbè ìforúkọsílẹ̀ àti lórí ojú òpó wẹ́ẹ̀bù rẹ̀. Ṣàyẹ̀wò orúkọ rẹ nígbà náà.',
        ig: 'Opekata mpe ụbọchị 90 tupu ntuli aka izugbe, INEC na-egosipụta akwụkwọ ndebanye aha ndị ntuli aka ruo ụbọchị asaa (7) n’ebe ndebanye aha na na webụsaịtị ya. Lelee aha gị mgbe ahụ.',
        ha: 'Aƙalla kwanaki 90 kafin babban zaɓe, INEC tana nuna rajistar masu zaɓe na kwanaki 7 a yankunan rajista da kuma a shafin intanet ɗinta. Duba sunanka a lokacin.'
      }
    },
    {
      id: 'lost-pvc', cat: 'before', sources: ['s18-1', 's18-2', 's18-3'], ask: 'I lost my PVC, what should I do?',
      title: { en: 'Lost or damaged PVC', pcm: 'PVC loss or spoil', yo: 'PVC tó sọnù tàbí tó bàjẹ́', ig: 'PVC furu efu ma ọ bụ mebiri', ha: 'PVC ta ɓace ko ta lalace' },
      body: {
        en: 'Apply in person to INEC for a replacement at least 90 days before polling day. You may also print a downloadable copy.',
        pcm: 'Go INEC by yourself apply for replacement at least 90 days before election day. You fit also print downloadable copy.',
        yo: 'Lọ fúnra rẹ sí INEC láti béèrè fún òmíràn, ó kéré tán ọjọ́ 90 ṣáájú ọjọ́ ìdìbò. O tún lè tẹ ẹ̀dà tí a lè gbà sílẹ̀ jáde.',
        ig: 'Gaa n’onwe gị na INEC rịọ maka nnọchi opekata mpe ụbọchị 90 tupu ụbọchị ntuli aka. Ị nwekwara ike ibipụta nke enwere ike ibudata.',
        ha: 'Je da kanka zuwa INEC ka nemi sabuwa aƙalla kwanaki 90 kafin ranar zaɓe. Kana kuma iya buga kwafin da ake saukewa.'
      }
    },
    {
      id: 'moved', cat: 'before', sources: ['s13-1'], ask: 'I moved to another state. How do I transfer my registration?',
      title: { en: 'Moved to a new area?', pcm: 'You don move go another place?', yo: 'Ṣé o ti kó lọ sí ibòmíràn?', ig: 'Ị kwagara ebe ọzọ?', ha: 'Ka koma wani wuri?' },
      body: {
        en: 'Before the election, apply to the Resident Electoral Commissioner of the state where you now live to transfer your registration.',
        pcm: 'Before election, apply to di Resident Electoral Commissioner for di state wey you dey live now make dem transfer your registration.',
        yo: 'Ṣáájú ìdìbò, kọ̀wé sí Kọmíṣọ́nnà Ìdìbò Olùgbé ti ìpínlẹ̀ tí o ń gbé báyìí láti gbé ìforúkọsílẹ̀ rẹ lọ.',
        ig: 'Tupu ntuli aka, rịọ Kọmishọna Ntuli Aka nke steeti ebe ị bi ugbu a ka ọ bufee ndebanye aha gị.',
        ha: 'Kafin zaɓe, ka nemi Kwamishinan Zaɓe Mazaunin jihar da kake zaune yanzu ya canza maka rajista.'
      }
    },
    {
      id: 'campaign-ends', cat: 'before', sources: ['s98-1'], ask: 'When does campaigning end before the election?',
      title: { en: 'Campaigns stop the day before', pcm: 'Campaign go stop one day before', yo: 'Ìpolongo dúró ní ọjọ́ kan ṣáájú', ig: 'Mkpọsa na-akwụsị otu ụbọchị tupu', ha: 'Kamfen yana tsayawa kwana ɗaya kafin' },
      body: {
        en: 'Public campaigning starts 150 days before polling day and must end 24 hours before it.',
        pcm: 'Public campaign dey start 150 days before election day and e must end 24 hours before.',
        yo: 'Ìpolongo ní gbangba bẹ̀rẹ̀ ní ọjọ́ 150 ṣáájú ọjọ́ ìdìbò, ó sì gbọ́dọ̀ parí wákàtí 24 ṣáájú rẹ̀.',
        ig: 'Mkpọsa n’ihu ọha na-amalite ụbọchị 150 tupu ụbọchị ntuli aka ma ga-akwụsị awa 24 tupu ya.',
        ha: 'Kamfen a bainar jama’a yana farawa kwanaki 150 kafin ranar zaɓe kuma dole ya ƙare awa 24 kafin ranar.'
      }
    },
    {
      id: 'bring-pvc', cat: 'day', sources: ['s47-1', 'reg2026-21-c', 'reg2026-5'], ask: 'Do I need my PVC to vote?',
      title: { en: 'Bring your PVC', pcm: 'Carry your PVC', yo: 'Mú PVC rẹ dání', ig: 'Bute PVC gị', ha: 'Ɗauki PVC ɗinka' },
      body: {
        en: 'Go to the polling unit where you registered with your PVC or its downloadable copy. The BVAS checks your fingerprint or face.',
        pcm: 'Go di polling unit wey you register with your PVC or di downloadable copy. BVAS go check your finger or face.',
        yo: 'Lọ sí ibùdó ìdìbò tí o ti forúkọsílẹ̀ pẹ̀lú PVC rẹ tàbí ẹ̀dà rẹ̀ tí a lè gbà sílẹ̀. BVAS yóò ṣàyẹ̀wò ìka tàbí ojú rẹ.',
        ig: 'Gaa n’ebe ntuli aka ebe ị debanyere aha gị jiri PVC gị ma ọ bụ nke enwere ike ibudata. BVAS ga-enyocha mkpịsị aka ma ọ bụ ihu gị.',
        ha: 'Je rumfar zaɓen da ka yi rajista da PVC ɗinka ko kwafinta da ake saukewa. BVAS za ta duba zanen yatsanka ko fuskarka.'
      }
    },
    {
      id: 'poll-time', cat: 'day', sources: ['s45', 'reg2026-19'], ask: 'What time does voting start?',
      title: { en: 'When polls open', pcm: 'When voting go start', yo: 'Ìgbà tí ìdìbò bẹ̀rẹ̀', ig: 'Oge ntuli aka na-amalite', ha: 'Lokacin buɗe rumfuna' },
      body: {
        en: 'INEC sets the election date and time. Its Regulations say the poll starts at 8:00am or at a time INEC prescribes, so check INEC’s notice.',
        pcm: 'Na INEC dey fix election date and time. Dem Regulations talk say voting go start 8:00am or di time wey INEC talk, so check INEC notice.',
        yo: 'INEC ló ń yan ọjọ́ àti àkókò ìdìbò. Ìlànà rẹ̀ sọ pé ìdìbò máa bẹ̀rẹ̀ ní agogo mẹ́jọ àárọ̀ (8:00am) tàbí ní àkókò tí INEC bá là sílẹ̀, nítorí náà ṣàyẹ̀wò ìkéde INEC.',
        ig: 'INEC na-ahọpụta ụbọchị na oge ntuli aka. Usoro ya kwuru na ntuli aka na-amalite elekere asatọ nke ụtụtụ (8:00am) ma ọ bụ oge INEC kpebiri, ya mere lelee ọkwa INEC.',
        ha: 'INEC ce ke sanya ranar da lokacin zaɓe. Ka’idojinta sun ce zaɓe yana farawa da ƙarfe 8:00 na safe ko a lokacin da INEC ta tsara, don haka duba sanarwar INEC.'
      }
    },
    {
      id: 'bvas-fails', cat: 'day', sources: ['s47-3', 'reg2026-26', 'reg2026-65', 'reg2026-66'], ask: 'What happens if the BVAS fails at my polling unit and is not replaced?',
      title: { en: 'If the BVAS fails', pcm: 'If BVAS spoil', yo: 'Tí BVAS bá dà', ig: 'Ọ bụrụ na BVAS emebie', ha: 'Idan BVAS ta lalace' },
      body: {
        en: 'If it fails and is not replaced, the Act says the election in that unit is cancelled and rerun within 24 hours, if it could affect the overall result.',
        pcm: 'If e spoil and dem no replace am, di Act talk say dem go cancel di election for dat unit and do am again within 24 hours, if e fit affect di final result.',
        yo: 'Tí ó bá dà tí wọn kò sì fi òmíràn rọ́pò rẹ̀, Òfin sọ pé a ó fagi lé ìdìbò ní ibùdó náà, a ó sì tún un ṣe láàárín wákàtí 24, tí ó bá lè nípa lórí èsì àpapọ̀.',
        ig: 'Ọ bụrụ na ọ mebiri ma ọ dịghị nke e ji dochie ya, Iwu kwuru na a ga-akagbu ntuli aka n’ebe ahụ ma mee ya ọzọ n’ime awa 24, ọ bụrụ na ọ nwere ike imetụta nsonaazụ zuru oke.',
        ha: 'Idan ta lalace ba a kawo wata ba, Doka ta ce za a soke zaɓen rumfar a sake shi cikin awa 24, idan zai iya shafar sakamakon gaba ɗaya.'
      }
    },
    {
      id: 'phones', cat: 'day', sources: ['reg2026-33', 'reg2026-21-f'], ask: 'Can I take my phone into the polling unit?',
      title: { en: 'Phones stay out of the cubicle', pcm: 'No carry phone enter cubicle', yo: 'Fóònù kò gbọdọ̀ wọ àgọ́ ìdìbò', ig: 'Ekwentị anaghị abanye n’ime ụlọ ntuli aka', ha: 'Kada waya ta shiga ɗakin zaɓe' },
      body: {
        en: 'You may bring a phone to the polling unit, but not into the voting cubicle, and don’t take pictures of other voters.',
        pcm: 'You fit carry phone come polling unit, but no carry am enter voting cubicle, and no snap other voters.',
        yo: 'O lè mú fóònù wá sí ibùdó ìdìbò, ṣùgbọ́n má ṣe mú un wọ inú àgọ́ ìdìbò, má sì ya fọ́tò àwọn olùdìbò mìíràn.',
        ig: 'Ị nwere ike ibute ekwentị n’ebe ntuli aka, mana ebubakwala ya n’ime ụlọ ntuli aka, esekwala foto ndị ọzọ na-atụ vootu.',
        ha: 'Za ka iya zuwa rumfar zaɓe da waya, amma kada ka shiga ɗakin kaɗa ƙuri’a da ita, kuma kada ka ɗauki hoton sauran masu zaɓe.'
      }
    },
    {
      id: 'secret', cat: 'day', sources: ['s50-1'], ask: 'Is my vote secret?',
      title: { en: 'Your vote is secret', pcm: 'Your vote na secret', yo: 'Ìbò rẹ jẹ́ àṣírí', ig: 'Vootu gị bụ nzuzo', ha: 'Ƙuri’arka sirri ce' },
      body: {
        en: 'Voting is by open secret ballot. Mark your ballot privately in the voting cubicle.',
        pcm: 'Voting na by open secret ballot. Mark your ballot by yourself inside voting cubicle.',
        yo: 'Ìdìbò jẹ́ nípa ìbò àṣírí ní gbangba. Sàmì sí ìwé ìdìbò rẹ ní ìkọ̀kọ̀ nínú àgọ́ ìdìbò.',
        ig: 'A na-atụ vootu na nzuzo n’ihu ọha. Kaa akara n’akwụkwọ vootu gị na nzuzo n’ime ụlọ ntuli aka.',
        ha: 'Ana kaɗa ƙuri’a a asirce a bayyane. Yi alama a takardar zaɓenka a ɓoye a cikin ɗakin zaɓe.'
      }
    },
    {
      id: 'results', cat: 'day', sources: ['s60-4', 's60-3', 's60-1'], ask: 'What happens to the results after counting at the polling unit?',
      title: { en: 'Results at your polling unit', pcm: 'Result for your polling unit', yo: 'Èsì ní ibùdó ìdìbò rẹ', ig: 'Nsonaazụ n’ebe ntuli aka gị', ha: 'Sakamako a rumfar zaɓenka' },
      body: {
        en: 'After counting, the Presiding Officer announces the result at the polling unit and sends it to INEC’s IReV portal.',
        pcm: 'After dem count, di Presiding Officer go announce di result for di polling unit and send am go INEC IReV portal.',
        yo: 'Lẹ́yìn kíkà ìbò, Olórí Ibùdó Ìdìbò yóò kéde èsì ní ibùdó náà, yóò sì fi ránṣẹ́ sí ojú òpó IReV ti INEC.',
        ig: 'Mgbe a gụchara vootu, Onye isi ebe ntuli aka ga-ekwupụta nsonaazụ n’ebe ahụ ma ziga ya na IReV portal nke INEC.',
        ha: 'Bayan ƙirga ƙuri’u, Jami’in Rumfa zai sanar da sakamako a rumfar kuma ya tura shi zuwa shafin IReV na INEC.'
      }
    },
    {
      id: 'assisted', cat: 'rights', sources: ['s54-1'], ask: 'Can someone help a blind person to vote?',
      title: { en: 'Help for blind and disabled voters', pcm: 'Help for blind and disabled voters', yo: 'Ìrànlọ́wọ́ fún afọ́jú àti abirùn', ig: 'Enyemaka maka ndị kpuru ìsì na ndị nwere nkwarụ', ha: 'Taimako ga makafi da masu nakasa' },
      body: {
        en: 'You may bring a person you choose into the voting compartment to help you, but not a party agent, candidate or party official.',
        pcm: 'You fit bring person wey you choose enter voting compartment make e help you, but no be party agent, candidate or party official.',
        yo: 'O lè mú ẹni tí o yàn wá sínú ibi ìdìbò láti ràn ọ́ lọ́wọ́, ṣùgbọ́n kì í ṣe aṣojú ẹgbẹ́, olùdíje tàbí òṣìṣẹ́ ẹgbẹ́ olóṣèlú.',
        ig: 'Ị nwere ike ịkpọta onye ị họọrọ n’ime ebe ntuli aka ka o nyere gị aka, mana ọ bụghị onye nnọchite anya otu, onye na-azọ ọkwa ma ọ bụ onye ọrụ otu.',
        ha: 'Za ka iya shigar da wanda ka zaɓa cikin ɗakin zaɓe ya taimaka maka, amma ba wakilin jam’iyya, ɗan takara ko jami’in jam’iyya ba.'
      }
    },
    {
      id: 'support', cat: 'rights', sources: ['s54-2'], ask: 'What help must INEC give voters with disabilities?',
      title: { en: 'Support INEC must offer', pcm: 'Help wey INEC must give', yo: 'Ìrànlọ́wọ́ tí INEC gbọdọ̀ ṣe', ig: 'Enyemaka INEC ga-enye', ha: 'Taimakon da INEC za ta bayar' },
      body: {
        en: 'INEC must take reasonable steps to help voters with disabilities, such as Braille, large print, sign language or, where appropriate, offsite voting.',
        pcm: 'INEC must try well-well help voters wey get disability, like Braille, big print, sign language or, where e make sense, offsite voting.',
        yo: 'INEC gbọdọ̀ gbé ìgbésẹ̀ tó yẹ láti ran àwọn abirùn lọ́wọ́, bíi Braille, ìtẹ̀wé ńlá, èdè àwọn adití, tàbí ìdìbò láti ibòmíràn níbi tó bá yẹ.',
        ig: 'INEC ga-eme ihe kwesịrị ekwesị iji nyere ndị nwere nkwarụ aka, dịka Braille, mkpụrụ akwụkwọ buru ibu, asụsụ ogbi ma ọ bụ, ebe ọ dabara, ịtụ vootu n’ebe ọzọ.',
        ha: 'Dole INEC ta ɗauki matakan da suka dace don taimaka wa masu nakasa, kamar Braille, babban rubutu, yaren kurame ko, inda ya dace, zaɓe daga wani wuri.'
      }
    },
    {
      id: 'priority', cat: 'rights', sources: ['reg2026-28'], ask: 'Do pregnant women and the elderly vote first?',
      title: { en: 'Who votes first', pcm: 'Who go vote first', yo: 'Ta ló máa kọ́kọ́ dìbò', ig: 'Ndị na-ebu ụzọ atụ vootu', ha: 'Waɗanda ke fara zaɓe' },
      body: {
        en: 'Persons with disabilities, visibly pregnant women, nursing mothers and the elderly get priority to vote at the polling unit.',
        pcm: 'People wey get disability, women wey get belle wey dey show, nursing mothers and old people go get priority to vote for polling unit.',
        yo: 'Àwọn abirùn, àwọn aboyún tí oyún wọn hàn, àwọn ìyá tó ń fún ọmọ lọ́mú àti àwọn àgbàlagbà ni a ó kọ́kọ́ fún ní àǹfààní láti dìbò.',
        ig: 'Ndị nwere nkwarụ, ụmụ nwanyị dị ime pụtara ìhè, ndị nne na-enye ara na ndị agadi na-ebute ụzọ ịtụ vootu n’ebe ntuli aka.',
        ha: 'Masu nakasa, mata masu ciki da ake gani, mata masu shayarwa da tsofaffi ana ba su fifiko wajen zaɓe a rumfa.'
      }
    },
    {
      id: 'vote-selling', cat: 'law', sources: ['s22', 's125-2', 's125-4'], ask: 'Is it an offence to sell my vote?',
      title: { en: 'Buying or selling votes is a crime', pcm: 'To buy or sell vote na crime', yo: 'Ríra tàbí títa ìbò jẹ́ ẹ̀ṣẹ̀', ig: 'Ịzụ ma ọ bụ ire vootu bụ mpụ', ha: 'Saye ko sayar da ƙuri’a laifi ne' },
      body: {
        en: 'Buying or selling votes is an offence: a fine of at least ₦5,000,000 or at least 2 years in prison, or both, and a 10-year ban from standing for election.',
        pcm: 'To buy or sell vote na offence: fine of at least ₦5,000,000 or at least 2 years for prison, or both, and dem go ban you from contesting election for 10 years.',
        yo: 'Ríra tàbí títa ìbò jẹ́ ẹ̀ṣẹ̀: owó ìtanràn tó kéré tán ₦5,000,000 tàbí ẹ̀wọ̀n ọdún 2 ó kéré tán, tàbí méjèèjì, àti ìfòfinde ọdún 10 láti dije nínú ìdìbò.',
        ig: 'Ịzụ ma ọ bụ ire vootu bụ mpụ: ntaramahụhụ ego opekata mpe ₦5,000,000 ma ọ bụ opekata mpe afọ 2 n’ụlọ mkpọrọ, ma ọ bụ ha abụọ, na mmachibido afọ 10 ịzọ ọkwa ntuli aka.',
        ha: 'Saye ko sayar da ƙuri’a laifi ne: tara aƙalla ₦5,000,000 ko ɗaurin aƙalla shekara 2, ko duka biyun, da hana tsayawa takara na shekara 10.'
      }
    },
    {
      id: 'pvc-yours', cat: 'law', sources: ['s121'], ask: 'Can I give my voter’s card to someone else to use?',
      title: { en: 'Your PVC is yours alone', pcm: 'Your PVC na your own only', yo: 'PVC rẹ jẹ́ tìrẹ nìkan', ig: 'PVC gị bụ nke gị naanị', ha: 'PVC ɗinka naka ne kaɗai' },
      body: {
        en: 'Giving your voter’s card to someone else to use, or buying or selling voter’s cards, is an offence: up to ₦5,000,000, 12 months in prison, or both.',
        pcm: 'To give your voter card to another person make e use am, or to buy or sell voter card, na offence: up to ₦5,000,000, 12 months for prison, or both.',
        yo: 'Fífún ẹlòmíràn ní káàdì ìdìbò rẹ láti lò, tàbí ríra tàbí títa káàdì ìdìbò, jẹ́ ẹ̀ṣẹ̀: tó ₦5,000,000, oṣù 12 ní ẹ̀wọ̀n, tàbí méjèèjì.',
        ig: 'Inye onye ọzọ kaadị ntuli aka gị ka o jiri, ma ọ bụ ịzụ ma ọ bụ ire kaadị ntuli aka, bụ mpụ: ruo ₦5,000,000, ọnwa 12 n’ụlọ mkpọrọ, ma ọ bụ ha abụọ.',
        ha: 'Bai wa wani katin zaɓenka ya yi amfani da shi, ko saye ko sayar da katin zaɓe, laifi ne: har ₦5,000,000, watanni 12 a kurkuku, ko duka biyun.'
      }
    },
    {
      id: 'near-polling-unit', cat: 'law', sources: ['s130-1', 's130-2', 's130-3'], ask: 'What is not allowed within 300 metres of a polling unit on election day?',
      title: { en: 'Within 300 metres of the polling unit', pcm: 'Inside 300 metres of polling unit', yo: 'Láàárín mítà 300 sí ibùdó ìdìbò', ig: 'N’ime mita 300 nke ebe ntuli aka', ha: 'Cikin mita 300 na rumfar zaɓe' },
      body: {
        en: 'On election day: no campaigning, slogans, party symbols, weapons, or loitering after you vote. Penalty: ₦500,000 or 12 months in prison.',
        pcm: 'For election day: no campaign, no slogan, no party symbol, no weapon, and no loiter after you vote. Punishment: ₦500,000 or 12 months for prison.',
        yo: 'Ní ọjọ́ ìdìbò: kò sí ìpolongo, ọ̀rọ̀ ìpolongo, àmì ẹgbẹ́, ohun ìjà, tàbí rírìn kiri lẹ́yìn tí o bá ti dìbò. Ìjìyà: ₦500,000 tàbí oṣù 12 ní ẹ̀wọ̀n.',
        ig: 'N’ụbọchị ntuli aka: enweghị mkpọsa, okwu mkpọsa, akara otu, ngwa agha, ma ọ bụ ịnọ na-agagharị mgbe ị tụchara vootu. Ntaramahụhụ: ₦500,000 ma ọ bụ ọnwa 12 n’ụlọ mkpọrọ.',
        ha: 'A ranar zaɓe: babu kamfen, take, alamar jam’iyya, makami, ko yawo bayan ka zaɓa. Hukunci: ₦500,000 ko watanni 12 a kurkuku.'
      }
    },
    {
      id: 'snatching', cat: 'law', sources: ['s130-4'], ask: 'What is the punishment for snatching ballot boxes?',
      title: { en: 'Snatching election materials', pcm: 'To snatch election materials', yo: 'Jíjí ohun èlò ìdìbò gbé', ig: 'Ịpụnara ngwa ntuli aka', ha: 'Ƙwace kayan zaɓe' },
      body: {
        en: 'Anyone who snatches or destroys election materials or devices commits an offence: two years in prison.',
        pcm: 'Anybody wey snatch or destroy election materials or device don commit offence: two years for prison.',
        yo: 'Ẹnikẹ́ni tí ó bá já tàbí ba ohun èlò tàbí ẹ̀rọ ìdìbò jẹ́ ti dá ẹ̀ṣẹ̀: ẹ̀wọ̀n ọdún méjì.',
        ig: 'Onye ọ bụla pụnara ma ọ bụ mebie ngwa ma ọ bụ igwe ntuli aka emeela mpụ: mkpọrọ afọ abụọ.',
        ha: 'Duk wanda ya ƙwace ko ya lalata kayan zaɓe ko na’urar zaɓe ya aikata laifi: ɗaurin shekara biyu.'
      }
    },
    {
      id: 'false-claims', cat: 'fake', sources: ['s127'], ask: 'Is it an offence to publish a false statement that a candidate has withdrawn?',
      title: { en: 'False claims about candidates', pcm: 'Lie about candidates', yo: 'Irọ́ nípa àwọn olùdíje', ig: 'Okwu ụgha gbasara ndị na-azọ ọkwa', ha: 'Ƙarya game da ’yan takara' },
      body: {
        en: 'Publishing a false claim that a candidate has withdrawn, or false statements about a candidate’s character, is an offence: up to ₦200,000, six months, or both.',
        pcm: 'To publish lie say candidate don withdraw, or lie about candidate character, na offence: up to ₦200,000, six months, or both.',
        yo: 'Títẹ̀jáde irọ́ pé olùdíje kan ti fà sẹ́yìn, tàbí irọ́ nípa ìwà olùdíje, jẹ́ ẹ̀ṣẹ̀: tó ₦200,000, oṣù mẹ́fà, tàbí méjèèjì.',
        ig: 'Ibipụta okwu ụgha na onye na-azọ ọkwa adọpụla aka, ma ọ bụ okwu ụgha gbasara agwa ya, bụ mpụ: ruo ₦200,000, ọnwa isii, ma ọ bụ ha abụọ.',
        ha: 'Yaɗa ƙaryar cewa ɗan takara ya janye, ko ƙarya game da halayensa, laifi ne: har ₦200,000, watanni shida, ko duka biyun.'
      }
    },
    {
      id: 'check-results', cat: 'fake', sources: ['s60-3', 's60-4'], ask: 'Where are polling unit results announced and published?',
      title: { en: 'Check results at the source', pcm: 'Check result from di source', yo: 'Ṣàyẹ̀wò èsì láti orísun rẹ̀', ig: 'Lelee nsonaazụ site na isi iyi ya', ha: 'Duba sakamako daga tushensa' },
      body: {
        en: 'Official polling-unit results are announced at the polling unit and uploaded to INEC’s IReV portal. Check there before you believe or share results.',
        pcm: 'Official polling unit result na for di polling unit dem dey announce am, and dem dey upload am for INEC IReV portal. Check there before you believe or share result.',
        yo: 'Èsì ìdìbò ti ibùdó ni a ń kéde ní ibùdó ìdìbò, a sì ń gbé e sórí ojú òpó IReV ti INEC. Ṣàyẹ̀wò níbẹ̀ kí o tó gbàgbọ́ tàbí pín èsì kankan.',
        ig: 'A na-ekwupụta nsonaazụ ebe ntuli aka n’ebe ahụ ma bulite ya na IReV portal nke INEC. Lelee ebe ahụ tupu ịkwere ma ọ bụ ịkesa nsonaazụ ọ bụla.',
        ha: 'Ana sanar da sakamakon rumfa a rumfar zaɓe kuma ana ɗora shi a shafin IReV na INEC. Duba can kafin ka yarda ko ka yaɗa wani sakamako.'
      }
    },
    {
      id: 'before-forwarding', cat: 'fake', sources: [], general: true, ask: null,
      title: { en: 'Before you forward a message', pcm: 'Before you forward message', yo: 'Kí o tó fi ọ̀rọ̀ ránṣẹ́ síwájú', ig: 'Tupu ị zigaa ozi', ha: 'Kafin ka tura saƙo' },
      body: {
        en: 'Ask: who sent it first? Does it name an official source? Is it trying to make you angry or afraid? If unsure, check with AI Voter Desk or INEC’s official channels.',
        pcm: 'Ask yourself: who first send am? E mention official source? E dey try make you vex or fear? If you no sure, check am with AI Voter Desk or INEC official channels.',
        yo: 'Béèrè: ta ló kọ́kọ́ fi ránṣẹ́? Ṣé ó dárúkọ orísun ìjọba? Ṣé ó ń gbìyànjú láti mú ọ bínú tàbí bẹ̀rù? Tí o kò bá dá ọ lójú, ṣàyẹ̀wò pẹ̀lú AI Voter Desk tàbí àwọn ìkànnì INEC.',
        ig: 'Jụọ: onye buru ụzọ ziga ya? Ọ kpọtụrụ isi iyi gọọmentị? Ọ na-achọ ime ka iwe were gị ma ọ bụ ka ụjọ jide gị? Ọ bụrụ na o doghị gị anya, lelee ya na AI Voter Desk ma ọ bụ ọwa INEC.',
        ha: 'Tambayi: wa ya fara tura shi? Ya ambaci tushe na hukuma? Yana ƙoƙarin sa ka fushi ko tsoro? Idan ba ka da tabbas, duba da AI Voter Desk ko hanyoyin INEC na hukuma.'
      }
    }
  ]
};

if (typeof module !== 'undefined' && module.exports) module.exports = AIVD_TIPS;
