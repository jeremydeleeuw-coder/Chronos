import {
  ChronosConversationRequest,
  ChronosConversationResponse,
  ChronosConversationTransport,
} from '../types/chronosVoice';

/**
 * Frontend client for backend-powered CHRONOS voice & conversation endpoints.
 * All API keys (ElevenLabs / Gemini) and SDK calls live strictly on the backend (`/api/chronos/*`).
 */
export class ChronosConversationClient implements ChronosConversationTransport {
  public readonly endpoint = '/api/chronos/converse';

  public async isConfigured(): Promise<boolean> {
    try {
      const res = await fetch('/api/chronos/status', { method: 'GET' });
      if (!res.ok) return false;
      const data = (await res.json()) as { configured?: boolean };
      return Boolean(data.configured);
    } catch {
      return false;
    }
  }

  public async sendUtterance(
    request: ChronosConversationRequest,
    signal?: AbortSignal
  ): Promise<ChronosConversationResponse> {
    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      signal,
    });

    if (!response.ok) {
      return {
        replyText:
          request.language === 'fr'
            ? "Le canal vocal IA de CHRONOS n'est pas encore activé sur ce serveur."
            : 'CHRONOS live AI voice channel is not enabled on this server yet.',
        suggestedState: 'warning',
        provider: 'fallback-unavailable',
      };
    }

    return (await response.json()) as ChronosConversationResponse;
  }
}

export const chronosConversationClient = new ChronosConversationClient();
