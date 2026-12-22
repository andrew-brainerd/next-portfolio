import { LoginPanel } from 'components/LoginPanel';
import { safeRedirect } from '@/utils/steamSignIn';

type Param = string | string[] | undefined;

interface LoginPageProps {
  searchParams: Promise<{ returnTo?: Param; from?: Param }>;
}

const first = (value: Param) => (Array.isArray(value) ? value[0] : value);

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  return <LoginPanel redirectRoute={safeRedirect(first(params.returnTo) || first(params.from))} />;
}
