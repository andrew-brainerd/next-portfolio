import { useCallback, useRef, useState } from 'react';

import { askGoogleAboutProperty } from '@/api/zillow';
import type { GoogleAsk, ZillowProperty } from '@/types/zillow';

/** One live Google question at a time; closing or asking again drops a late answer. */
export const useGoogleAsk = () => {
  const [googleAsk, setGoogleAsk] = useState<GoogleAsk | null>(null);
  const askId = useRef(0);

  const askGoogle = useCallback(async (property: ZillowProperty) => {
    const id = ++askId.current;
    setGoogleAsk({ property });
    const result = await askGoogleAboutProperty(property.id).catch(() => null);
    if (id !== askId.current) return;
    setGoogleAsk(
      result?.ok
        ? { property, answer: result.data }
        : { property, error: result?.message ?? 'Couldn’t get an answer from Google. Try again.' }
    );
  }, []);

  const closeGoogle = useCallback(() => {
    askId.current++;
    setGoogleAsk(null);
  }, []);

  return { googleAsk, askGoogle, closeGoogle };
};
