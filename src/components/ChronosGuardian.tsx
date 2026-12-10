import { ReactNode, useEffect, useId, useRef, useState } from 'react';
import { Gauge, Globe, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useChronosVoice } from '../context/ChronosVoiceContext';
import { CHRONOS_SPEED_OPTIONS } from '../services/chronosVoiceEngine';
import { chronosRendererPool } from '../three/chronosRendererPool';
import type { ChronosRigPoseInput } from '../three/chronosRig';
import {
  ChronosAnimationState,
  ChronosMood,
  ChronosSpeakOptions,
  ChronosSpeechContext,
} from '../types/chronosVoice';

export const CHRONOS_PORTRAIT_SRC =
  '/src/assets/images/chronos_guardian_portrait_1796905047059.jpg';

export const CHRONOS_ARENA_SRC =
  '/src/assets/images/chronos_guardian_arena_1796905046147.jpg';

export type { ChronosAnimationState, ChronosMood };

interface ChronosAvatarProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  mood?: ChronosMood;
  state?: ChronosAnimationState;
  speaking?: boolean;
  utteranceKey?: string;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<ChronosAvatarProps['size']>, string> = {
  sm: 'w-12 h-14 rounded-xl',
  md: 'w-20 h-24 sm:w-24 sm:h-28 rounded-xl',
  lg: 'w-24 h-28 sm:w-28 sm:h-32 rounded-2xl',
  xl: 'w-32 h-40 sm:w-36 sm:h-44 rounded-2xl',
};

const FRAME_ACCENTS: Record<ChronosAnimationState, string> = {
  idle: 'border-cyan-400/50 shadow-[0_0_24px_rgba(56,189,248,0.28),0_0_40px_rgba(139,92,246,0.18)]',
  speaking:
    'border-cyan-300/85 shadow-[0_0_32px_rgba(34,211,238,0.52),0_0_48px_rgba(59,130,246,0.34)]',
  thinking:
    'border-blue-400/80 shadow-[0_0_28px_rgba(59,130,246,0.45),0_0_44px_rgba(139,92,246,0.32)]',
  happy:
    'border-cyan-300/90 shadow-[0_0_38px_rgba(34,211,238,0.55),0_0_58px_rgba(59,130,246,0.38)]',
  warning:
    'border-violet-400/85 shadow-[0_0_32px_rgba(168,85,247,0.5),0_0_44px_rgba(56,189,248,0.3)]',
};

function resolveAnimationState(
  mood: ChronosMood,
  explicitState?: ChronosAnimationState,
  isVoiceSpeaking?: boolean
): ChronosAnimationState {
  if (isVoiceSpeaking) return 'speaking';
  if (explicitState) return explicitState;
  if (mood === 'warning') return 'warning';
  if (mood === 'approval' || mood === 'victory') return 'happy';
  return 'idle';
}

export function ChronosAvatar({
  size = 'md',
  mood = 'neutral',
  state,
  speaking,
  utteranceKey,
  className = '',
}: ChronosAvatarProps) {
  const uid = useId();
  const voice = useChronosVoice();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglReady, setWebglReady] = useState(true);

  const matchesActiveSpeech = Boolean(
    voice.isSpeaking &&
      (!utteranceKey ||
        !voice.activeUtteranceKey ||
        voice.activeUtteranceKey === utteranceKey)
  );
  const isActivelySpeaking =
    typeof speaking === 'boolean' ? speaking : matchesActiveSpeech;

  const animState = resolveAnimationState(mood, state, isActivelySpeaking);
  const trackPointer = size !== 'sm';

  const poseRef = useRef<ChronosRigPoseInput>({
    animState,
    mood,
    speechIntensity: voice.speechIntensity,
    speechPulse: voice.speechPulse,
    pointerX: 0,
    pointerY: 0,
  });

  poseRef.current.animState = animState;
  poseRef.current.mood = mood;
  poseRef.current.speechIntensity = voice.speechIntensity;
  poseRef.current.speechPulse = voice.speechPulse;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ok = chronosRendererPool.register(
      uid,
      canvas,
      poseRef.current,
      trackPointer
    );
    if (!ok) {
      setWebglReady(false);
    }
    return () => {
      chronosRendererPool.unregister(uid);
    };
  }, [uid, trackPointer]);

  useEffect(() => {
    chronosRendererPool.update(uid, poseRef.current, trackPointer);
  }, [
    uid,
    trackPointer,
    animState,
    mood,
    voice.speechIntensity,
    voice.speechPulse,
  ]);

  return (
    <div
      data-chronos-state={animState}
      className={`relative shrink-0 select-none ${
        size === 'xl' || size === 'lg' ? 'animate-chronos-float' : ''
      } ${className}`}
    >
      {/* Subtle purple & electric-blue guardian aura */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-1.5 rounded-2xl blur-md transition-opacity duration-300 ${
          animState === 'warning'
            ? 'bg-gradient-to-tr from-violet-600/55 via-blue-500/35 to-cyan-400/40'
            : animState === 'happy'
            ? 'bg-gradient-to-tr from-cyan-400/60 via-blue-500/45 to-violet-500/45'
            : animState === 'thinking'
            ? 'bg-gradient-to-tr from-blue-600/50 via-cyan-400/35 to-violet-500/45'
            : 'bg-gradient-to-tr from-blue-600/35 via-violet-500/30 to-cyan-400/40'
        }`}
      />

      {/* 3D WebGL Armored Guardian Viewport */}
      <div
        className={`relative overflow-hidden border bg-[#050917] transition-shadow duration-300 ${SIZE_CLASSES[size]} ${FRAME_ACCENTS[animState]}`}
      >
        {webglReady ? (
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={`CHRONOS, Guardian of Time (${animState})`}
            className="w-full h-full block"
          />
        ) : (
          <img
            src={CHRONOS_PORTRAIT_SRC}
            alt={`CHRONOS, Guardian of Time (${animState})`}
            className="w-full h-full object-cover object-top block"
          />
        )}

        {/* Subtle metallic edge vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040712]/40 via-transparent to-cyan-300/10"
        />
      </div>
    </div>
  );
}

interface ChronosInlineVoiceControlsProps {
  speechText?: string;
  frSpeechText?: string;
  speechContext?: ChronosSpeechContext;
  utteranceKey?: string;
  mood?: ChronosMood;
  compact?: boolean;
}

export function ChronosInlineVoiceControls({
  speechText,
  frSpeechText,
  speechContext = 'manual',
  utteranceKey,
  mood = 'neutral',
  compact = false,
}: ChronosInlineVoiceControlsProps) {
  const voice = useChronosVoice();

  if (!voice.isSupported) return null;

  const isThisSpeaking =
    voice.isSpeaking &&
    (!utteranceKey ||
      !voice.activeUtteranceKey ||
      voice.activeUtteranceKey === utteranceKey);

  const cycleSpeed = () => {
    const idx = CHRONOS_SPEED_OPTIONS.findIndex(
      (opt) => Math.abs(opt.value - voice.settings.rate) < 0.03
    );
    const next =
      CHRONOS_SPEED_OPTIONS[(idx + 1) % CHRONOS_SPEED_OPTIONS.length];
    voice.setRate(next.value);
  };

  const currentSpeedLabel =
    CHRONOS_SPEED_OPTIONS.find(
      (opt) => Math.abs(opt.value - voice.settings.rate) < 0.03
    )?.label ?? `${voice.settings.rate}x`;

  const handleReplay = () => {
    const payload: ChronosSpeakOptions | undefined = speechText
      ? {
          text: speechText,
          frText: frSpeechText,
          context: speechContext,
          utteranceKey,
          postMood: mood,
        }
      : undefined;
    voice.replay(payload);
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {isThisSpeaking && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-400/35 text-[11px] font-mono text-cyan-200">
          <Volume2 className="w-3 h-3 text-cyan-300" />
          <span>Speaking</span>
        </span>
      )}

      {(speechText || voice.lastSpoken) && (
        <button
          type="button"
          onClick={handleReplay}
          title="Replay CHRONOS dialogue"
          aria-label="Replay CHRONOS dialogue"
          className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-cyan-400/30 bg-slate-900/80 text-[11px] font-mono text-cyan-200 hover:border-cyan-300 hover:text-white transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          {!compact && <span>Replay</span>}
        </button>
      )}

      <button
        type="button"
        onClick={voice.toggleMute}
        title={
          voice.settings.enabled
            ? 'Mute CHRONOS voice'
            : 'Unmute CHRONOS voice'
        }
        aria-label={
          voice.settings.enabled
            ? 'Mute CHRONOS voice'
            : 'Unmute CHRONOS voice'
        }
        className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-mono transition-colors cursor-pointer ${
          voice.settings.enabled
            ? 'border-cyan-400/30 bg-slate-900/80 text-cyan-200 hover:border-cyan-300'
            : 'border-slate-700 bg-slate-900/80 text-slate-400 hover:text-slate-200'
        }`}
      >
        {voice.settings.enabled ? (
          <Volume2 className="w-3 h-3 text-cyan-300" />
        ) : (
          <VolumeX className="w-3 h-3 text-slate-400" />
        )}
        {!compact && <span>{voice.settings.enabled ? 'Voice' : 'Muted'}</span>}
      </button>

      {!compact && (
        <>
          <button
            type="button"
            onClick={cycleSpeed}
            title="Adjust CHRONOS voice speed"
            aria-label={`Voice speed ${currentSpeedLabel}. Click to change.`}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-700/90 bg-slate-900/80 text-[11px] font-mono text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors cursor-pointer"
          >
            <Gauge className="w-3 h-3 text-blue-300" />
            <span>{currentSpeedLabel}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              voice.setLanguage(
                voice.settings.language === 'en' ? 'fr' : 'en'
              )
            }
            title="Switch CHRONOS voice language (English / French)"
            aria-label={`CHRONOS voice language ${
              voice.settings.language === 'en' ? 'English' : 'French'
            }. Click to switch.`}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-violet-400/35 bg-slate-900/80 text-[11px] font-mono text-violet-200 hover:border-violet-300 hover:text-white transition-colors cursor-pointer"
          >
            <Globe className="w-3 h-3 text-violet-300" />
            <span>{voice.settings.language.toUpperCase()}</span>
          </button>
        </>
      )}
    </div>
  );
}

interface ChronosTransmissionPanelProps {
  label?: string;
  message: ReactNode;
  speechText?: string;
  frSpeechText?: string;
  speechContext?: ChronosSpeechContext;
  utteranceKey?: string;
  mood?: ChronosMood;
  state?: ChronosAnimationState;
  avatarSize?: 'sm' | 'md' | 'lg';
  showVoiceControls?: boolean;
  className?: string;
}

export function ChronosTransmissionPanel({
  label = 'CHRONOS · Guardian of Time',
  message,
  speechText,
  frSpeechText,
  speechContext = 'manual',
  utteranceKey,
  mood = 'neutral',
  state,
  avatarSize = 'md',
  showVoiceControls = true,
  className = '',
}: ChronosTransmissionPanelProps) {
  const plainText =
    speechText ?? (typeof message === 'string' ? message : undefined);

  const borderClass =
    mood === 'warning'
      ? 'border-violet-400/45 bg-gradient-to-r from-[#090f24]/95 via-[#0f1530]/90 to-[#1a1033]/85'
      : mood === 'approval' || mood === 'victory'
      ? 'border-cyan-400/45 bg-gradient-to-r from-[#071124]/95 via-[#0b1830]/90 to-[#121633]/85'
      : 'border-blue-400/35 bg-gradient-to-r from-[#080f22]/95 via-[#0b132a]/90 to-[#15112c]/85';

  return (
    <div
      className={`rounded-xl border p-4 sm:p-5 flex items-start gap-4 ${borderClass} ${className}`}
    >
      <ChronosAvatar
        size={avatarSize}
        mood={mood}
        state={state}
        utteranceKey={utteranceKey}
      />
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-cyan-300">
          <span className="font-semibold tracking-wide text-slate-200">
            {label}
          </span>
          {showVoiceControls && (
            <ChronosInlineVoiceControls
              speechText={plainText}
              frSpeechText={frSpeechText}
              speechContext={speechContext}
              utteranceKey={utteranceKey}
              mood={mood}
            />
          )}
        </div>
        <div className="text-sm sm:text-base text-slate-100 leading-relaxed">
          {message}
        </div>
      </div>
    </div>
  );
}
