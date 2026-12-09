import React, { useState, useEffect } from 'react';

interface DishImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  focalPoint?: string;
  fit?: 'cover' | 'contain';
  priority?: boolean;
}

export const DishImage: React.FC<DishImageProps> = ({
  src,
  alt,
  className = '',
  imgClassName = '',
  focalPoint,
  fit = 'cover',
  priority = false,
}) => {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setErrored(false);
  }, [src]);

  return (
    <div
      className={`relative overflow-hidden bg-[var(--sand)] ${className}`}
    >
      {!loaded && !errored && (
        <div
          aria-hidden="true"
          className="skeleton-sand absolute inset-0 z-10"
        />
      )}

      {!errored ? (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
          style={{ objectPosition: focalPoint ?? 'center' }}
          className={`block h-full w-full ${
            fit === 'contain' ? 'object-contain' : 'object-cover'
          } transition-all duration-500 ${
            loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.02]'
          } ${imgClassName}`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[var(--sand)] p-4 text-center text-xs font-medium text-[var(--muted)]">
          {alt}
        </div>
      )}
    </div>
  );
};
