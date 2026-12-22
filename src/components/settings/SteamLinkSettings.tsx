'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

import { getSteamLink, unlinkSteamAccount } from '@/api/steamLink';
import { Button } from 'components/Button';
import { SteamSignInButton } from 'components/SteamSignInButton';
import { GAME_NIGHTS_ROUTE, SETTINGS_ROUTE } from 'constants/routes';
import { useFirebaseUser } from 'hooks/useFirebaseUser';
import { isSteamOnlyUid } from 'utils/steamOnly';
import { STEAM_LINK_RESULT_KEY, steamLinkMessage, type SteamLinkOutcome } from 'utils/steamSignIn';

const LOAD_ERROR = 'Couldn’t check your Steam link. Try again in a moment.';
const UNLINK_ERROR = 'Couldn’t unlink Steam. Try again in a moment.';

type Notice = { text: string; ok: boolean } | null;

// The outcome the Steam callback left for this page, read once.
const takeLinkNotice = (): Notice => {
  try {
    const value = sessionStorage.getItem(STEAM_LINK_RESULT_KEY) as SteamLinkOutcome | null;
    sessionStorage.removeItem(STEAM_LINK_RESULT_KEY);
    return value ? { text: steamLinkMessage(value), ok: value === 'linked' } : null;
  } catch {
    return null;
  }
};

// Link Steam to an email or Google account (condensate spec AC-24.11). Steam-only accounts don't see it.
export const SteamLinkSettings = () => {
  const { user, ready } = useFirebaseUser();
  const show = ready && !!user && !isSteamOnlyUid(user.uid);
  const [steamId, setSteamId] = useState<string | null | undefined>(undefined);
  const [notice, setNotice] = useState<Notice>(takeLinkNotice);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!show) return;
    getSteamLink().then(id => {
      setSteamId(id);
      if (id === undefined) setNotice({ text: LOAD_ERROR, ok: false });
    });
  }, [show]);

  if (!show) return null;

  const unlink = async () => {
    setBusy(true);
    await unlinkSteamAccount().catch(() => undefined);
    const id = await getSteamLink();
    setSteamId(id);
    setNotice(id === null ? { text: 'Steam is unlinked.', ok: true } : { text: UNLINK_ERROR, ok: false });
    setConfirming(false);
    setBusy(false);
  };

  return (
    <section className="mb-10">
      <h2 className="mb-2 font-oswald text-2xl text-fg">Steam</h2>
      {steamId ? (
        <>
          <p className="mb-4 text-sm text-muted">
            Linked to Steam account <span className="font-mono text-fg">{steamId}</span>. Sign in with Steam signs in to
            this account. Your Condensate devices are below and your polls are in{' '}
            <Link href={GAME_NIGHTS_ROUTE} className="underline">
              Game nights
            </Link>
            .
          </p>
          {confirming ? (
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm text-muted">Unlinking signs out your Condensate devices.</p>
              <Button variant="danger" size="sm" onClick={unlink} disabled={busy}>
                {busy ? 'Unlinking…' : 'Unlink Steam'}
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setConfirming(false)} disabled={busy}>
                Cancel
              </Button>
            </div>
          ) : (
            <Button variant="secondary" size="sm" onClick={() => setConfirming(true)}>
              Unlink
            </Button>
          )}
        </>
      ) : (
        steamId === null && (
          <>
            <p className="mb-4 text-sm text-muted">
              Link your Steam account to use Condensate with this account. If you’ve already signed in with Steam, its
              Condensate devices move here.
            </p>
            <SteamSignInButton redirectRoute={SETTINGS_ROUTE} width={220} link />
          </>
        )
      )}
      {notice && <p className={`mt-3 text-sm ${notice.ok ? 'text-success' : 'text-danger'}`}>{notice.text}</p>}
    </section>
  );
};
