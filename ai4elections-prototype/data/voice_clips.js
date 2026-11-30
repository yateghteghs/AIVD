/* Pre-recorded Nigerian voice clips (scripts/make_voice_clips.py). id -> { f: file, h: hash of the text, s: seconds }.
   Voices: YarnGPT2 (huggingface.co/saheedniyi/YarnGPT2, Apache-2.0). A clip is played only while its hash matches the current text. */
var AIVD_VOICE_CLIPS = /*JSON*/{
 "clips": {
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
   "h": "4da45c0e",
   "s": 14.2
  },
  "msg:notCovered:ha": {
   "f": "audio/ha/msg-notcovered.mp3",
   "h": "4d78c5cb",
   "s": 16.9
  },
  "msg:notCovered:ig": {
   "f": "audio/ig/msg-notcovered.mp3",
   "h": "80eeb61a",
   "s": 12.0
  },
  "msg:notCovered:pcm": {
   "f": "audio/pcm/msg-notcovered.mp3",
   "h": "719e7efc",
   "s": 16.3
  },
  "msg:notCovered:yo": {
   "f": "audio/yo/msg-notcovered.mp3",
   "h": "0d8b3ea2",
   "s": 12.4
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
