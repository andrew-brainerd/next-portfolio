'use client';

import { ZILLOW_CARD_TAGS_KEY } from '@/constants/zillow';
import { useLocalJson } from '@/hooks/useLocalJson';

/** Whether home cards show their listing tags; on unless turned off. Shared by every card and the toggle. */
export const useZillowCardTags = (): [boolean, (show: boolean) => void] => {
  const [stored, setStored] = useLocalJson<boolean>(ZILLOW_CARD_TAGS_KEY);
  return [stored ?? true, show => setStored(show ? undefined : false)];
};
