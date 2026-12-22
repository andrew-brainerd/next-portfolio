import type { RsvpGuestBook, Rsvp, RsvpInput } from '@/types/rsvp';
import { brainerdApiBaseUrl } from '@/utils/brainerdApiUrl';

const BASE_URL = brainerdApiBaseUrl();

/**
 * Create or update the guest's RSVP (upsert by clientId). Public endpoint —
 * plain unauthenticated fetch, guests have no accounts.
 */
export const submitRsvp = async (input: RsvpInput): Promise<Rsvp | undefined> => {
  try {
    const response = await fetch(`${BASE_URL}/rsvp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input)
    });

    if (!response.ok) {
      console.error(`Failed to submit RSVP: ${response.status}`);
      return undefined;
    }

    return (await response.json()) as Rsvp;
  } catch (error) {
    console.error('Failed to submit RSVP', error);
    return undefined;
  }
};

/**
 * Public guest book: Going guests only, plus the total headcount.
 */
export const getGuestBook = async (): Promise<RsvpGuestBook | undefined> => {
  try {
    const response = await fetch(`${BASE_URL}/rsvp/list`);

    if (!response.ok) {
      console.error(`Failed to fetch guest book: ${response.status}`);
      return undefined;
    }

    return (await response.json()) as RsvpGuestBook;
  } catch (error) {
    console.error('Failed to fetch guest book', error);
    return undefined;
  }
};
