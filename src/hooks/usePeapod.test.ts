import { beforeEach, describe, expect, it, vi } from 'vitest';

import { isExpiring, useSpotifyAuth } from './usePeapod';

const inMinutes = (minutes: number) => new Date(Date.now() + minutes * 60_000).toISOString();

describe('Spotify token renewal', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ access_token: 'new', expires_in: 3600 }) });
  });

  it('treats a missing or nearly past time as expiring', () => {
    expect(isExpiring(null)).toBe(true);
    expect(isExpiring(inMinutes(1))).toBe(true);
    expect(isExpiring(inMinutes(30))).toBe(false);
  });

  it('keeps a token that still has time left', async () => {
    useSpotifyAuth.setState({ accessToken: 'old', expireTime: inMinutes(30) });
    expect(await useSpotifyAuth.getState().getFreshToken()).toBe('old');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('renews once for everyone who asks at the same time', async () => {
    useSpotifyAuth.setState({ accessToken: 'old', expireTime: inMinutes(1) });
    const { getFreshToken } = useSpotifyAuth.getState();
    expect(await Promise.all([getFreshToken(), getFreshToken()])).toEqual(['new', 'new']);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('carries on with the old token when renewing fails, without asking again straight away', async () => {
    fetchMock.mockResolvedValue({ ok: false });
    useSpotifyAuth.setState({ accessToken: 'old', expireTime: inMinutes(1) });
    const { getFreshToken } = useSpotifyAuth.getState();
    expect(await getFreshToken()).toBe('old');
    expect(await getFreshToken()).toBe('old');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
