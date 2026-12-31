import { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({ src, alt, className = '', fallbackTitle }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#1d1738] via-[#131129] to-[#2e1a2e] text-center p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          className="w-8 h-8 text-[#e6a9a1]/70 mb-2"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          aria-hidden="true"
        >
          <path d="M12 20.5s-7-4.5-9.2-8.8C1.2 8.6 3.1 5 6.8 5c2.1 0 3.6 1.2 5.2 2.9C13.6 6.2 15.1 5 17.2 5c3.7 0 5.6 3.6 4 6.7C19 16 12 20.5 12 20.5Z" />
        </svg>
        <span className="font-display italic text-base text-[#f6ced6]/85">
          {fallbackTitle || alt}
        </span>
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
