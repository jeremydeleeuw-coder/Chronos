import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ChronosSpeakOptions,
  ChronosVoiceLanguage,
  ChronosVoiceSettings,
} from '../types/chronosVoice';
import {
  chronosVoiceEngine,
  prepareChronosUtterance,
} from '../services/chronosVoiceEngine';

interface ChronosVoiceContextValue {
  settings: ChronosVoiceSettings;
  isSupported: boolean;
  isSpeaking: boolean;
  speechPulse: number;
  speechIntensity: number;
  activeUtteranceKey: string | null;
  lastSpoken: ChronosSpeakOptions | null;
  speak: (options: ChronosSpeakOptions) => void;
  replay: (overrideOptions?: ChronosSpeakOptions) => void;
  stop: () => void;
  toggleMute: () => void;
  setRate: (rate: number) => void;
  setLanguage: (lang: ChronosVoiceLanguage) => void;
}

const ChronosVoiceContext = createContext<ChronosVoiceContextValue | null>(
  null
);

interface ChronosVoiceProviderProps {
  settings: ChronosVoiceSettings;
  onUpdateSettings: (patch: Partial<ChronosVoiceSettings>) => void;
  children: ReactNode;
}

export function ChronosVoiceProvider({
  settings,
  onUpdateSettings,
  children,
}: ChronosVoiceProviderProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechPulse, setSpeechPulse] = useState(0);
  const [speechIntensity, setSpeechIntensity] = useState(0);
  const [activeUtteranceKey, setActiveUtteranceKey] = useState<string | null>(
    null
  );
  const [lastSpoken, setLastSpoken] = useState<ChronosSpeakOptions | null>(
    null
  );

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const isSupported = useMemo(() => chronosVoiceEngine.isSupported(), []);

  // Stop any playing speech on unmount
  useEffect(() => {
    return () => {
      chronosVoiceEngine.stop();
    };
  }, []);

  const stop = useCallback(() => {
    chronosVoiceEngine.stop();
    setIsSpeaking(false);
    setSpeechIntensity(0);
    setActiveUtteranceKey(null);
  }, []);

  const dispatchSpeak = useCallback(
    (options: ChronosSpeakOptions, forceUnmuted = false) => {
      setLastSpoken(options);

      const currentSettings = settingsRef.current;
      if (!forceUnmuted && !currentSettings.enabled) {
        return;
      }

      const targetLang = options.language ?? currentSettings.language;
      const targetRate = options.rate ?? currentSettings.rate;
      const utteranceText = prepareChronosUtterance(
        options.text,
        targetLang,
        options.frText,
        options.context
      );

      if (!utteranceText) return;

      const guardianPitch = targetLang === 'fr' ? 0.84 : 0.8;
      const key = options.utteranceKey ?? options.context ?? 'chronos-speech';

      setActiveUtteranceKey(key);

      chronosVoiceEngine.speak(
        utteranceText,
        {
          language: targetLang,
          rate: targetRate,
          pitch: guardianPitch,
          utteranceKey: key,
          context: options.context,
        },
        {
          onStart: () => {
            setIsSpeaking(true);
            setSpeechPulse((p) => p + 1);
            setSpeechIntensity(0.75);
          },
          onPulse: (pulseIdx, intensity) => {
            setSpeechPulse(pulseIdx);
            setSpeechIntensity(intensity);
          },
          onEnd: () => {
            setIsSpeaking(false);
            setSpeechIntensity(0);
            setActiveUtteranceKey((prev) => (prev === key ? null : prev));
          },
          onError: () => {
            setIsSpeaking(false);
            setSpeechIntensity(0);
            setActiveUtteranceKey((prev) => (prev === key ? null : prev));
          },
        }
      );
    },
    []
  );

  const speak = useCallback(
    (options: ChronosSpeakOptions) => {
      dispatchSpeak(options, false);
    },
    [dispatchSpeak]
  );

  const replay = useCallback(
    (overrideOptions?: ChronosSpeakOptions) => {
      chronosVoiceEngine.unlockAudio();
      const target = overrideOptions ?? lastSpoken;
      if (!target) return;
      if (!settingsRef.current.enabled) {
        onUpdateSettings({ enabled: true });
      }
      dispatchSpeak(target, true);
    },
    [dispatchSpeak, lastSpoken, onUpdateSettings]
  );

  const toggleMute = useCallback(() => {
    chronosVoiceEngine.unlockAudio();
    const nextEnabled = !settingsRef.current.enabled;
    onUpdateSettings({ enabled: nextEnabled });
    if (!nextEnabled) {
      stop();
    }
  }, [onUpdateSettings, stop]);

  const setRate = useCallback(
    (rate: number) => {
      chronosVoiceEngine.unlockAudio();
      onUpdateSettings({ rate });
      chronosVoiceEngine.updatePlaybackRate(rate);
      if (isSpeaking && lastSpoken) {
        dispatchSpeak({ ...lastSpoken, rate }, true);
      }
    },
    [dispatchSpeak, isSpeaking, lastSpoken, onUpdateSettings]
  );

  const setLanguage = useCallback(
    (language: ChronosVoiceLanguage) => {
      onUpdateSettings({ language });
      if (isSpeaking && lastSpoken) {
        dispatchSpeak({ ...lastSpoken, language }, true);
      }
    },
    [dispatchSpeak, isSpeaking, lastSpoken, onUpdateSettings]
  );

  const value = useMemo<ChronosVoiceContextValue>(
    () => ({
      settings,
      isSupported,
      isSpeaking,
      speechPulse,
      speechIntensity,
      activeUtteranceKey,
      lastSpoken,
      speak,
      replay,
      stop,
      toggleMute,
      setRate,
      setLanguage,
    }),
    [
      settings,
      isSupported,
      isSpeaking,
      speechPulse,
      speechIntensity,
      activeUtteranceKey,
      lastSpoken,
      speak,
      replay,
      stop,
      toggleMute,
      setRate,
      setLanguage,
    ]
  );

  return (
    <ChronosVoiceContext.Provider value={value}>
      {children}
    </ChronosVoiceContext.Provider>
  );
}

export function useChronosVoice(): ChronosVoiceContextValue {
  const ctx = useContext(ChronosVoiceContext);
  if (!ctx) {
    return {
      settings: { enabled: true, rate: 0.95, language: 'en' },
      isSupported: false,
      isSpeaking: false,
      speechPulse: 0,
      speechIntensity: 0,
      activeUtteranceKey: null,
      lastSpoken: null,
      speak: () => {},
      replay: () => {},
      stop: () => {},
      toggleMute: () => {},
      setRate: () => {},
      setLanguage: () => {},
    };
  }
  return ctx;
}
