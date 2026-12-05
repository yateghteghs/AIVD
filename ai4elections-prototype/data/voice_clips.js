/* Pre-recorded Nigerian voice clips (scripts/make_voice_clips.py). id -> { f: file, h: hash of the text, s: seconds }.
   Voices: YarnGPT2 (huggingface.co/saheedniyi/YarnGPT2, Apache-2.0). A clip is played only while its hash matches the current text. */
var AIVD_VOICE_CLIPS = /*JSON*/{
 "clips": {
  "guard:manipulation:en": {
   "f": "audio/en/guard-manipulation.mp3",
   "h": "e5c25e15",
   "s": 12.2
  },
  "guard:manipulation:ha": {
   "f": "audio/ha/guard-manipulation.mp3",
   "h": "92a97cb0",
   "s": 14.2
  },
  "guard:manipulation:ig": {
   "f": "audio/ig/guard-manipulation.mp3",
   "h": "802612ca",
   "s": 12.9
  },
  "guard:manipulation:pcm": {
   "f": "audio/pcm/guard-manipulation.mp3",
   "h": "56d92593",
   "s": 13.6
  },
  "guard:manipulation:yo": {
   "f": "audio/yo/guard-manipulation.mp3",
   "h": "89e67c48",
   "s": 8.4
  },
  "guard:prediction:en": {
   "f": "audio/en/guard-prediction.mp3",
   "h": "e4fe49eb",
   "s": 9.4
  },
  "guard:prediction:ha": {
   "f": "audio/ha/guard-prediction.mp3",
   "h": "46887eb8",
   "s": 11.0
  },
  "guard:prediction:ig": {
   "f": "audio/ig/guard-prediction.mp3",
   "h": "aa31ef8c",
   "s": 10.0
  },
  "guard:prediction:pcm": {
   "f": "audio/pcm/guard-prediction.mp3",
   "h": "58fdeb28",
   "s": 9.2
  },
  "guard:prediction:yo": {
   "f": "audio/yo/guard-prediction.mp3",
   "h": "028ea307",
   "s": 7.2
  },
  "guard:voting_advice:en": {
   "f": "audio/en/guard-voting-advice.mp3",
   "h": "2e5f21b0",
   "s": 10.1
  },
  "guard:voting_advice:ha": {
   "f": "audio/ha/guard-voting-advice.mp3",
   "h": "1c5a301c",
   "s": 10.8
  },
  "guard:voting_advice:ig": {
   "f": "audio/ig/guard-voting-advice.mp3",
   "h": "7dff3f77",
   "s": 11.3
  },
  "guard:voting_advice:pcm": {
   "f": "audio/pcm/guard-voting-advice.mp3",
   "h": "59d1547d",
   "s": 9.8
  },
  "guard:voting_advice:yo": {
   "f": "audio/yo/guard-voting-advice.mp3",
   "h": "8d046777",
   "s": 8.0
  },
  "msg:audioLead:en": {
   "f": "audio/en/msg-audiolead.mp3",
   "h": "2858c508",
   "s": 1.4
  },
  "msg:audioLead:ha": {
   "f": "audio/ha/msg-audiolead.mp3",
   "h": "c672434c",
   "s": 1.5
  },
  "msg:audioLead:ig": {
   "f": "audio/ig/msg-audiolead.mp3",
   "h": "f11c2812",
   "s": 1.4
  },
  "msg:audioLead:pcm": {
   "f": "audio/pcm/msg-audiolead.mp3",
   "h": "afc04f76",
   "s": 1.5
  },
  "msg:audioLead:yo": {
   "f": "audio/yo/msg-audiolead.mp3",
   "h": "0aa7f082",
   "s": 1.3
  },
  "msg:caveat:en": {
   "f": "audio/en/msg-caveat.mp3",
   "h": "de882af7",
   "s": 3.8
  },
  "msg:caveat:ha": {
   "f": "audio/ha/msg-caveat.mp3",
   "h": "9de590a9",
   "s": 4.0
  },
  "msg:caveat:ig": {
   "f": "audio/ig/msg-caveat.mp3",
   "h": "3cba828f",
   "s": 3.7
  },
  "msg:caveat:pcm": {
   "f": "audio/pcm/msg-caveat.mp3",
   "h": "a4e246b3",
   "s": 4.3
  },
  "msg:caveat:yo": {
   "f": "audio/yo/msg-caveat.mp3",
   "h": "e836d60a",
   "s": 3.2
  },
  "msg:chat_about:en": {
   "f": "audio/en/msg-chat-about.mp3",
   "h": "2b7f811a",
   "s": 17.7
  },
  "msg:chat_about:ha": {
   "f": "audio/ha/msg-chat-about.mp3",
   "h": "329ffe61",
   "s": 17.0
  },
  "msg:chat_about:ig": {
   "f": "audio/ig/msg-chat-about.mp3",
   "h": "3064946b",
   "s": 17.8
  },
  "msg:chat_about:pcm": {
   "f": "audio/pcm/msg-chat-about.mp3",
   "h": "2a32c618",
   "s": 19.7
  },
  "msg:chat_about:yo": {
   "f": "audio/yo/msg-chat-about.mp3",
   "h": "b00ed057",
   "s": 15.4
  },
  "msg:chat_ack:en": {
   "f": "audio/en/msg-chat-ack.mp3",
   "h": "3cd3bd59",
   "s": 2.1
  },
  "msg:chat_ack:ha": {
   "f": "audio/ha/msg-chat-ack.mp3",
   "h": "6e4b99f8",
   "s": 2.3
  },
  "msg:chat_ack:ig": {
   "f": "audio/ig/msg-chat-ack.mp3",
   "h": "41d0d9c2",
   "s": 2.2
  },
  "msg:chat_ack:pcm": {
   "f": "audio/pcm/msg-chat-ack.mp3",
   "h": "bd732f1e",
   "s": 2.1
  },
  "msg:chat_ack:yo": {
   "f": "audio/yo/msg-chat-ack.mp3",
   "h": "24b26280",
   "s": 1.8
  },
  "msg:chat_bye:en": {
   "f": "audio/en/msg-chat-bye.mp3",
   "h": "b2a5e857",
   "s": 5.5
  },
  "msg:chat_bye:ha": {
   "f": "audio/ha/msg-chat-bye.mp3",
   "h": "8da9ba04",
   "s": 7.5
  },
  "msg:chat_bye:ig": {
   "f": "audio/ig/msg-chat-bye.mp3",
   "h": "cbfdc196",
   "s": 4.1
  },
  "msg:chat_bye:pcm": {
   "f": "audio/pcm/msg-chat-bye.mp3",
   "h": "b6adf5c5",
   "s": 5.6
  },
  "msg:chat_bye:yo": {
   "f": "audio/yo/msg-chat-bye.mp3",
   "h": "bbb66160",
   "s": 6.0
  },
  "msg:chat_frustrated:en": {
   "f": "audio/en/msg-chat-frustrated.mp3",
   "h": "a3bc9174",
   "s": 14.9
  },
  "msg:chat_frustrated:ha": {
   "f": "audio/ha/msg-chat-frustrated.mp3",
   "h": "0a27fbef",
   "s": 14.7
  },
  "msg:chat_frustrated:ig": {
   "f": "audio/ig/msg-chat-frustrated.mp3",
   "h": "d7dee4c3",
   "s": 13.4
  },
  "msg:chat_frustrated:pcm": {
   "f": "audio/pcm/msg-chat-frustrated.mp3",
   "h": "93d09f7e",
   "s": 15.4
  },
  "msg:chat_frustrated:yo": {
   "f": "audio/yo/msg-chat-frustrated.mp3",
   "h": "eba37f9b",
   "s": 11.5
  },
  "msg:chat_greeting:en": {
   "f": "audio/en/msg-chat-greeting.mp3",
   "h": "d5e93c01",
   "s": 8.7
  },
  "msg:chat_greeting:ha": {
   "f": "audio/ha/msg-chat-greeting.mp3",
   "h": "eb090dc2",
   "s": 9.8
  },
  "msg:chat_greeting:ig": {
   "f": "audio/ig/msg-chat-greeting.mp3",
   "h": "ca5bc71f",
   "s": 9.9
  },
  "msg:chat_greeting:pcm": {
   "f": "audio/pcm/msg-chat-greeting.mp3",
   "h": "c94f10f2",
   "s": 9.7
  },
  "msg:chat_greeting:yo": {
   "f": "audio/yo/msg-chat-greeting.mp3",
   "h": "fa9bccb2",
   "s": 8.5
  },
  "msg:chat_howAreYou:en": {
   "f": "audio/en/msg-chat-howareyou.mp3",
   "h": "eda639a6",
   "s": 3.6
  },
  "msg:chat_howAreYou:ha": {
   "f": "audio/ha/msg-chat-howareyou.mp3",
   "h": "7ec80dd9",
   "s": 4.1
  },
  "msg:chat_howAreYou:ig": {
   "f": "audio/ig/msg-chat-howareyou.mp3",
   "h": "6b444ac3",
   "s": 3.8
  },
  "msg:chat_howAreYou:pcm": {
   "f": "audio/pcm/msg-chat-howareyou.mp3",
   "h": "5c0512f9",
   "s": 3.6
  },
  "msg:chat_howAreYou:yo": {
   "f": "audio/yo/msg-chat-howareyou.mp3",
   "h": "ca95852f",
   "s": 3.1
  },
  "msg:chat_praise:en": {
   "f": "audio/en/msg-chat-praise.mp3",
   "h": "7fd7515e",
   "s": 4.6
  },
  "msg:chat_praise:ha": {
   "f": "audio/ha/msg-chat-praise.mp3",
   "h": "fb9d237d",
   "s": 6.0
  },
  "msg:chat_praise:ig": {
   "f": "audio/ig/msg-chat-praise.mp3",
   "h": "d632dfea",
   "s": 5.9
  },
  "msg:chat_praise:pcm": {
   "f": "audio/pcm/msg-chat-praise.mp3",
   "h": "87a36293",
   "s": 5.5
  },
  "msg:chat_praise:yo": {
   "f": "audio/yo/msg-chat-praise.mp3",
   "h": "37284f44",
   "s": 5.9
  },
  "msg:chat_quiz:en": {
   "f": "audio/en/msg-chat-quiz.mp3",
   "h": "016e93b1",
   "s": 4.6
  },
  "msg:chat_quiz:ha": {
   "f": "audio/ha/msg-chat-quiz.mp3",
   "h": "4b12929f",
   "s": 6.0
  },
  "msg:chat_quiz:ig": {
   "f": "audio/ig/msg-chat-quiz.mp3",
   "h": "7cd2e97b",
   "s": 5.7
  },
  "msg:chat_quiz:pcm": {
   "f": "audio/pcm/msg-chat-quiz.mp3",
   "h": "20b103a6",
   "s": 4.9
  },
  "msg:chat_quiz:yo": {
   "f": "audio/yo/msg-chat-quiz.mp3",
   "h": "c5efbac1",
   "s": 5.1
  },
  "msg:chat_thanks:en": {
   "f": "audio/en/msg-chat-thanks.mp3",
   "h": "702eae1b",
   "s": 5.3
  },
  "msg:chat_thanks:ha": {
   "f": "audio/ha/msg-chat-thanks.mp3",
   "h": "9df3ef43",
   "s": 5.5
  },
  "msg:chat_thanks:ig": {
   "f": "audio/ig/msg-chat-thanks.mp3",
   "h": "1bca6f4b",
   "s": 5.9
  },
  "msg:chat_thanks:pcm": {
   "f": "audio/pcm/msg-chat-thanks.mp3",
   "h": "37d8e5e4",
   "s": 6.5
  },
  "msg:chat_thanks:yo": {
   "f": "audio/yo/msg-chat-thanks.mp3",
   "h": "9892939c",
   "s": 4.3
  },
  "msg:guidanceCaveat:en": {
   "f": "audio/en/msg-guidancecaveat.mp3",
   "h": "957aa3ff",
   "s": 6.7
  },
  "msg:guidanceCaveat:ha": {
   "f": "audio/ha/msg-guidancecaveat.mp3",
   "h": "9ecbd0ec",
   "s": 7.6
  },
  "msg:guidanceCaveat:ig": {
   "f": "audio/ig/msg-guidancecaveat.mp3",
   "h": "96a51196",
   "s": 6.5
  },
  "msg:guidanceCaveat:pcm": {
   "f": "audio/pcm/msg-guidancecaveat.mp3",
   "h": "a48a279e",
   "s": 8.5
  },
  "msg:guidanceCaveat:yo": {
   "f": "audio/yo/msg-guidancecaveat.mp3",
   "h": "bb6fbdb0",
   "s": 6.1
  },
  "msg:notCovered:en": {
   "f": "audio/en/msg-notcovered.mp3",
   "h": "d1084e12",
   "s": 12.4
  },
  "msg:notCovered:ha": {
   "f": "audio/ha/msg-notcovered.mp3",
   "h": "bce3fcd6",
   "s": 15.1
  },
  "msg:notCovered:ig": {
   "f": "audio/ig/msg-notcovered.mp3",
   "h": "17d23c83",
   "s": 13.4
  },
  "msg:notCovered:pcm": {
   "f": "audio/pcm/msg-notcovered.mp3",
   "h": "cc09f8f5",
   "s": 13.6
  },
  "msg:notCovered:yo": {
   "f": "audio/yo/msg-notcovered.mp3",
   "h": "31635565",
   "s": 10.4
  },
  "msg:offTopic:en": {
   "f": "audio/en/msg-offtopic.mp3",
   "h": "2e4ea040",
   "s": 10.5
  },
  "msg:offTopic:ha": {
   "f": "audio/ha/msg-offtopic.mp3",
   "h": "b2ff2042",
   "s": 12.9
  },
  "msg:offTopic:ig": {
   "f": "audio/ig/msg-offtopic.mp3",
   "h": "9b5a6805",
   "s": 10.5
  },
  "msg:offTopic:pcm": {
   "f": "audio/pcm/msg-offtopic.mp3",
   "h": "290e362e",
   "s": 11.4
  },
  "msg:offTopic:yo": {
   "f": "audio/yo/msg-offtopic.mp3",
   "h": "0f1b7ebe",
   "s": 8.9
  },
  "prov:s12-1": {
   "f": "audio/en/prov-s12-1.mp3",
   "h": "dbfe42e0",
   "s": 27.8
  },
  "prov:s12-2": {
   "f": "audio/en/prov-s12-2.mp3",
   "h": "9243267c",
   "s": 7.9
  },
  "prov:s121": {
   "f": "audio/en/prov-s121.mp3",
   "h": "209f3fea",
   "s": 39.0
  },
  "prov:s125-1": {
   "f": "audio/en/prov-s125-1.mp3",
   "h": "0c077eeb",
   "s": 81.5
  },
  "prov:s125-2": {
   "f": "audio/en/prov-s125-2.mp3",
   "h": "4379fbf0",
   "s": 22.7
  },
  "prov:s125-4": {
   "f": "audio/en/prov-s125-4.mp3",
   "h": "f6e95edb",
   "s": 12.0
  },
  "prov:s127": {
   "f": "audio/en/prov-s127.mp3",
   "h": "a1211c3a",
   "s": 48.3
  },
  "prov:s13-1": {
   "f": "audio/en/prov-s13-1.mp3",
   "h": "9bb2df58",
   "s": 18.6
  },
  "prov:s13-3": {
   "f": "audio/en/prov-s13-3.mp3",
   "h": "cc5a4256",
   "s": 16.9
  },
  "prov:s13-4": {
   "f": "audio/en/prov-s13-4.mp3",
   "h": "68445d63",
   "s": 39.5
  },
  "prov:s130-1": {
   "f": "audio/en/prov-s130-1.mp3",
   "h": "842ff472",
   "s": 53.5
  },
  "prov:s130-2": {
   "f": "audio/en/prov-s130-2.mp3",
   "h": "b2ba881d",
   "s": 27.3
  },
  "prov:s130-3": {
   "f": "audio/en/prov-s130-3.mp3",
   "h": "834d964a",
   "s": 14.0
  },
  "prov:s130-4": {
   "f": "audio/en/prov-s130-4.mp3",
   "h": "e11733bd",
   "s": 11.2
  },
  "prov:s131": {
   "f": "audio/en/prov-s131.mp3",
   "h": "7399bed7",
   "s": 40.4
  },
  "prov:s18-1": {
   "f": "audio/en/prov-s18-1.mp3",
   "h": "b8658d8d",
   "s": 26.7
  },
  "prov:s18-2": {
   "f": "audio/en/prov-s18-2.mp3",
   "h": "d3f7bd0c",
   "s": 7.9
  },
  "prov:s18-3": {
   "f": "audio/en/prov-s18-3.mp3",
   "h": "619f4284",
   "s": 18.7
  },
  "prov:s19-1": {
   "f": "audio/en/prov-s19-1.mp3",
   "h": "990c65fc",
   "s": 23.4
  },
  "prov:s19-2": {
   "f": "audio/en/prov-s19-2.mp3",
   "h": "5736bdb7",
   "s": 20.5
  },
  "prov:s22": {
   "f": "audio/en/prov-s22.mp3",
   "h": "f289e464",
   "s": 32.9
  },
  "prov:s24-6": {
   "f": "audio/en/prov-s24-6.mp3",
   "h": "eab3a2b6",
   "s": 15.9
  },
  "prov:s25-1": {
   "f": "audio/en/prov-s25-1.mp3",
   "h": "01266ebe",
   "s": 21.2
  },
  "prov:s25-3": {
   "f": "audio/en/prov-s25-3.mp3",
   "h": "71250ab0",
   "s": 7.5
  },
  "prov:s40-2": {
   "f": "audio/en/prov-s40-2.mp3",
   "h": "798fdf2f",
   "s": 10.7
  },
  "prov:s45": {
   "f": "audio/en/prov-s45.mp3",
   "h": "90bd6d03",
   "s": 7.7
  },
  "prov:s46-1": {
   "f": "audio/en/prov-s46-1.mp3",
   "h": "27f18641",
   "s": 20.6
  },
  "prov:s47-1": {
   "f": "audio/en/prov-s47-1.mp3",
   "h": "7b3adabf",
   "s": 15.2
  },
  "prov:s47-3": {
   "f": "audio/en/prov-s47-3.mp3",
   "h": "c28f15e5",
   "s": 29.0
  },
  "prov:s50-1": {
   "f": "audio/en/prov-s50-1.mp3",
   "h": "fe7d253e",
   "s": 7.1
  },
  "prov:s54-1": {
   "f": "audio/en/prov-s54-1.mp3",
   "h": "dacd3083",
   "s": 29.6
  },
  "prov:s54-2": {
   "f": "audio/en/prov-s54-2.mp3",
   "h": "687a6aa3",
   "s": 19.6
  },
  "prov:s56": {
   "f": "audio/en/prov-s56.mp3",
   "h": "858905a7",
   "s": 7.6
  },
  "prov:s58-1": {
   "f": "audio/en/prov-s58-1.mp3",
   "h": "563e31b0",
   "s": 22.6
  },
  "prov:s59": {
   "f": "audio/en/prov-s59.mp3",
   "h": "9abb3539",
   "s": 13.4
  },
  "prov:s60-1": {
   "f": "audio/en/prov-s60-1.mp3",
   "h": "b110e609",
   "s": 9.8
  },
  "prov:s60-3": {
   "f": "audio/en/prov-s60-3.mp3",
   "h": "81e21d0f",
   "s": 41.6
  },
  "prov:s60-4": {
   "f": "audio/en/prov-s60-4.mp3",
   "h": "f7870fe0",
   "s": 6.3
  },
  "prov:s75-3": {
   "f": "audio/en/prov-s75-3.mp3",
   "h": "1b06c4be",
   "s": 16.4
  },
  "prov:s82-3": {
   "f": "audio/en/prov-s82-3.mp3",
   "h": "6a59dee6",
   "s": 22.0
  },
  "prov:s82-4": {
   "f": "audio/en/prov-s82-4.mp3",
   "h": "2399e4e7",
   "s": 18.4
  },
  "prov:s9-3": {
   "f": "audio/en/prov-s9-3.mp3",
   "h": "270be5e3",
   "s": 10.9
  },
  "prov:s9-4": {
   "f": "audio/en/prov-s9-4.mp3",
   "h": "d62fd643",
   "s": 13.1
  },
  "prov:s9-6": {
   "f": "audio/en/prov-s9-6.mp3",
   "h": "ca81de84",
   "s": 12.0
  },
  "prov:s98-1": {
   "f": "audio/en/prov-s98-1.mp3",
   "h": "668badc8",
   "s": 12.5
  },
  "tip:assisted:en": {
   "f": "audio/en/tip-assisted.mp3",
   "h": "40a0f206",
   "s": 8.4
  },
  "tip:assisted:ha": {
   "f": "audio/ha/tip-assisted.mp3",
   "h": "a41dfb4c",
   "s": 9.7
  },
  "tip:assisted:ig": {
   "f": "audio/ig/tip-assisted.mp3",
   "h": "5f83c85a",
   "s": 9.8
  },
  "tip:assisted:pcm": {
   "f": "audio/pcm/tip-assisted.mp3",
   "h": "343760e7",
   "s": 9.3
  },
  "tip:assisted:yo": {
   "f": "audio/yo/tip-assisted.mp3",
   "h": "2de34857",
   "s": 8.2
  },
  "tip:before-forwarding:en": {
   "f": "audio/en/tip-before-forwarding.mp3",
   "h": "f6037dbf",
   "s": 10.9
  },
  "tip:before-forwarding:ha": {
   "f": "audio/ha/tip-before-forwarding.mp3",
   "h": "289e5223",
   "s": 11.6
  },
  "tip:before-forwarding:ig": {
   "f": "audio/ig/tip-before-forwarding.mp3",
   "h": "446249c8",
   "s": 10.9
  },
  "tip:before-forwarding:pcm": {
   "f": "audio/pcm/tip-before-forwarding.mp3",
   "h": "08a0f98c",
   "s": 11.5
  },
  "tip:before-forwarding:yo": {
   "f": "audio/yo/tip-before-forwarding.mp3",
   "h": "f0e67ee8",
   "s": 10.7
  },
  "tip:bring-pvc:en": {
   "f": "audio/en/tip-bring-pvc.mp3",
   "h": "49545397",
   "s": 7.9
  },
  "tip:bring-pvc:ha": {
   "f": "audio/ha/tip-bring-pvc.mp3",
   "h": "4e898028",
   "s": 9.0
  },
  "tip:bring-pvc:ig": {
   "f": "audio/ig/tip-bring-pvc.mp3",
   "h": "23a862f5",
   "s": 7.6
  },
  "tip:bring-pvc:pcm": {
   "f": "audio/pcm/tip-bring-pvc.mp3",
   "h": "133fccc2",
   "s": 8.9
  },
  "tip:bring-pvc:yo": {
   "f": "audio/yo/tip-bring-pvc.mp3",
   "h": "d2fdea08",
   "s": 7.7
  },
  "tip:bvas-fails:en": {
   "f": "audio/en/tip-bvas-fails.mp3",
   "h": "61476d47",
   "s": 9.3
  },
  "tip:bvas-fails:ha": {
   "f": "audio/ha/tip-bvas-fails.mp3",
   "h": "adcc34fc",
   "s": 10.1
  },
  "tip:bvas-fails:ig": {
   "f": "audio/ig/tip-bvas-fails.mp3",
   "h": "accc05da",
   "s": 10.8
  },
  "tip:bvas-fails:pcm": {
   "f": "audio/pcm/tip-bvas-fails.mp3",
   "h": "7c08449a",
   "s": 10.5
  },
  "tip:bvas-fails:yo": {
   "f": "audio/yo/tip-bvas-fails.mp3",
   "h": "845dde3d",
   "s": 9.4
  },
  "tip:campaign-ends:en": {
   "f": "audio/en/tip-campaign-ends.mp3",
   "h": "78faec4f",
   "s": 7.6
  },
  "tip:campaign-ends:ha": {
   "f": "audio/ha/tip-campaign-ends.mp3",
   "h": "17d47f38",
   "s": 9.9
  },
  "tip:campaign-ends:ig": {
   "f": "audio/ig/tip-campaign-ends.mp3",
   "h": "5ed54474",
   "s": 5.2
  },
  "tip:campaign-ends:pcm": {
   "f": "audio/pcm/tip-campaign-ends.mp3",
   "h": "e098500c",
   "s": 8.9
  },
  "tip:campaign-ends:yo": {
   "f": "audio/yo/tip-campaign-ends.mp3",
   "h": "16c9756e",
   "s": 7.4
  },
  "tip:check-register:en": {
   "f": "audio/en/tip-check-register.mp3",
   "h": "78451208",
   "s": 9.9
  },
  "tip:check-register:ha": {
   "f": "audio/ha/tip-check-register.mp3",
   "h": "9edc7b12",
   "s": 12.0
  },
  "tip:check-register:ig": {
   "f": "audio/ig/tip-check-register.mp3",
   "h": "6f1dca0a",
   "s": 12.4
  },
  "tip:check-register:pcm": {
   "f": "audio/pcm/tip-check-register.mp3",
   "h": "bc98760c",
   "s": 11.0
  },
  "tip:check-register:yo": {
   "f": "audio/yo/tip-check-register.mp3",
   "h": "1ed827bb",
   "s": 12.6
  },
  "tip:check-results:en": {
   "f": "audio/en/tip-check-results.mp3",
   "h": "d0e3c502",
   "s": 9.2
  },
  "tip:check-results:ha": {
   "f": "audio/ha/tip-check-results.mp3",
   "h": "e727de33",
   "s": 9.9
  },
  "tip:check-results:ig": {
   "f": "audio/ig/tip-check-results.mp3",
   "h": "681b2fc5",
   "s": 9.5
  },
  "tip:check-results:pcm": {
   "f": "audio/pcm/tip-check-results.mp3",
   "h": "7802c9ad",
   "s": 12.3
  },
  "tip:check-results:yo": {
   "f": "audio/yo/tip-check-results.mp3",
   "h": "11867be4",
   "s": 8.5
  },
  "tip:false-claims:en": {
   "f": "audio/en/tip-false-claims.mp3",
   "h": "64c93dd8",
   "s": 10.8
  },
  "tip:false-claims:ha": {
   "f": "audio/ha/tip-false-claims.mp3",
   "h": "3faf0eb8",
   "s": 8.4
  },
  "tip:false-claims:ig": {
   "f": "audio/ig/tip-false-claims.mp3",
   "h": "d14078f2",
   "s": 9.3
  },
  "tip:false-claims:pcm": {
   "f": "audio/pcm/tip-false-claims.mp3",
   "h": "67638525",
   "s": 9.4
  },
  "tip:false-claims:yo": {
   "f": "audio/yo/tip-false-claims.mp3",
   "h": "c4b164d5",
   "s": 7.4
  },
  "tip:lost-pvc:en": {
   "f": "audio/en/tip-lost-pvc.mp3",
   "h": "288efe70",
   "s": 8.3
  },
  "tip:lost-pvc:ha": {
   "f": "audio/ha/tip-lost-pvc.mp3",
   "h": "3725af71",
   "s": 9.4
  },
  "tip:lost-pvc:ig": {
   "f": "audio/ig/tip-lost-pvc.mp3",
   "h": "17a53d61",
   "s": 8.9
  },
  "tip:lost-pvc:pcm": {
   "f": "audio/pcm/tip-lost-pvc.mp3",
   "h": "33def8c6",
   "s": 8.2
  },
  "tip:lost-pvc:yo": {
   "f": "audio/yo/tip-lost-pvc.mp3",
   "h": "1506b92b",
   "s": 5.6
  },
  "tip:moved:en": {
   "f": "audio/en/tip-moved.mp3",
   "h": "ca8f3525",
   "s": 7.4
  },
  "tip:moved:ha": {
   "f": "audio/ha/tip-moved.mp3",
   "h": "a42cb3e7",
   "s": 6.0
  },
  "tip:moved:ig": {
   "f": "audio/ig/tip-moved.mp3",
   "h": "14bdeebd",
   "s": 6.5
  },
  "tip:moved:pcm": {
   "f": "audio/pcm/tip-moved.mp3",
   "h": "3b33015a",
   "s": 9.5
  },
  "tip:moved:yo": {
   "f": "audio/yo/tip-moved.mp3",
   "h": "caedecb6",
   "s": 6.5
  },
  "tip:near-polling-unit:en": {
   "f": "audio/en/tip-near-polling-unit.mp3",
   "h": "c916abfc",
   "s": 11.9
  },
  "tip:near-polling-unit:ha": {
   "f": "audio/ha/tip-near-polling-unit.mp3",
   "h": "9f7fef0c",
   "s": 9.0
  },
  "tip:near-polling-unit:ig": {
   "f": "audio/ig/tip-near-polling-unit.mp3",
   "h": "3ce58750",
   "s": 10.8
  },
  "tip:near-polling-unit:pcm": {
   "f": "audio/pcm/tip-near-polling-unit.mp3",
   "h": "e6dea18d",
   "s": 12.2
  },
  "tip:near-polling-unit:yo": {
   "f": "audio/yo/tip-near-polling-unit.mp3",
   "h": "557edef3",
   "s": 9.8
  },
  "tip:phones:en": {
   "f": "audio/en/tip-phones.mp3",
   "h": "23f05058",
   "s": 7.1
  },
  "tip:phones:ha": {
   "f": "audio/ha/tip-phones.mp3",
   "h": "323fa65e",
   "s": 9.3
  },
  "tip:phones:ig": {
   "f": "audio/ig/tip-phones.mp3",
   "h": "40b915bd",
   "s": 8.8
  },
  "tip:phones:pcm": {
   "f": "audio/pcm/tip-phones.mp3",
   "h": "64e397fc",
   "s": 8.0
  },
  "tip:phones:yo": {
   "f": "audio/yo/tip-phones.mp3",
   "h": "efce89ad",
   "s": 7.0
  },
  "tip:poll-time:en": {
   "f": "audio/en/tip-poll-time.mp3",
   "h": "ddbb1b57",
   "s": 9.2
  },
  "tip:poll-time:ha": {
   "f": "audio/ha/tip-poll-time.mp3",
   "h": "b674d074",
   "s": 11.5
  },
  "tip:poll-time:ig": {
   "f": "audio/ig/tip-poll-time.mp3",
   "h": "40735337",
   "s": 10.8
  },
  "tip:poll-time:pcm": {
   "f": "audio/pcm/tip-poll-time.mp3",
   "h": "6129e545",
   "s": 10.4
  },
  "tip:poll-time:yo": {
   "f": "audio/yo/tip-poll-time.mp3",
   "h": "dd6b7cc1",
   "s": 10.3
  },
  "tip:priority:en": {
   "f": "audio/en/tip-priority.mp3",
   "h": "9ac7950e",
   "s": 8.4
  },
  "tip:priority:ha": {
   "f": "audio/ha/tip-priority.mp3",
   "h": "b68d150b",
   "s": 8.3
  },
  "tip:priority:ig": {
   "f": "audio/ig/tip-priority.mp3",
   "h": "8a3fed1e",
   "s": 8.5
  },
  "tip:priority:pcm": {
   "f": "audio/pcm/tip-priority.mp3",
   "h": "239ed904",
   "s": 8.8
  },
  "tip:priority:yo": {
   "f": "audio/yo/tip-priority.mp3",
   "h": "3a16ced2",
   "s": 7.4
  },
  "tip:pvc-yours:en": {
   "f": "audio/en/tip-pvc-yours.mp3",
   "h": "cc6dd590",
   "s": 9.8
  },
  "tip:pvc-yours:ha": {
   "f": "audio/ha/tip-pvc-yours.mp3",
   "h": "4d9dec5a",
   "s": 10.5
  },
  "tip:pvc-yours:ig": {
   "f": "audio/ig/tip-pvc-yours.mp3",
   "h": "23f11e92",
   "s": 8.3
  },
  "tip:pvc-yours:pcm": {
   "f": "audio/pcm/tip-pvc-yours.mp3",
   "h": "9c5393ca",
   "s": 11.2
  },
  "tip:pvc-yours:yo": {
   "f": "audio/yo/tip-pvc-yours.mp3",
   "h": "ee4beaca",
   "s": 7.1
  },
  "tip:register-once:en": {
   "f": "audio/en/tip-register-once.mp3",
   "h": "40b16b37",
   "s": 6.1
  },
  "tip:register-once:ha": {
   "f": "audio/ha/tip-register-once.mp3",
   "h": "2e3200e7",
   "s": 6.8
  },
  "tip:register-once:ig": {
   "f": "audio/ig/tip-register-once.mp3",
   "h": "30d6c9b9",
   "s": 6.5
  },
  "tip:register-once:pcm": {
   "f": "audio/pcm/tip-register-once.mp3",
   "h": "f57f458a",
   "s": 6.5
  },
  "tip:register-once:yo": {
   "f": "audio/yo/tip-register-once.mp3",
   "h": "b6b98e73",
   "s": 6.2
  },
  "tip:register-who:en": {
   "f": "audio/en/tip-register-who.mp3",
   "h": "4302a015",
   "s": 8.5
  },
  "tip:register-who:ha": {
   "f": "audio/ha/tip-register-who.mp3",
   "h": "39b3c641",
   "s": 10.7
  },
  "tip:register-who:ig": {
   "f": "audio/ig/tip-register-who.mp3",
   "h": "6fa08c8b",
   "s": 10.1
  },
  "tip:register-who:pcm": {
   "f": "audio/pcm/tip-register-who.mp3",
   "h": "13a7e017",
   "s": 8.7
  },
  "tip:register-who:yo": {
   "f": "audio/yo/tip-register-who.mp3",
   "h": "181d0aec",
   "s": 9.4
  },
  "tip:results:en": {
   "f": "audio/en/tip-results.mp3",
   "h": "093eb6ad",
   "s": 7.7
  },
  "tip:results:ha": {
   "f": "audio/ha/tip-results.mp3",
   "h": "a3479216",
   "s": 7.9
  },
  "tip:results:ig": {
   "f": "audio/ig/tip-results.mp3",
   "h": "1c648685",
   "s": 8.0
  },
  "tip:results:pcm": {
   "f": "audio/pcm/tip-results.mp3",
   "h": "187afea2",
   "s": 8.2
  },
  "tip:results:yo": {
   "f": "audio/yo/tip-results.mp3",
   "h": "b6eee2be",
   "s": 7.3
  },
  "tip:secret:en": {
   "f": "audio/en/tip-secret.mp3",
   "h": "7560597c",
   "s": 5.7
  },
  "tip:secret:ha": {
   "f": "audio/ha/tip-secret.mp3",
   "h": "fe16eaa4",
   "s": 7.0
  },
  "tip:secret:ig": {
   "f": "audio/ig/tip-secret.mp3",
   "h": "cfda1f97",
   "s": 6.5
  },
  "tip:secret:pcm": {
   "f": "audio/pcm/tip-secret.mp3",
   "h": "ed5bc652",
   "s": 6.2
  },
  "tip:secret:yo": {
   "f": "audio/yo/tip-secret.mp3",
   "h": "4e813893",
   "s": 5.4
  },
  "tip:snatching:en": {
   "f": "audio/en/tip-snatching.mp3",
   "h": "9e7f5090",
   "s": 7.4
  },
  "tip:snatching:ha": {
   "f": "audio/ha/tip-snatching.mp3",
   "h": "87213cad",
   "s": 7.3
  },
  "tip:snatching:ig": {
   "f": "audio/ig/tip-snatching.mp3",
   "h": "81c0e8d3",
   "s": 6.7
  },
  "tip:snatching:pcm": {
   "f": "audio/pcm/tip-snatching.mp3",
   "h": "8cb9ab49",
   "s": 8.4
  },
  "tip:snatching:yo": {
   "f": "audio/yo/tip-snatching.mp3",
   "h": "47986608",
   "s": 4.0
  },
  "tip:support:en": {
   "f": "audio/en/tip-support.mp3",
   "h": "d3f6e064",
   "s": 9.2
  },
  "tip:support:ha": {
   "f": "audio/ha/tip-support.mp3",
   "h": "9c3d34eb",
   "s": 10.8
  },
  "tip:support:ig": {
   "f": "audio/ig/tip-support.mp3",
   "h": "78ab892f",
   "s": 10.0
  },
  "tip:support:pcm": {
   "f": "audio/pcm/tip-support.mp3",
   "h": "97e82141",
   "s": 9.1
  },
  "tip:support:yo": {
   "f": "audio/yo/tip-support.mp3",
   "h": "88bb2b2f",
   "s": 8.7
  },
  "tip:vote-selling:en": {
   "f": "audio/en/tip-vote-selling.mp3",
   "h": "359dc00b",
   "s": 11.7
  },
  "tip:vote-selling:ha": {
   "f": "audio/ha/tip-vote-selling.mp3",
   "h": "ca90b0f7",
   "s": 8.2
  },
  "tip:vote-selling:ig": {
   "f": "audio/ig/tip-vote-selling.mp3",
   "h": "b7fa8496",
   "s": 12.1
  },
  "tip:vote-selling:pcm": {
   "f": "audio/pcm/tip-vote-selling.mp3",
   "h": "84ec7602",
   "s": 12.0
  },
  "tip:vote-selling:yo": {
   "f": "audio/yo/tip-vote-selling.mp3",
   "h": "ebc490ec",
   "s": 10.2
  }
 },
 "model": "YarnGPT2 (Apache-2.0)",
 "voices": {
  "en": "idera",
  "ha": "hausa_female1",
  "ig": "igbo_female2",
  "pcm": "idera",
  "yo": "yoruba_female2"
 }
}/*END*/;
if (typeof module !== 'undefined' && module.exports) module.exports = AIVD_VOICE_CLIPS;
