# CHRONOS Studio Audio Assets

Drop prerecorded MP3 or WAV files into `/public/audio/chronos/en/` or `/public/audio/chronos/fr/` and register their `utteranceKey` inside `/public/audio/chronos/manifest.json`, for example:

```json
{
  "en": {
    "world1-hub": "/audio/chronos/en/world1-hub.mp3",
    "final-boss-complete": "/audio/chronos/en/final-boss-complete.mp3"
  },
  "fr": {
    "world1-hub": "/audio/chronos/fr/world1-hub.mp3"
  }
}
```

When a matching key is present in `manifest.json`, CHRONOS plays the prerecorded file directly via Web Audio API (`AnalyserNode`) for synchronized 3D jaw and aura animation. For any dynamic or unmapped line, the frontend requests synthesized audio from `/api/chronos/speak` (ElevenLabs primary or Gemini 3.8 TTS server-side fallback).
