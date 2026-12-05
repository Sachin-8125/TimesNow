import { useState } from 'react';

const LOCAL_NOCTURNAL_FALLBACKS = [
  '/images/newsroom-night.png',
  '/images/dispatch-markets.png',
  '/images/dispatch-compute.png',
  '/images/dispatch-climate.png',
];

const SECTION_FALLBACK_MAP = {
  Business: '/images/dispatch-markets.png',
  Technology: '/images/dispatch-compute.png',
  Politics: '/images/dispatch-climate.png',
  Design: '/images/press-desk-night.png',
  Culture: '/images/press-desk-night.png',
};

function resolveFallbackImage(section, seed = '') {
  if (section && SECTION_FALLBACK_MAP[section]) {
    return SECTION_FALLBACK_MAP[section];
  }
  const text = String(seed || '');
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) % LOCAL_NOCTURNAL_FALLBACKS.length;
  }
  return LOCAL_NOCTURNAL_FALLBACKS[Math.abs(hash) % LOCAL_NOCTURNAL_FALLBACKS.length];
}

export function DispatchImage({
  src,
  alt,
  section,
  seed,
  className = '',
  loading = 'lazy',
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const fallbackSrc = resolveFallbackImage(section, seed || alt);
  const resolvedSrc = src && failedSrc !== src ? src : fallbackSrc;

  return (
    <img
      src={resolvedSrc}
      alt={alt || 'TimesNow Night Edition dispatch visual'}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => {
        if (resolvedSrc !== fallbackSrc) {
          setFailedSrc(src);
        }
      }}
      className={`object-[50%_20%] ${className}`}
    />
  );
}
