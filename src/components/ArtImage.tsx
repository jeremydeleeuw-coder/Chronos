import { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface ArtImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ArtImage({ src, alt, className = '', fallbackTitle }: ArtImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-[#0d1936] to-indigo-950 text-cyan-300/80 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Sparkles className="w-8 h-8 mb-2 opacity-75" />
        {fallbackTitle && (
          <span className="text-xs font-medium tracking-wide text-slate-300 px-4 text-center">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
