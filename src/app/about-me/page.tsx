import type { Metadata } from 'next';

import { HeadPortrait } from '@/components/about/HeadPortrait';
import { HomeLink } from '@/components/HomeLink';
import { HOME_SECTIONS } from '@/constants/homeLinks';

const description = 'Andrew Brainerd, software engineer and pretty nice guy, in animated 3D.';

export const metadata: Metadata = {
  title: 'About Me',
  description,
  alternates: { canonical: '/about-me' },
  openGraph: {
    title: 'About Me | Andrew Brainerd',
    description,
    url: 'https://brainerd.dev/about-me'
  }
};

const workLinks = HOME_SECTIONS.find(section => section.id === 'work')?.links ?? [];

export default function AboutMePage() {
  return (
    <main className="min-h-screen">
      <header className="container mx-auto max-w-5xl px-6 pt-6 pb-10 text-center">
        <HeadPortrait />
        <h1 className="mb-3 font-roboto text-3xl font-bold tracking-tight text-fg drop-shadow-lg sm:text-4xl lg:text-5xl">
          Andrew J. Brainerd
        </h1>
        <p className="text-sm font-light text-link sm:text-base lg:text-lg">Software Engineer & Pretty Nice Guy</p>
      </header>

      <section className="px-6 pb-12" aria-label="Find me online">
        <ul className="mx-auto grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workLinks.map(link => (
            <li key={link.path}>
              <HomeLink {...link} />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
