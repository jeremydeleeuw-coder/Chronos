import {
  ChronosSpeechCallbacks,
  ChronosSpeechContext,
  ChronosSpeechProvider,
  ChronosVoiceLanguage,
} from '../types/chronosVoice';

export const CHRONOS_SPEED_OPTIONS: ReadonlyArray<{
  value: number;
  label: string;
}> = [
  { value: 0.8, label: '0.8x' },
  { value: 0.95, label: '0.95x' },
  { value: 1.1, label: '1.1x' },
  { value: 1.25, label: '1.25x' },
];

const PREFERRED_MALE_VOICES: Record<ChronosVoiceLanguage, string[]> = {
  en: [
    'daniel',
    'arthur',
    'oliver',
    'george',
    'ryan',
    'guy',
    'christopher',
    'andrew',
    'brian',
    'eric',
    'roger',
    'google uk english male',
    'microsoft george',
    'microsoft ryan',
    'microsoft guy',
    'microsoft christopher',
    'microsoft mark',
    'microsoft david',
    'alex',
    'aaron',
    'fred',
    'male',
  ],
  fr: [
    'henri',
    'thomas',
    'remy',
    'rémy',
    'paul',
    'alain',
    'antoine',
    'nicolas',
    'claude',
    'microsoft henri',
    'microsoft paul',
    'microsoft claude',
    'google français',
    'daniel',
    'male',
    'homme',
  ],
};

const AVOID_FEMALE_HINTS = [
  'female',
  'femme',
  'samantha',
  'victoria',
  'karen',
  'moira',
  'tessa',
  'fiona',
  'serena',
  'kate',
  'susan',
  'zira',
  'hazel',
  'libby',
  'sonia',
  'aria',
  'jenny',
  'ava',
  'emma',
  'amelie',
  'amélie',
  'aurelie',
  'aurélie',
  'celine',
  'céline',
  'chloe',
  'chloé',
  'denise',
  'eloise',
  'éloïse',
  'hortense',
  'julie',
  'lea',
  'léa',
  'marie',
  'sylvie',
  'virginie',
];

function scoreVoice(
  voice: SpeechSynthesisVoice,
  language: ChronosVoiceLanguage
): number {
  const langLower = voice.lang.toLowerCase();
  const nameLower = voice.name.toLowerCase();

  const targetPrefix = language === 'fr' ? 'fr' : 'en';
  if (!langLower.startsWith(targetPrefix)) return -1000;

  let score = 100;
  if (language === 'en') {
    if (langLower === 'en-gb') score += 35;
    else if (langLower === 'en-us') score += 25;
  } else {
    if (langLower === 'fr-fr') score += 35;
    else if (langLower === 'fr-be' || langLower === 'fr-ca') score += 25;
  }

  if (
    nameLower.includes('natural') ||
    nameLower.includes('neural') ||
    nameLower.includes('online') ||
    nameLower.includes('enhanced') ||
    nameLower.includes('premium')
  ) {
    score += 30;
  }

  const preferredList = PREFERRED_MALE_VOICES[language];
  const matchedIdx = preferredList.findIndex((hint) =>
    nameLower.includes(hint)
  );
  if (matchedIdx !== -1) {
    score += 120 - matchedIdx * 3;
  }

  if (AVOID_FEMALE_HINTS.some((hint) => nameLower.includes(hint))) {
    score -= 90;
  }

  if (voice.localService) {
    score += 6;
  }

  return score;
}

function pickChronosVoice(
  voices: SpeechSynthesisVoice[],
  language: ChronosVoiceLanguage
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -999;

  for (const voice of voices) {
    const sc = scoreVoice(voice, language);
    if (sc > bestScore) {
      bestScore = sc;
      best = voice;
    }
  }

  return bestScore > 0 ? best : null;
}

/**
 * Clean stage markers, quotes, and XP tags so spoken dialogue sounds natural and cinematic.
 */
export function sanitizeChronosSpeechText(raw: string): string {
  return raw
    .replace(/[“”"]/g, '')
    .replace(/\(\+?\d+\s*XP[^)]*\)/gi, '')
    .replace(/·/g, ', ')
    .replace(/—/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

const FRENCH_EXACT_LINES: Record<string, string> = {
  'Agent, Sector 01 is slipping out of sync. Let us see whether you can separate daily routines and stative verbs from actions unfolding right now—do not guess.':
    "Agent, le Secteur 1 se désynchronise. Voyons si tu sais distinguer les habitudes et les verbes d'état des actions qui se déroulent en ce moment même. Ne devine pas.",
  'Interesting... Many agents forget how the past truly works. Across six challenges, prove you can command Simple Past, Past Continuous, and Past Perfect Simple without scrambling history.':
    "Intéressant... Beaucoup d'agents oublient comment fonctionne vraiment le passé. Au fil de six défis, prouve que tu maîtrises le prétérit simple, le prétérit continu et le plus-que-parfait sans bouleverser l'histoire.",
  'A disaster is closing in on Neo London. Precision matters: separate instant decisions with "will", clear intentions and evidence with "be going to", and confirmed arrangements in Present Continuous.':
    'Une catastrophe approche de Neo London. La précision est vitale : distingue les décisions spontanées avec will, les intentions claires avec be going to et les rendez-vous confirmés au présent continu.',
  'Here past and present collide. Do not confuse a finished result with an action that is still continuing—one careless tense will deepen the paradox.':
    "Ici, le passé et le présent s'entrechoquent. Ne confonds pas un résultat accompli avec une action qui continue encore : une seule erreur aggravera le paradoxe.",
  'Careful! One wrong tense can destroy the entire timeline. Past, present, and future are fracturing into one—prove across 10 stages that you deserve to control all 10 English tenses.':
    'Attention ! Un seul mauvais temps peut détruire toute la ligne temporelle. Passé, présent et futur se brisent : prouve en dix étapes que tu mérites de maîtriser les dix temps anglais.',
  'Interesting... Look closely at whether this is a habit, a moment happening now, or a stative verb—then try again.':
    "Intéressant... Regarde attentivement s'il s'agit d'une habitude, d'une action en cours maintenant ou d'un verbe d'état, puis réessaie.",
  'The timeline forgives a misstep, provided you learn from it. Study the rule above and press on.':
    'La ligne temporelle pardonne une erreur, à condition que tu en tires une leçon. Étudie la règle ci-dessus et continue.',
  'Wise choice to examine the rule rather than guess blindly. Next time, command it properly.':
    "Sage décision d'examiner la règle au lieu de deviner au hasard. La prochaine fois, maîtrise-la parfaitement.",
  'Sector 01 holds steady—at last. Do not celebrate too soon, Agent; the Lost Past will test whether your discipline endures.':
    "Le secteur 1 est enfin stabilisé. Ne célèbre pas trop vite, Agent : le Passé Perdu mettra ta discipline à l'épreuve.",
  'Interesting... You seem to have forgotten how the past works. Study the hint and try again.':
    'Intéressant... Tu sembles avoir oublié comment fonctionne le passé. Lis l’indice attentivement et réessaie.',
  'Not quite. The timeline is still unstable. Study the rule above carefully before moving forward.':
    'Pas tout à fait. La ligne temporelle reste instable. Étudie bien la règle ci-dessus avant de continuer.',
  'A wise Time Agent checks the rule before acting. Remember this past pattern for the next fissure.':
    'Un Agent Temporel avisé vérifie la règle avant d’agir. Retiens bien cette structure du passé pour la prochaine faille.',
  'The Great Astrolabe is intact once more. Still, your journey is only half complete—the Future Zone awaits your precision.':
    "Le Grand Astrolabe est de nouveau intact. Pourtant, ta mission n'est qu'à moitié accomplie : la Zone Future attend ta précision.",
  'Not quite. The timeline is still unstable. Look at whether this is a prediction, a plan, or a fixed arrangement—then try again.':
    "Pas encore. La ligne temporelle vacille toujours. Vérifie s'il s'agit d'une prédiction, d'une intention ou d'un rendez-vous fixé, puis réessaie.",
  'A miscalculation, Agent, but not a defeat. Study the future rule above and continue to Neo London.':
    "Une erreur de calcul, Agent, mais pas une défaite. Étudie la règle du futur ci-dessus et poursuis vers Neo London.",
  'Precision comes from understanding the rule. Keep your focus—the next prediction is yours to master.':
    'La précision naît de la compréhension de la règle. Garde ta concentration : la prochaine prédiction t’appartient.',
  'Neo London stands unbroken. Yet one greater fracture remains—prepare yourself for The Time Paradox.':
    'Neo London reste intacte. Mais une fracture plus profonde demeure : prépare-toi pour le Paradoxe Temporel.',
  'Not quite. The timeline is still unstable. Ask yourself whether you need a completed result, an ongoing duration, or a stative verb—then try again.':
    "Pas tout à fait. La ligne temporelle reste instable. Demande-toi s'il faut exprimer un résultat accompli, une durée en cours ou un verbe d'état, puis réessaie.",
  'Even a fractured timeline can be mended when you learn the rule. Study the explanation above and keep going.':
    "Même une ligne temporelle brisée peut être réparée si tu retiens la règle. Étudie l'explication ci-dessus et continue.",
  'Wise to verify the rule rather than guess. Keep this distinction sharp for the Paradox ahead.':
    'Sage réflexe de vérifier la règle plutôt que de deviner. Garde cette distinction bien nette pour la suite du Paradoxe.',
  'Impressive. You survived The Time Paradox. Yet the true trial awaits inside the Core Nexus—every tense will soon collide.':
    "Impressionnant. Tu as survécu au Paradoxe Temporel. Mais l'épreuve véritable t'attend dans le Nexus Central : tous les temps vont bientôt s'entrechoquer.",
  'Careful! One wrong tense can destroy the entire timeline. Study the hint and try again.':
    'Attention ! Un seul mauvais temps peut détruire toute la ligne temporelle. Étudie l’indice et réessaie.',
  'Do not let a mistake break your focus. Study the explanation above—you can review every miss once the Core Nexus is restored.':
    'Ne laisse pas une erreur briser ta concentration. Étudie l’explication ci-dessus : tu pourras revoir chaque erreur une fois le Nexus restauré.',
  'Wise to verify the rule under pressure. Keep pushing toward Stage 10, Agent.':
    "Sage décision de vérifier la règle sous pression. Continue d'avancer vers l'étape 10, Agent.",
  'Excellent. Perhaps you are finally ready to control time. Every era stands whole once more, Agent—you have earned the title of Grand Timeline Guardian.':
    'Excellent. Peut-être es-tu enfin prêt à maîtriser le temps. Chaque époque est de nouveau unifiée, Agent : tu as mérité le titre de Grand Gardien du Temps.',
  'Careful! Do not confuse a finished result, an ongoing duration, or a stative verb. Read the hint and try again.':
    "Attention ! Ne confonds pas un résultat accompli, une durée en cours ou un verbe d'état. Lis l'indice et réessaie.",
  'The timeline forgives a misstep, provided you untangle the paradox afterward. Study the explanation above and press on.':
    "La ligne temporelle pardonne un faux pas, à condition de démêler le paradoxe ensuite. Étudie l'explication ci-dessus et avance.",
  'A wise pause to verify the rule. Inside the Core Nexus, such precision will be tested relentlessly.':
    'Une sage pause pour vérifier la règle. Dans le Nexus Central, une telle précision sera mise à l’épreuve sans relâche.',
  'All four sectors are secure—yet the hardest trial remains. Step inside the Core Nexus when you dare, and prove you can command all ten tenses at once.':
    "Les quatre secteurs sont sécurisés, mais l'épreuve la plus redoutable demeure. Entre dans le Nexus Central dès que tu l'oses et prouve que tu maîtrises les dix temps à la fois.",
  'Excellent. Perhaps you are finally ready to control time. You did it! The timeline is finally restored. You have mastered all 10 English tense forms. You are officially a Master of Time!':
    'Excellent. Peut-être es-tu enfin prêt à maîtriser le temps. Tu as réussi ! La ligne temporelle est enfin restaurée. Tu as maîtrisé les dix temps anglais. Tu es officiellement un Maître du Temps !',
};

export function prepareChronosUtterance(
  englishText: string,
  language: ChronosVoiceLanguage,
  explicitFrenchText?: string,
  context?: string
): string {
  const cleanEn = sanitizeChronosSpeechText(englishText);
  if (language === 'en') {
    return cleanEn;
  }

  if (explicitFrenchText) {
    return sanitizeChronosSpeechText(explicitFrenchText);
  }

  const trimmed = englishText.trim();
  if (FRENCH_EXACT_LINES[trimmed]) {
    return sanitizeChronosSpeechText(FRENCH_EXACT_LINES[trimmed]);
  }

  if (context === 'hint') {
    return `Écoute bien cet indice, Agent. ${cleanEn}`;
  }
  if (context === 'world-intro') {
    return `Agent Temporel, écoute mon briefing. ${cleanEn}`;
  }
  if (context === 'challenge-intro') {
    return `Nouvelle épreuve détectée. ${cleanEn}`;
  }
  if (context === 'correct') {
    return `Bien joué, Agent. ${cleanEn}`;
  }
  if (context === 'incorrect') {
    return `Attention, la ligne temporelle vacille. ${cleanEn}`;
  }
  if (context === 'world-complete' || context === 'final-boss') {
    return `Transmission de Chronos. ${cleanEn}`;
  }

  return cleanEn;
}

interface ChronosAudioManifest {
  en?: Record<string, string>;
  fr?: Record<string, string>;
}

const MAX_CLIENT_BUFFER_CACHE = 80;

export class ChronosStudioAudioEngine implements ChronosSpeechProvider {
  public readonly id = 'chronos-audio' as const;

  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private freqBins: Uint8Array<ArrayBuffer> | null = null;

  private activeSource: AudioBufferSourceNode | null = null;
  private activeAbort: AbortController | null = null;
  private meterRafId = 0;
  private cadenceTimer: number | null = null;
  private startTimeoutId: number | null = null;
  private watchdogTimerId: number | null = null;
  private chromeResumeTimerId: number | null = null;
  private activeToken = 0;

  private manifestCache: ChronosAudioManifest | null = null;
  private manifestPromise: Promise<ChronosAudioManifest> | null = null;

  private backendVoiceStatusPromise: Promise<boolean> | null = null;
  private backendVoiceConfigured: boolean | null = null;

  private voicesCache: SpeechSynthesisVoice[] = [];
  private listenersBound = false;

  private readonly bufferCache = new Map<string, AudioBuffer>();

  constructor() {
    if (typeof window !== 'undefined') {
      this.preloadMetadata();
      this.bindUnlockAndVoices();
    }
  }

  private preloadMetadata(): void {
    void this.loadManifest();
    void this.checkBackendVoiceStatus();
  }

  private bindUnlockAndVoices(): void {
    if (typeof window === 'undefined' || this.listenersBound) return;
    this.listenersBound = true;

    const handleGesture = () => {
      this.unlockAudio();
    };
    window.addEventListener('pointerdown', handleGesture, { passive: true });
    window.addEventListener('keydown', handleGesture, { passive: true });

    if ('speechSynthesis' in window) {
      const refresh = () => {
        try {
          this.voicesCache = window.speechSynthesis.getVoices();
        } catch {
          this.voicesCache = [];
        }
      };
      refresh();
      window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
    }
  }

  public unlockAudio(): void {
    const ctx = this.ensureAudioContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        if (this.voicesCache.length === 0) {
          this.voicesCache = window.speechSynthesis.getVoices();
        }
      } catch {
        // Ignore browser speechSynthesis probe errors
      }
    }
  }

  public isSupported(): boolean {
    if (typeof window === 'undefined') return false;
    const win = window as unknown as {
      speechSynthesis?: SpeechSynthesis;
      AudioContext?: typeof AudioContext;
      webkitAudioContext?: typeof AudioContext;
    };
    return Boolean(
      win.speechSynthesis || win.AudioContext || win.webkitAudioContext
    );
  }

  private hasSpeechSynthesis(): boolean {
    return (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof window.SpeechSynthesisUtterance !== 'undefined'
    );
  }

  private ensureAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return null;
      this.audioCtx = new Ctx();
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.62;
      this.analyser.connect(this.audioCtx.destination);
      this.freqBins = new Uint8Array(
        new ArrayBuffer(this.analyser.frequencyBinCount)
      );
    }
    if (this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  private playTransmissionCue(): void {
    const ctx = this.ensureAudioContext();
    if (!ctx || ctx.state !== 'running') return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.08);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.035, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } catch {
      // Ignore cue errors
    }
  }

  private async loadManifest(): Promise<ChronosAudioManifest> {
    if (this.manifestCache) return this.manifestCache;
    if (!this.manifestPromise) {
      this.manifestPromise = fetch('/audio/chronos/manifest.json', {
        method: 'GET',
      })
        .then(async (res) => {
          if (!res.ok) return {};
          return (await res.json()) as ChronosAudioManifest;
        })
        .catch(() => ({}))
        .then((data) => {
          this.manifestCache = data;
          return data;
        });
    }
    return this.manifestPromise;
  }

  private async checkBackendVoiceStatus(): Promise<boolean> {
    if (this.backendVoiceConfigured !== null) {
      return this.backendVoiceConfigured;
    }
    if (!this.backendVoiceStatusPromise) {
      this.backendVoiceStatusPromise = fetch('/api/chronos/voice-status', {
        method: 'GET',
      })
        .then(async (res) => {
          if (!res.ok) return false;
          const data = (await res.json()) as { configured?: boolean };
          return Boolean(data.configured);
        })
        .catch(() => false)
        .then((ok) => {
          this.backendVoiceConfigured = ok;
          return ok;
        });
    }
    return this.backendVoiceStatusPromise;
  }

  private cacheBuffer(key: string, buffer: AudioBuffer): void {
    if (this.bufferCache.has(key)) {
      this.bufferCache.delete(key);
    }
    this.bufferCache.set(key, buffer);
    while (this.bufferCache.size > MAX_CLIENT_BUFFER_CACHE) {
      const oldest = this.bufferCache.keys().next().value;
      if (oldest === undefined) break;
      this.bufferCache.delete(oldest);
    }
  }

  private clearActivePlayback(): void {
    if (this.activeAbort) {
      this.activeAbort.abort();
      this.activeAbort = null;
    }
    if (this.meterRafId && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.meterRafId);
      this.meterRafId = 0;
    }
    if (this.cadenceTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.cadenceTimer);
      this.cadenceTimer = null;
    }
    if (this.startTimeoutId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.startTimeoutId);
      this.startTimeoutId = null;
    }
    if (this.watchdogTimerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.watchdogTimerId);
      this.watchdogTimerId = null;
    }
    if (this.chromeResumeTimerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.chromeResumeTimerId);
      this.chromeResumeTimerId = null;
    }
    if (this.activeSource) {
      try {
        this.activeSource.onended = null;
        this.activeSource.stop();
        this.activeSource.disconnect();
      } catch {
        // Ignore already-stopped AudioBufferSourceNode
      }
      this.activeSource = null;
    }
    if (this.hasSpeechSynthesis()) {
      try {
        if (
          window.speechSynthesis.speaking ||
          window.speechSynthesis.pending
        ) {
          window.speechSynthesis.cancel();
        }
      } catch {
        // Ignore speechSynthesis cancel errors
      }
    }
  }

  public stop(): void {
    this.activeToken += 1;
    this.clearActivePlayback();
  }

  public updatePlaybackRate(rate: number): void {
    if (!this.activeSource) return;
    try {
      this.activeSource.playbackRate.value = Math.max(0.75, Math.min(1.35, rate));
    } catch {
      // Ignore rate change errors
    }
  }

  private playBufferWithAnalyser(
    buffer: AudioBuffer,
    rate: number,
    token: number,
    callbacks?: ChronosSpeechCallbacks
  ): void {
    const audioCtx = this.ensureAudioContext();
    if (!audioCtx || !this.analyser || !this.freqBins) {
      callbacks?.onEnd?.();
      return;
    }

    const source = audioCtx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = Math.max(0.75, Math.min(1.35, rate));
    source.connect(this.analyser);
    this.activeSource = source;

    let pulseIndex = 1;
    let lastEmitMs = 0;

    callbacks?.onStart?.();
    callbacks?.onPulse?.(1, 0.72);

    const sampleMeter = () => {
      if (token !== this.activeToken || !this.analyser || !this.freqBins) {
        return;
      }
      this.analyser.getByteFrequencyData(this.freqBins);

      let sum = 0;
      const startBin = 2;
      const endBin = Math.min(28, this.freqBins.length);
      for (let i = startBin; i < endBin; i++) {
        sum += this.freqBins[i];
      }
      const avg = sum / Math.max(1, endBin - startBin);
      const normalized = Math.max(0.15, Math.min(1, avg / 110));

      const now = performance.now();
      if (now - lastEmitMs >= 55) {
        lastEmitMs = now;
        pulseIndex += 1;
        callbacks?.onPulse?.(pulseIndex, normalized);
      }

      this.meterRafId = window.requestAnimationFrame(sampleMeter);
    };

    this.meterRafId = window.requestAnimationFrame(sampleMeter);

    source.onended = () => {
      if (token !== this.activeToken) return;
      this.clearActivePlayback();
      callbacks?.onEnd?.();
    };

    try {
      source.start(0);
    } catch {
      this.clearActivePlayback();
      callbacks?.onEnd?.();
    }
  }

  private playCadenceEnvelope(
    text: string,
    rate: number,
    token: number,
    callbacks?: ChronosSpeechCallbacks
  ): void {
    const words = Math.max(3, text.split(/\s+/).length);
    const totalMs = Math.max(
      1400,
      Math.min(7500, Math.round((words * 290) / Math.max(0.75, rate)))
    );
    const stepMs = 125;
    const totalSteps = Math.max(6, Math.round(totalMs / stepMs));
    let step = 0;

    callbacks?.onStart?.();
    callbacks?.onPulse?.(1, 0.78);

    this.cadenceTimer = window.setInterval(() => {
      if (token !== this.activeToken) return;
      step += 1;
      if (step >= totalSteps) {
        this.clearActivePlayback();
        callbacks?.onEnd?.();
        return;
      }
      const syllableWave =
        0.42 +
        0.48 * Math.abs(Math.sin(step * 1.15)) * (step % 5 === 0 ? 0.55 : 1);
      callbacks?.onPulse?.(step + 1, Math.min(1, syllableWave));
    }, stepMs);
  }

  private speakWithBrowserVoice(
    cleanedText: string,
    options: {
      language: ChronosVoiceLanguage;
      rate: number;
      pitch: number;
    },
    token: number,
    wasAlreadySpeaking: boolean,
    callbacks?: ChronosSpeechCallbacks
  ): void {
    if (!this.hasSpeechSynthesis()) {
      this.playCadenceEnvelope(cleanedText, options.rate, token, callbacks);
      return;
    }

    const dispatch = () => {
      if (token !== this.activeToken) return;

      this.playTransmissionCue();

      const utterance = new window.SpeechSynthesisUtterance(cleanedText);
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        this.voicesCache = voices;
      }
      const chosenVoice = pickChronosVoice(
        voices.length ? voices : this.voicesCache,
        options.language
      );

      if (chosenVoice) {
        utterance.voice = chosenVoice;
        utterance.lang = chosenVoice.lang;
      } else {
        utterance.lang = options.language === 'fr' ? 'fr-FR' : 'en-GB';
      }

      utterance.pitch = Math.max(0.55, Math.min(1.05, options.pitch));
      utterance.rate = Math.max(0.7, Math.min(1.35, options.rate));
      utterance.volume = 1;

      let started = false;
      let pulseIndex = 0;
      let boundaryDriven = false;

      const startCadence = () => {
        if (this.cadenceTimer !== null) {
          window.clearInterval(this.cadenceTimer);
        }
        const intervalMs = Math.max(105, Math.round(165 / utterance.rate));
        this.cadenceTimer = window.setInterval(() => {
          if (token !== this.activeToken) return;
          if (!boundaryDriven) {
            pulseIndex += 1;
            const intensity =
              pulseIndex % 3 === 0 ? 0.92 : pulseIndex % 2 === 0 ? 0.68 : 0.44;
            callbacks?.onPulse?.(pulseIndex, intensity);
          }
          boundaryDriven = false;
        }, intervalMs);
      };

      // If browser blocks speechSynthesis or no voices exist, run smooth animation cadence
      this.watchdogTimerId = window.setTimeout(() => {
        if (token !== this.activeToken || started) return;
        this.playCadenceEnvelope(cleanedText, options.rate, token, callbacks);
      }, 650);

      utterance.onstart = () => {
        if (token !== this.activeToken) return;
        started = true;
        if (this.watchdogTimerId !== null) {
          window.clearTimeout(this.watchdogTimerId);
          this.watchdogTimerId = null;
        }
        callbacks?.onStart?.();
        callbacks?.onPulse?.(1, 0.85);
        startCadence();

        // Guard against Chromium 15s speech synthesis stall bug
        this.chromeResumeTimerId = window.setInterval(() => {
          if (token !== this.activeToken) return;
          if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
            try {
              window.speechSynthesis.pause();
              window.speechSynthesis.resume();
            } catch {
              // Ignore pause/resume quirks
            }
          }
        }, 10000);
      };

      utterance.onboundary = () => {
        if (token !== this.activeToken) return;
        boundaryDriven = true;
        pulseIndex += 1;
        callbacks?.onPulse?.(pulseIndex, pulseIndex % 2 === 0 ? 0.96 : 0.72);
      };

      utterance.onend = () => {
        if (token !== this.activeToken) return;
        this.clearActivePlayback();
        callbacks?.onEnd?.();
      };

      utterance.onerror = () => {
        if (token !== this.activeToken) return;
        if (!started) {
          if (this.watchdogTimerId !== null) {
            window.clearTimeout(this.watchdogTimerId);
            this.watchdogTimerId = null;
          }
          this.playCadenceEnvelope(cleanedText, options.rate, token, callbacks);
        } else {
          this.clearActivePlayback();
          callbacks?.onEnd?.();
        }
      };

      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        this.playCadenceEnvelope(cleanedText, options.rate, token, callbacks);
      }
    };

    if (wasAlreadySpeaking) {
      this.startTimeoutId = window.setTimeout(dispatch, 45);
    } else {
      dispatch();
    }
  }

  private async tryFetchAndPlayClip(
    url: string,
    cacheKey: string,
    rate: number,
    token: number,
    signal: AbortSignal,
    callbacks?: ChronosSpeechCallbacks
  ): Promise<boolean> {
    const audioCtx = this.ensureAudioContext();
    if (!audioCtx) return false;
    try {
      const res = await fetch(url, { signal });
      if (!res.ok || signal.aborted || token !== this.activeToken) return false;
      const arr = await res.arrayBuffer();
      const decoded = await audioCtx.decodeAudioData(arr.slice(0));
      if (signal.aborted || token !== this.activeToken) return false;
      this.cacheBuffer(cacheKey, decoded);
      this.playBufferWithAnalyser(decoded, rate, token, callbacks);
      return true;
    } catch {
      return false;
    }
  }

  private async tryFetchBackendAudio(
    cleanedText: string,
    options: {
      language: ChronosVoiceLanguage;
      rate: number;
      pitch: number;
      utteranceKey?: string;
      context?: ChronosSpeechContext;
    },
    cacheKey: string,
    token: number,
    signal: AbortSignal,
    callbacks?: ChronosSpeechCallbacks
  ): Promise<boolean> {
    const audioCtx = this.ensureAudioContext();
    if (!audioCtx) return false;

    try {
      const speakRes = await fetch('/api/chronos/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: cleanedText,
          language: options.language,
          utteranceKey: options.utteranceKey,
          context: options.context,
        }),
        signal,
      });

      if (speakRes.status === 502 || speakRes.status === 503) {
        this.backendVoiceConfigured = false;
        return false;
      }
      if (!speakRes.ok || signal.aborted || token !== this.activeToken) {
        return false;
      }

      const audioBytes = await speakRes.arrayBuffer();
      const decoded = await audioCtx.decodeAudioData(audioBytes.slice(0));
      if (signal.aborted || token !== this.activeToken) return false;
      this.cacheBuffer(cacheKey, decoded);
      this.playBufferWithAnalyser(decoded, options.rate, token, callbacks);
      return true;
    } catch {
      return false;
    }
  }

  public speak(
    text: string,
    options: {
      language: ChronosVoiceLanguage;
      rate: number;
      pitch: number;
      utteranceKey?: string;
      context?: ChronosSpeechContext;
    },
    callbacks?: ChronosSpeechCallbacks
  ): void {
    const cleaned = sanitizeChronosSpeechText(text);
    if (!cleaned) {
      callbacks?.onEnd?.();
      return;
    }

    const wasAlreadySpeaking =
      this.hasSpeechSynthesis() &&
      (window.speechSynthesis.speaking || window.speechSynthesis.pending);

    this.unlockAudio();
    this.stop();
    const token = this.activeToken;

    const cacheKey = `${options.language}:${options.utteranceKey || ''}:${cleaned}`;

    // 1. Instant cached studio audio playback
    const cachedBuffer = this.bufferCache.get(cacheKey);
    if (cachedBuffer) {
      this.playBufferWithAnalyser(cachedBuffer, options.rate, token, callbacks);
      return;
    }

    // 2. Preloaded manifest check (no async wait if manifest already loaded)
    const clipUrl = options.utteranceKey
      ? this.manifestCache?.[options.language]?.[options.utteranceKey]
      : undefined;

    if (clipUrl) {
      const abortCtrl = new AbortController();
      this.activeAbort = abortCtrl;
      void this.tryFetchAndPlayClip(
        clipUrl,
        cacheKey,
        options.rate,
        token,
        abortCtrl.signal,
        callbacks
      ).then((played) => {
        if (!played && token === this.activeToken && !abortCtrl.signal.aborted) {
          this.speakWithBrowserVoice(
            cleaned,
            options,
            token,
            false,
            callbacks
          );
        }
      });
      return;
    }

    // 3. Server-side AI TTS (ElevenLabs / billed Gemini TTS) if configured
    if (this.backendVoiceConfigured === true) {
      const abortCtrl = new AbortController();
      this.activeAbort = abortCtrl;
      void this.tryFetchBackendAudio(
        cleaned,
        options,
        cacheKey,
        token,
        abortCtrl.signal,
        callbacks
      ).then((played) => {
        if (!played && token === this.activeToken && !abortCtrl.signal.aborted) {
          this.speakWithBrowserVoice(
            cleaned,
            options,
            token,
            false,
            callbacks
          );
        }
      });
      return;
    }

    // 4. Synchronous deep male browser voice fallback (preserves user gesture activation!)
    this.speakWithBrowserVoice(
      cleaned,
      options,
      token,
      wasAlreadySpeaking,
      callbacks
    );
  }
}

export const chronosVoiceEngine = new ChronosStudioAudioEngine();
