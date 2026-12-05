'use client';

import { useEffect, useState } from 'react';

import { brainTrustQrSvg } from '@/api/brainTrust';

interface QrCodeProps {
  url: string;
  className?: string;
}

export const QrCode = ({ url, className = '' }: QrCodeProps) => {
  const [svg, setSvg] = useState<string>();

  useEffect(() => {
    let cancelled = false;
    void brainTrustQrSvg(url).then(result => {
      if (!cancelled) setSvg(result);
    });
    return () => {
      cancelled = true;
    };
  }, [url]);

  return (
    <div
      role="img"
      aria-label={`QR code for ${url}`}
      className={`bg-bt-cream [&>svg]:size-full ${className}`}
      // The QR library's own SVG output, generated server-side from our URL.
      dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
    />
  );
};
