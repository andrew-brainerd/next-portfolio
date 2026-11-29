import { EB_Garamond, Oswald, Pacifico, Roboto_Mono } from 'next/font/google';
import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import { GoogleAnalytics } from '@next/third-parties/google';

import { ConsoleGreeting } from '@/components/ConsoleGreeting';
import { SiteChrome } from '@/components/SiteChrome';
import { ServiceWorkerRegister } from '@/components/ServiceWorkerRegister';
import ThemeProvider from '@/providers/ThemeProvider';
import { MuiThemeBridge } from '@/providers/MuiThemeBridge';
import { TOKEN_COOKIE, USER_COOKIE } from '@/constants/authentication';
import { cookieUid, isSteamOnlyUid } from '@/utils/steamOnly';
import { ACCENTS, ACCENT_NAMES, DEFAULT_ACCENT, THEME_PREFS_STORAGE_KEY } from '@/constants/accents';
import { THEME_EXEMPT_ROUTES } from '@/constants/themeRoutes';
import { VIEWPORT_THEME_COLOR } from '@/constants/themeColor';
import { buildAccentCss, buildThemeInitScript } from '@/utils/theme';
import 'styles/index.css';

const gaMeasurementId = process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID;

const accentCss = buildAccentCss(ACCENTS, DEFAULT_ACCENT);

const themeScript = buildThemeInitScript({
  storageKey: THEME_PREFS_STORAGE_KEY,
  accentNames: ACCENT_NAMES,
  defaultAccent: DEFAULT_ACCENT,
  exemptRoutes: THEME_EXEMPT_ROUTES
});

const oswald = Oswald({ subsets: ['latin'], display: 'swap', variable: '--font-oswald' });
const pacifico = Pacifico({ subsets: ['latin'], weight: '400', display: 'swap', variable: '--font-pacifico' });
const roboto = Roboto_Mono({ subsets: ['latin'], display: 'swap', variable: '--font-roboto' });
// Storybook serif (wedding guest book — spec §6 "serif display + readable body")
const garamond = EB_Garamond({ subsets: ['latin'], display: 'swap', variable: '--font-garamond' });

export const metadata: Metadata = {
  title: {
    default: 'Andrew Brainerd - Software Engineer',
    template: '%s | Andrew Brainerd'
  },
  description:
    'Personal portfolio and gaming stats for Andrew Brainerd, a software engineer specializing in web development.',
  keywords: ['Andrew Brainerd', 'Software Engineer', 'Web Developer', 'Portfolio', 'Gaming'],
  authors: [{ name: 'Andrew Brainerd', url: 'https://brainerd.dev' }],
  creator: 'Andrew Brainerd',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://brainerd.dev',
    siteName: 'Andrew Brainerd',
    title: 'Andrew Brainerd - Software Engineer',
    description:
      'Personal portfolio and gaming stats for Andrew Brainerd, a software engineer specializing in web development.'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Andrew Brainerd - Software Engineer',
    description:
      'Personal portfolio and gaming stats for Andrew Brainerd, a software engineer specializing in web development.'
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      'index': true,
      'follow': true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1
    }
  },
  appleWebApp: {
    capable: true,
    title: 'Andrew Brainerd',
    statusBarStyle: 'black-translucent'
  }
};

export const viewport: Viewport = {
  themeColor: VIEWPORT_THEME_COLOR,
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover'
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieJar = await cookies();
  const token = cookieJar.get(TOKEN_COOKIE)?.value;
  const isLoggedIn = !!token;
  const isSteamOnly = isLoggedIn && isSteamOnlyUid(cookieUid(cookieJar.get(USER_COOKIE)?.value));

  return (
    <html
      lang="en"
      data-color-mode="dark"
      data-accent={DEFAULT_ACCENT}
      className={`${roboto.variable} ${oswald.variable} ${pacifico.variable} ${garamond.variable}`}
      suppressHydrationWarning
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: accentCss }} />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="bg-canvas text-fg m-0 overflow-y-scroll">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-accent focus:text-on-accent focus:px-4 focus:py-2 focus:rounded"
        >
          Skip to main content
        </a>
        <ThemeProvider>
          <MuiThemeBridge>
            <SiteChrome isLoggedIn={isLoggedIn} isSteamOnly={isSteamOnly}>
              {children}
            </SiteChrome>
          </MuiThemeBridge>
        </ThemeProvider>
        <ServiceWorkerRegister />
        <ConsoleGreeting />
      </body>
      {gaMeasurementId && <GoogleAnalytics gaId={gaMeasurementId} />}
    </html>
  );
}
