# AI narration (P-22)

The owner chose AI narration for every channel (2026-12-15). It runs through **OpenRouter's speech
API**, reached with one key, which the cloud proxy injects. Google Cloud TTS stays as a fallback.

```
python -m core.cli narrate voices                                   # models, word-timestamp support, voices
python -m core.cli narrate audition <script> --voices lily,george,alice [--models elevenlabs/eleven-v3,elevenlabs/eleven-v4]
python -m core.cli narrate synth <script>                           # narration + word timings only
python -m core.cli produce <script> --tts [--voice X --model Y --speed 1.1] --register
```

## How it works (`core/production/narrate.py`)

1. **Text.** The script's scenes are joined with paragraph breaks (pauses). The words are tokenised
   exactly as the caption timeline does.
2. **Voice.** `POST https://openrouter.ai/api/v1/audio/speech` with `{model, input, voice, response_format: mp3,
   speed?, instructions?, timestamp_granularities: ["word"]}`.
   - **Observed 2026-12-15:** for `elevenlabs/eleven-v3` the response is JSON `{audio (base64), media_type,
     words: [{text, start, end}]}`.
3. **Timing.** Models that support `timestamp_granularities` return word times directly: ElevenLabs v3/v4 and
   Fish Drama 3 (from `/audio/speech/models`). For any other model the audio is sent to
   `POST /api/v1/audio/transcriptions` (`openai/whisper-large-v3-turbo`, `verbose_json`, word granularity).
   - That response shape is **not verified yet**. The account balance was under the $0.50 that audio
     transcription requires.
4. **Alignment.** Provider words are matched to the script words on normalised tokens (`difflib`).
   - A word the voice skipped or read differently, such as "1903" read as "nineteen oh three", is spread over
     the gap between its matched neighbours.
   - Every script word gets one monotonic (start, end).
5. **Loudness.** Two-pass EBU R128 `loudnorm` to −14 LUFS integrated, −1.5 dBTP, stereo 48 kHz.
   - Measured on the rendered pilots: −14.4 and −14.5 LUFS.
   - A mono track measured 3 LU quieter than the same track played on both channels; that is why the output is
     stereo.
6. **Cache.** `data/narration/<hash>.raw.mp3 + .json` is keyed on provider, model, voice, speed, instructions
   and text. A re-render never pays twice. `--refresh` forces a new take.

## Channel voices (`core/production/themes.py`)

Every channel gets a different stock voice (rule 7, test-enforced). Model since P-24 (2026-12-16):
**`elevenlabs/eleven-v4`**, the narration model OpenMotion names ("narrate it with Eleven v4"). v4 takes no
`speed` parameter, so pace now comes from the script; the v3 speeds are kept below for the record.
Voices are **defaults until the owner auditions them** (the owner approved lily and eric on the v3 pilots:
"o ritmo tá legal e a voz também").

| Channel | Model | Voice | v3 speed (before P-24) | Google fallback |
|---|---|---|---|---|
| ch03 Fork Ledger (business) | elevenlabs/eleven-v4 | daniel | 1.0 | en-US-Neural2-J |
| ch05 Pivotal Minute (history) | elevenlabs/eleven-v4 | george | 0.95 | en-US-Neural2-D |
| ch07 Pin & Reveal (maps) | elevenlabs/eleven-v4 | eric | 1.05 | en-US-Neural2-F |
| ch08 Word Wayfarer (words) | elevenlabs/eleven-v4 | lily | 1.0 | en-GB-Neural2-B |
| ch09 After Three Twelve (horror) | elevenlabs/eleven-v4 | callum | 0.9 | en-US-Neural2-I |

Observed 2026-12-16 (v4, word timestamps from the provider): ch08 558 characters → 40.8 s; ch07 557 → 36.8 s
(v3 took 54 s and ~42 s for the same text). Both takes cost $0.0892 together (usage 4.89816 → 4.98736).

## Cost (observed)

Prices come from OpenRouter's `/models` on 2026-12-15:

- ElevenLabs v3 and v4: $0.00008 per character.
- Gemini 3.8 Flash TTS: $0.0000005 per character.

The pilots are 557 to 832 characters, which is about $0.045 to $0.067 per Short with ElevenLabs. Narrating
ch07 and ch08 used $0.091 of account credit.

## Measured on the pilots

- **ch08 "muscle":** 103/103 words timed by the provider; 52.7 s against the 44 s estimate. The voice reads
  at about 117 wpm, slower than the channel's planned pace.
- **ch07 "greenland":** 41.9 s against the 38 s estimate.
- Captions checked against the word times on stills ("moving" at 5.35 s, "is" at 26.4 s, "muscles," at 48.9 s).
- Planned lengths in the scripts are estimates; the narration sets the real length. The 180 s Shorts cap is
  far away.

## Policy

- **Disclosure.** YouTube's altered-content rules ([support.google.com/youtube/answer/14328491](https://support.google.com/youtube/answer/14328491),
  read 2026-12-15):
  - Disclosure is required for content that is **realistic** and generated or meaningfully altered with AI.
  - It is not required for non-realistic content or for production assistance.
  - "Disclosing AI content alone won't limit a video's audience or impact its eligibility to earn money."
  - A stock narrator over our animated, non-photorealistic visuals is therefore not, by itself, a reason for
    `synthetic_media: true`. The script field still has to be declared per video (QA check 5).
- **Voices.** Never clone or imitate a real person's voice, and never make a real person appear to say
  something. Use only the providers' stock voices.
- **Inauthentic content.** Each channel keeps its own voice, its own scripts and its own editing. The AI voice
  reads original, sourced scripts; it does not replace the editorial work.
- **Provider terms.** Commercial use of ElevenLabs and other outputs obtained through OpenRouter must be
  checked against the provider terms before monetisation. **Not yet verified.**
