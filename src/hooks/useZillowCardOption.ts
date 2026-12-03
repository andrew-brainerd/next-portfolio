'use client';

import { ZILLOW_CARD_OPTION_KEYS } from '@/constants/zillow';
import { useLocalJson } from '@/hooks/useLocalJson';
import type { ZillowCardOption } from '@/types/zillow';

/** Whether home cards show one of their optional parts; on unless turned off. Shared by every card and the toggles. */
export const useZillowCardOption = (option: ZillowCardOption): [boolean, (show: boolean) => void] => {
  const [stored, setStored] = useLocalJson<boolean>(ZILLOW_CARD_OPTION_KEYS[option]);
  return [stored ?? true, show => setStored(show ? undefined : false)];
};
