import { cookies } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { getInviteInfo } from '@/api/keiken';
import { AuthCard } from '@/components/auth/AuthCard';
import { AcceptInviteButton } from '@/components/keiken/AcceptInviteButton';
import { TOKEN_COOKIE } from '@/constants/authentication';
import { KEIKEN_ROUTE, LOGIN_ROUTE } from '@/constants/routes';

export const metadata = { title: 'Keiken invite' };

interface KeikenInvitePageProps {
  params: Promise<{ token: string }>;
}

const UNAVAILABLE = {
  accepted: 'This invite has already been used.',
  revoked: 'This invite was cancelled.',
  expired: 'This invite has expired. Ask for a new one.'
};

// Landing page for a one-time group invite (keiken spec FR-12); signed-out visitors sign in first and come back
export default async function KeikenInvitePage({ params }: KeikenInvitePageProps) {
  const { token } = await params;
  const cookieJar = await cookies();
  if (!cookieJar.get(TOKEN_COOKIE)?.value) {
    redirect(`${LOGIN_ROUTE}?from=${encodeURIComponent(`${KEIKEN_ROUTE}/invite/${token}`)}`);
  }

  const info = await getInviteInfo(token);
  const backLink = (
    <Link href={KEIKEN_ROUTE} className="font-medium text-link hover:underline">
      Go to Keiken
    </Link>
  );

  if (!info) {
    return (
      <AuthCard title="Invite not found" footer={backLink}>
        <p className="text-center text-sm text-muted">Check the link, or ask for a new invite.</p>
      </AuthCard>
    );
  }

  if (info.alreadyMember && info.experienceGroupId) {
    return (
      <AuthCard title={info.groupName} subtitle="You’re already in this group." footer={backLink}>
        <Link
          href={`${KEIKEN_ROUTE}/${info.experienceGroupId}`}
          className="block w-full rounded-lg bg-accent px-4 py-2.5 text-center text-sm font-semibold text-on-accent hover:bg-accent-hover"
        >
          Open {info.groupName}
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={`Join ${info.groupName}`}
      subtitle={`${info.inviterName} invited you to share this group on Keiken.`}
      footer={backLink}
    >
      {info.status === 'pending' ? (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-muted">
            You’ll both be able to log experiences, add to the wishlist and see everything in it.
          </p>
          <AcceptInviteButton token={token} />
        </div>
      ) : (
        <p className="text-center text-sm text-muted">{UNAVAILABLE[info.status]}</p>
      )}
    </AuthCard>
  );
}
