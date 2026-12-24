import Link from 'next/link';
import { cookies } from 'next/headers';

import { HomeSections } from 'components/HomeSections';
import { HomeWeather } from 'components/home/HomeWeather';
import { LazyUserMenu } from 'components/LazyUserMenu';
import { SectionsMenu } from 'components/SectionsMenu';
import { ThemeToggle } from 'components/ThemeToggle';
import { ModeSwitch } from 'components/win95/ModeSwitch';
import { Win95Home } from 'components/win95/apps/Win95Home';
import { TOKEN_COOKIE } from 'constants/authentication';
import { LOGIN_ROUTE } from 'constants/routes';

export default async function Home() {
  const cookieJar = await cookies();
  const isLoggedIn = !!cookieJar.get(TOKEN_COOKIE)?.value;

  return (
    <ModeSwitch
      win95={<Win95Home isLoggedIn={isLoggedIn} />}
      normal={
        <main className="relative min-h-screen flex flex-col">
          <div className="absolute right-4 top-4 z-20 flex items-center gap-3 sm:right-6 sm:top-6">
            <HomeWeather isLoggedIn={isLoggedIn} className="text-fg hover:text-link" />
            <ThemeToggle pathname="/" className="text-fg hover:text-link" />
            {isLoggedIn ? (
              <>
                <SectionsMenu isLoggedIn className="text-fg hover:text-link" />
                <LazyUserMenu />
              </>
            ) : (
              <Link
                href={LOGIN_ROUTE}
                className="rounded-full border border-line bg-surface/70 px-5 py-2 text-sm font-medium text-fg backdrop-blur-sm transition-colors hover:bg-surface-raised focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                Login
              </Link>
            )}
          </div>
          {/* Hero Section */}
          <header className="relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-40"></div>
            <div className="relative container mx-auto px-6 py-10 sm:py-14 text-center">
              <div>
                <h1 className="font-roboto font-bold tracking-tight text-3xl sm:text-4xl lg:text-5xl text-fg mb-3 drop-shadow-lg">
                  Andrew J. Brainerd
                </h1>
                <p className="text-link text-sm sm:text-base lg:text-lg font-light max-w-2xl mx-auto">
                  Software Engineer & Pretty Nice Guy
                </p>
              </div>
            </div>
          </header>

          <HomeSections isLoggedIn={isLoggedIn} />
        </main>
      }
    />
  );
}
