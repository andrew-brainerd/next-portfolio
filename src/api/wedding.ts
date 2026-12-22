import type {
  MessageSendOutcome,
  RsvpEditChannel,
  RsvpEditLinkOutcome,
  RsvpEditStartOutcome,
  RsvpLookupOutcome,
  QuizAnswers,
  QuizLeaderboard,
  QuizResult,
  QuizSubmitOutcome,
  WeddingRsvp,
  WeddingRsvpInput,
  WeddingRsvpMatch
} from '@/types/wedding';
import { brainerdApiBaseUrl } from '@/utils/brainerdApiUrl';

/**
 * Check a guest passcode against the stored one. Public endpoint, plain
 * unauthenticated fetch (guests have no accounts) — mirrors `submitRsvp`.
 * Used by the unlock route handler AND by the /wedding server page to
 * re-verify the cookie's code on every render.
 */
export const verifyWeddingPasscode = async (code: string): Promise<boolean> => {
  try {
    const response = await fetch(`${brainerdApiBaseUrl()}/wedding/unlock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code })
    });

    return response.ok;
  } catch (error) {
    console.error('Failed to verify wedding passcode', error);
    return false;
  }
};

/**
 * Create or update the guest's wedding RSVP (upsert by clientId). Public
 * endpoint — plain unauthenticated fetch, guests have no accounts (mirrors
 * the engagement-dinner `submitRsvp`).
 */
export const submitWeddingRsvp = async (input: WeddingRsvpInput): Promise<WeddingRsvp | undefined> => {
  try {
    const response = await fetch(`${brainerdApiBaseUrl()}/wedding/rsvp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input)
    });

    if (!response.ok) {
      console.error(`Failed to submit wedding RSVP: ${response.status}`);
      return undefined;
    }

    return (await response.json()) as WeddingRsvp;
  } catch (error) {
    console.error('Failed to submit wedding RSVP', error);
    return undefined;
  }
};

const brainerdApiUrl = (path: string) => `${brainerdApiBaseUrl()}${path}`;

/**
 * Submit the couple quiz. Public — plain fetch. The server scores it; 403 means closed.
 * `headers` carries the admin mock clock (see `weddingMockClock.ts`).
 */
export const submitWeddingQuiz = async (
  input: {
    clientId: string;
    name: string;
    answers: QuizAnswers;
  },
  headers: Record<string, string> = {}
): Promise<QuizSubmitOutcome> => {
  try {
    const response = await fetch(brainerdApiUrl('/wedding/quiz'), {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify(input)
    });

    if (response.status === 403) return { status: 'closed' };
    if (!response.ok) return { status: 'error' };
    return { status: 'ok', result: (await response.json()) as QuizResult };
  } catch (error) {
    console.error('Failed to submit wedding quiz', error);
    return { status: 'error' };
  }
};

/** Public leaderboard; empty with `visible: false` until the reveal. */
export const getWeddingQuizLeaderboard = async (
  clientId?: string,
  headers: Record<string, string> = {}
): Promise<QuizLeaderboard | undefined> => {
  try {
    const query = clientId ? `?clientId=${encodeURIComponent(clientId)}` : '';
    const response = await fetch(brainerdApiUrl(`/wedding/quiz/leaderboard${query}`), { cache: 'no-store', headers });
    return response.ok ? ((await response.json()) as QuizLeaderboard) : undefined;
  } catch (error) {
    console.error('Failed to fetch wedding quiz leaderboard', error);
    return undefined;
  }
};

/** Send the couple a private message. Public — plain fetch. */
export const sendWeddingMessage = async (input: {
  clientId: string;
  name: string;
  message: string;
  table?: string;
}): Promise<MessageSendOutcome> => {
  try {
    const response = await fetch(brainerdApiUrl('/wedding/messages'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input)
    });

    if (response.status === 403) return 'closed';
    return response.ok ? 'sent' : 'error';
  } catch (error) {
    console.error('Failed to send wedding message', error);
    return 'error';
  }
};

// Find-and-edit RSVP calls: public, plain fetch like submitWeddingRsvp. 403 means RSVPs have closed.
const rsvpFetch = (path: string, init?: RequestInit) =>
  fetch(brainerdApiUrl(`/wedding/rsvp${path}`), {
    ...init,
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store'
  });

/** Search RSVPs by name, email or US phone (3+ characters). */
export const lookupWeddingRsvps = async (query: string): Promise<RsvpLookupOutcome> => {
  try {
    const response = await rsvpFetch('/lookup', { method: 'POST', body: JSON.stringify({ query }) });
    if (response.status === 403) return { status: 'closed' };
    if (!response.ok) return { status: 'error' };
    return { status: 'ok', matches: (await response.json()) as WeddingRsvpMatch[] };
  } catch (error) {
    console.error('Failed to look up wedding RSVPs', error);
    return { status: 'error' };
  }
};

/**
 * Start editing a found RSVP: sends an edit link by email or text, or returns the RSVP directly
 * when it has neither. 400 means it has no contact for that channel.
 */
export const requestWeddingRsvpEdit = async (id: string, channel: RsvpEditChannel): Promise<RsvpEditStartOutcome> => {
  try {
    const response = await rsvpFetch(`/${encodeURIComponent(id)}/edit-link`, {
      method: 'POST',
      body: JSON.stringify({ channel })
    });
    if (response.status === 403) return { status: 'closed' };
    if (response.status === 404) return { status: 'missing' };
    if (response.status === 400) return { status: 'unavailable' };
    if (!response.ok) return { status: 'error' };
    const body = (await response.json()) as { channel?: RsvpEditChannel; maskedTo?: string; rsvp?: WeddingRsvp };
    if (body.rsvp) return { status: 'direct', rsvp: body.rsvp };
    return { status: 'sent', channel: body.channel ?? channel, maskedTo: body.maskedTo ?? '' };
  } catch (error) {
    console.error('Failed to start a wedding RSVP edit', error);
    return { status: 'error' };
  }
};

/** Open an emailed edit link: the RSVP plus the guest passcode that unlocks this device. */
export const openWeddingRsvpEditLink = async (token: string): Promise<RsvpEditLinkOutcome> => {
  try {
    const response = await rsvpFetch(`/edit/${encodeURIComponent(token)}`);
    if (response.status === 403) return { status: 'closed' };
    if (response.status === 404) return { status: 'missing' };
    if (!response.ok) return { status: 'error' };
    const { rsvp, code } = (await response.json()) as { rsvp: WeddingRsvp; code: string };
    return { status: 'ok', rsvp, code };
  } catch (error) {
    console.error('Failed to open a wedding RSVP edit link', error);
    return { status: 'error' };
  }
};
