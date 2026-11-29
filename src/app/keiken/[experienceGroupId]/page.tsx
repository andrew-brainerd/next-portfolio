import { cookies } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { getExperienceGroup, getExperiences, getGroupMembers } from '@/api/keiken';
import { ExperienceBoard } from '@/components/keiken/ExperienceBoard';
import { TOKEN_COOKIE, USER_COOKIE } from '@/constants/authentication';
import { KEIKEN_ROUTE, LOGIN_ROUTE } from '@/constants/routes';
import { cookieUid } from '@/utils/steamOnly';

interface ExperienceGroupPageProps {
  params: Promise<{ experienceGroupId: string }>;
}

export default async function ExperienceGroupPage({ params }: ExperienceGroupPageProps) {
  const { experienceGroupId } = await params;
  const cookieJar = await cookies();
  if (!cookieJar.get(TOKEN_COOKIE)?.value) {
    redirect(`${LOGIN_ROUTE}?from=${encodeURIComponent(`${KEIKEN_ROUTE}/${experienceGroupId}`)}`);
  }
  const uid = cookieUid(cookieJar.get(USER_COOKIE)?.value);

  const [group, experiences, members] = await Promise.all([
    getExperienceGroup(experienceGroupId),
    getExperiences(experienceGroupId),
    getGroupMembers(experienceGroupId)
  ]);

  if (!group) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <Link href={KEIKEN_ROUTE} className="text-sm text-muted hover:text-fg">
          ← Keiken
        </Link>
        <p className="mt-4 text-xl text-fg">This group doesn’t exist, or it isn’t shared with you.</p>
      </div>
    );
  }

  return <ExperienceBoard group={group} experiences={experiences ?? []} members={members ?? []} uid={uid} />;
}
