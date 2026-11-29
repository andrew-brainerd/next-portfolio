import { LoginPanel } from 'components/LoginPanel';

interface LoginPageProps {
  searchParams: Promise<{ returnTo?: string; from?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const redirectRoute = params.returnTo || params.from || '/';

  return <LoginPanel redirectRoute={redirectRoute} />;
}
