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
  "msg:notCovered:en": {
   "f": "audio/en/msg-notcovered.mp3",
   "h": "4da45c0e",
   "s": 14.2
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
