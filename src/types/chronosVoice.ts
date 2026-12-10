export type ChronosAnimationState =
  | 'idle'
  | 'speaking'
  | 'thinking'
  | 'happy'
  | 'warning';

export type ChronosMood = 'neutral' | 'warning' | 'approval' | 'victory';

export type ChronosVoiceLanguage = 'en' | 'fr';

export type ChronosSpeechContext =
  | 'world-intro'
  | 'challenge-intro'
  | 'hint'
  | 'correct'
  | 'incorrect'
  | 'world-complete'
  | 'final-boss'
  | 'dialogue'
  | 'manual';

export interface ChronosVoiceSettings {
  enabled: boolean;
  rate: number; // 0.8 | 0.95 | 1.1 | 1.25
  language: ChronosVoiceLanguage;
}

export interface ChronosSpeakOptions {
  /** Primary English text */
  text: string;
  /** Optional explicit French equivalent; if omitted, French voice mode uses bilingual adaptation */
  frText?: string;
  /** Optional explicit utterance language override */
  language?: ChronosVoiceLanguage;
  /** Semantic animation hint after speech finishes */
  postMood?: ChronosMood;
  /** Context tag for future conversational telemetry/memory */
  context?: ChronosSpeechContext;
  /** Unique ID identifying the currently speaking UI slot */
  utteranceKey?: string;
  /** Voice speed multiplier */
  rate?: number;
}

export interface ChronosSpeechCallbacks {
  onStart?: () => void;
  onPulse?: (pulseIndex: number, intensity: number) => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

export interface ChronosSpeechProvider {
  readonly id: 'chronos-audio' | 'browser-tts' | 'gemini-voice';
  isSupported(): boolean;
  speak(
    text: string,
    options: {
      language: ChronosVoiceLanguage;
      rate: number;
      pitch: number;
      utteranceKey?: string;
      context?: ChronosSpeechContext;
    },
    callbacks?: ChronosSpeechCallbacks
  ): void;
  stop(): void;
}

/**
 * Backend-powered CHRONOS voice & conversation contracts.
 * All API keys (ElevenLabs / Gemini) and SDK calls live exclusively on the backend (`/api/chronos/*`).
 */
export interface ChronosConversationTurn {
  role: 'student' | 'chronos';
  text: string;
  timestamp: string;
}

export interface ChronosConversationRequest {
  transcript: string;
  language: ChronosVoiceLanguage;
  worldId?: string;
  tenseFocus?: string;
  recentHistory?: ChronosConversationTurn[];
}

export interface ChronosConversationResponse {
  replyText: string;
  suggestedState: ChronosAnimationState;
  audioUrl?: string;
  audioBase64?: string;
  audioMimeType?: string;
  provider: 'elevenlabs-voice' | 'gemini-voice' | 'fallback-unavailable';
}

export interface ChronosConversationTransport {
  readonly endpoint: string;
  isConfigured(): Promise<boolean>;
  sendUtterance(
    request: ChronosConversationRequest,
    signal?: AbortSignal
  ): Promise<ChronosConversationResponse>;
}
