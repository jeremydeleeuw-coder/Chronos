import { GoogleGenAI } from '@google/genai';
import type {
  ChronosAnimationState,
  ChronosConversationRequest,
  ChronosConversationResponse,
  ChronosVoiceLanguage,
} from '../src/types/chronosVoice.ts';

export interface ChronosServerEnv {
  GEMINI_API_KEY?: string;
  ELEVENLABS_API_KEY?: string;
  ELEVENLABS_VOICE_ID_EN?: string;
  ELEVENLABS_VOICE_ID_FR?: string;
}

export interface ChronosSpeakPayload {
  text: string;
  language: ChronosVoiceLanguage;
  context?: string;
  utteranceKey?: string;
}

export interface ChronosSynthesizedAudio {
  buffer: Buffer;
  mimeType: string;
  provider: 'elevenlabs' | 'gemini-tts';
}

export const CHRONOS_SYSTEM_PERSONA = `
You are CHRONOS, the Guardian of Time in the year 2086.
Personality: intelligent, confident, mysterious, slightly intimidating, serious yet occasionally sarcastic, and always supportive when B1 English learners make mistakes.
Target level: CEFR B1 English (clear vocabulary, concise 1-3 sentence spoken replies).
Support replying in English ('en') or French ('fr') matching the student's active voice language.
`.trim();

// Deep, authoritative male voice default (ElevenLabs Adam / Deep Narrator)
const DEFAULT_ELEVENLABS_VOICE_ID = 'pNInz6obpgDQGcFmaJgB';
const SAFE_VOICE_ID_RE = /^[a-zA-Z0-9_-]{6,64}$/;
const MAX_SPEECH_CHARS = 600;
const MAX_CACHE_ENTRIES = 150;

function sanitizeVoiceId(candidate: string | undefined): string {
  const trimmed = candidate?.trim();
  if (trimmed && SAFE_VOICE_ID_RE.test(trimmed)) {
    return trimmed;
  }
  return DEFAULT_ELEVENLABS_VOICE_ID;
}

function clampCacheMap<K, V>(map: Map<K, V>, maxEntries: number): void {
  while (map.size > maxEntries) {
    const oldest = map.keys().next().value;
    if (oldest === undefined) break;
    map.delete(oldest);
  }
}

export function validateSpeakRequestBody(
  body: unknown
): { ok: true; data: ChronosSpeakPayload } | { ok: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }
  const record = body as Record<string, unknown>;
  if (typeof record.text !== 'string') {
    return { ok: false, error: 'Missing required text string.' };
  }
  const cleanText = record.text.replace(/\s+/g, ' ').trim();
  if (!cleanText) {
    return { ok: false, error: 'Speech text cannot be empty.' };
  }
  if (cleanText.length > MAX_SPEECH_CHARS) {
    return {
      ok: false,
      error: `Speech text exceeds ${MAX_SPEECH_CHARS} character limit.`,
    };
  }
  const language: ChronosVoiceLanguage =
    record.language === 'fr' ? 'fr' : 'en';
  const context =
    typeof record.context === 'string'
      ? record.context.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40)
      : undefined;
  const utteranceKey =
    typeof record.utteranceKey === 'string'
      ? record.utteranceKey.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80)
      : undefined;

  return {
    ok: true,
    data: {
      text: cleanText,
      language,
      context,
      utteranceKey,
    },
  };
}

export interface ChronosServerVoiceService {
  getVoiceStatus(): {
    configured: boolean;
    elevenlabsConfigured: boolean;
    geminiConfigured: boolean;
    providers: Array<'elevenlabs' | 'gemini-tts'>;
  };
  getStatus(): { configured: boolean; targetModels: string[] };
  synthesizeSpeech(
    payload: ChronosSpeakPayload
  ): Promise<
    | { ok: true; audio: ChronosSynthesizedAudio }
    | { ok: false; status: number; code: string; message: string }
  >;
  handleConverse(
    payload: ChronosConversationRequest
  ): Promise<{ status: number; body: ChronosConversationResponse }>;
}

export function createChronosVoiceService(
  env: ChronosServerEnv
): ChronosServerVoiceService {
  const elevenlabsKey = env.ELEVENLABS_API_KEY?.trim() || '';
  const geminiKey = env.GEMINI_API_KEY?.trim() || '';

  const voiceIdEn = sanitizeVoiceId(env.ELEVENLABS_VOICE_ID_EN);
  const voiceIdFr = sanitizeVoiceId(
    env.ELEVENLABS_VOICE_ID_FR || env.ELEVENLABS_VOICE_ID_EN
  );

  const ai = geminiKey
    ? new GoogleGenAI({
        apiKey: geminiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      })
    : null;

  // speechMetadata and speechConfig require v1beta on @google/genai >= 3.0.0
  const ttsAi = geminiKey
    ? new GoogleGenAI({
        apiKey: geminiKey,
        apiVersion: 'v1beta',
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      })
    : null;

  const audioCache = new Map<string, ChronosSynthesizedAudio>();
  let geminiTtsUnavailable = false;

  async function callElevenLabs(
    text: string,
    language: ChronosVoiceLanguage
  ): Promise<ChronosSynthesizedAudio> {
    const voiceId = language === 'fr' ? voiceIdFr : voiceIdEn;
    const cacheKey = `el:${language}:${voiceId}:${text}`;
    const cached = audioCache.get(cacheKey);
    if (cached) {
      // Refresh LRU position
      audioCache.delete(cacheKey);
      audioCache.set(cacheKey, cached);
      return cached;
    }

    const endpoint = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(
      voiceId
    )}?output_format=mp3_44100_128`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'xi-api-key': elevenlabsKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        language_code: language,
        voice_settings: {
          stability: 0.44,
          similarity_boost: 0.82,
          style: 0.35,
          use_speaker_boost: true,
        },
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      throw new Error(`ElevenLabs HTTP ${response.status}`);
    }

    const arrayBuf = await response.arrayBuffer();
    const audio: ChronosSynthesizedAudio = {
      buffer: Buffer.from(arrayBuf),
      mimeType: 'audio/mpeg',
      provider: 'elevenlabs',
    };
    audioCache.set(cacheKey, audio);
    clampCacheMap(audioCache, MAX_CACHE_ENTRIES);
    return audio;
  }

  async function callGeminiTts(
    text: string,
    language: ChronosVoiceLanguage
  ): Promise<ChronosSynthesizedAudio> {
    if (!ttsAi || geminiTtsUnavailable) {
      throw new Error('Gemini TTS client unavailable');
    }

    const cacheKey = `gm:${language}:${text}`;
    const cached = audioCache.get(cacheKey);
    if (cached) {
      audioCache.delete(cacheKey);
      audioCache.set(cacheKey, cached);
      return cached;
    }

    const stylePrompt =
      language === 'fr'
        ? 'Deep, mature, resonant male guardian of time speaking clear authoritative French with calm gravitas.'
        : 'Deep, mature, resonant male guardian of time speaking clear authoritative British English with calm gravitas.';

    try {
      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: {
                  style: stylePrompt,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Charon' },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        throw new Error('Gemini TTS returned no audio payload');
      }

      const audio: ChronosSynthesizedAudio = {
        buffer: Buffer.from(base64Audio, 'base64'),
        mimeType: 'audio/wav',
        provider: 'gemini-tts',
      };
      audioCache.set(cacheKey, audio);
      clampCacheMap(audioCache, MAX_CACHE_ENTRIES);
      return audio;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (/403|PERMISSION_DENIED|free tier is not available/i.test(msg)) {
        geminiTtsUnavailable = true;
      }
      throw err;
    }
  }

  return {
    getVoiceStatus() {
      const providers: Array<'elevenlabs' | 'gemini-tts'> = [];
      if (elevenlabsKey) providers.push('elevenlabs');
      if (geminiKey && !geminiTtsUnavailable) providers.push('gemini-tts');
      return {
        configured: providers.length > 0,
        elevenlabsConfigured: Boolean(elevenlabsKey),
        geminiConfigured: Boolean(geminiKey && !geminiTtsUnavailable),
        providers,
      };
    },

    getStatus() {
      return {
        configured: Boolean(elevenlabsKey || (geminiKey && !geminiTtsUnavailable)),
        targetModels: [
          ...(elevenlabsKey ? ['eleven_multilingual_v2'] : []),
          ...(geminiKey && !geminiTtsUnavailable
            ? ['gemini-4-hydrogen', 'gemini-3.8-flash-lite-tts']
            : []),
        ],
      };
    },

    async synthesizeSpeech(payload) {
      const canUseGemini = Boolean(geminiKey && !geminiTtsUnavailable);
      if (!elevenlabsKey && !canUseGemini) {
        return {
          ok: false,
          status: 503,
          code: 'VOICE_UNCONFIGURED',
          message:
            'No server-side AI voice provider key (ELEVENLABS_API_KEY or billed GEMINI_API_KEY) is active.',
        };
      }

      if (elevenlabsKey) {
        try {
          const audio = await callElevenLabs(payload.text, payload.language);
          return { ok: true, audio };
        } catch (err) {
          if (!canUseGemini) {
            return {
              ok: false,
              status: 502,
              code: 'ELEVENLABS_FAILED',
              message:
                err instanceof Error
                  ? err.message
                  : 'ElevenLabs synthesis failed.',
            };
          }
        }
      }

      if (canUseGemini) {
        try {
          const audio = await callGeminiTts(payload.text, payload.language);
          return { ok: true, audio };
        } catch (err) {
          return {
            ok: false,
            status: geminiTtsUnavailable ? 503 : 502,
            code: geminiTtsUnavailable ? 'VOICE_UNCONFIGURED' : 'GEMINI_TTS_FAILED',
            message:
              err instanceof Error
                ? err.message
                : 'Gemini TTS synthesis failed.',
          };
        }
      }

      return {
        ok: false,
        status: 503,
        code: 'VOICE_UNCONFIGURED',
        message: 'No voice provider available.',
      };
    },

    async handleConverse(payload) {
      const transcript =
        typeof payload.transcript === 'string'
          ? payload.transcript.replace(/\s+/g, ' ').trim().slice(0, 400)
          : '';
      const language: ChronosVoiceLanguage =
        payload.language === 'fr' ? 'fr' : 'en';

      if (!transcript) {
        return {
          status: 400,
          body: {
            replyText:
              language === 'fr'
                ? 'Transmission vide reçue.'
                : 'Empty transmission received.',
            suggestedState: 'warning',
            provider: 'fallback-unavailable',
          },
        };
      }

      if (!ai) {
        return {
          status: 503,
          body: {
            replyText:
              language === 'fr'
                ? 'Canal conversationnel Gemini prêt dès activation serveur.'
                : 'Gemini conversation channel requires server-side GEMINI_API_KEY.',
            suggestedState: 'thinking',
            provider: 'fallback-unavailable',
          },
        };
      }

      try {
        const contextNote = [
          payload.worldId ? `World: ${payload.worldId}` : '',
          payload.tenseFocus ? `Grammar focus: ${payload.tenseFocus}` : '',
          `Reply strictly in ${language === 'fr' ? 'French' : 'English'} (1-2 concise sentences).`,
        ]
          .filter(Boolean)
          .join(' | ');

        const textResponse = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: [
            {
              role: 'user',
              parts: [{ text: `${contextNote}\nStudent says: ${transcript}` }],
            },
          ],
          config: {
            systemInstruction: CHRONOS_SYSTEM_PERSONA,
            maxOutputTokens: 160,
          },
        });

        const replyText =
          textResponse.text?.trim() ||
          (language === 'fr'
            ? 'Reste concentré, Agent. Vérifie le marqueur temporel.'
            : 'Stay focused, Agent. Check the time signal carefully.');

        let suggestedState: ChronosAnimationState = 'speaking';
        if (/careful|warning|wrong|attention|erreur/i.test(replyText)) {
          suggestedState = 'warning';
        } else if (/excellent|well done|bravo|parfait/i.test(replyText)) {
          suggestedState = 'happy';
        }

        const synth = await this.synthesizeSpeech({
          text: replyText,
          language,
          context: 'dialogue',
        });

        return {
          status: 200,
          body: {
            replyText,
            suggestedState,
            ...(synth.ok
              ? {
                  audioBase64: synth.audio.buffer.toString('base64'),
                  audioMimeType: synth.audio.mimeType,
                }
              : {}),
            provider:
              synth.ok && synth.audio.provider === 'elevenlabs'
                ? 'elevenlabs-voice'
                : 'gemini-voice',
          },
        };
      } catch {
        return {
          status: 502,
          body: {
            replyText:
              language === 'fr'
                ? 'Interférence temporelle détectée. Réessaie dans un instant.'
                : 'Temporal interference detected. Repeat your transmission.',
            suggestedState: 'warning',
            provider: 'fallback-unavailable',
          },
        };
      }
    },
  };
}
