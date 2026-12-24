import type { Metadata } from 'next';
import Link from 'next/link';
import { ProfessionTextures } from '@/components/addons/ProfessionTextures';
import { TextureBar } from '@/components/addons/TextureBar';
import { TextureGrid } from '@/components/addons/TextureGrid';
import { ADDONS_ROUTE, TRUE_TEXTURES_ROUTE } from '@/constants/routes';
import { BUFF_TEXTURES, GATHERING_TEXTURES, SPELL_TEXTURES, TRUE_TEXTURES_URL } from '@/constants/trueTextures';

const DESCRIPTION = 'Every cast bar and buff bar texture in True Textures, a WoW: Forever addon.';

export const metadata: Metadata = {
  title: 'True Textures',
  description: DESCRIPTION,
  alternates: { canonical: TRUE_TEXTURES_ROUTE },
  openGraph: {
    title: 'True Textures | Andrew Brainerd',
    description: DESCRIPTION,
    url: `https://brainerd.dev${TRUE_TEXTURES_ROUTE}`
  }
};

interface TextureSectionProps {
  id: string;
  title: string;
  intro?: string;
  children: React.ReactNode;
}

const TextureSection = ({ id, title, intro, children }: TextureSectionProps) => (
  <section className="py-8" aria-labelledby={id}>
    <h2 id={id} className="text-2xl font-bold text-link sm:text-3xl">
      {title}
    </h2>
    {intro && <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">{intro}</p>}
    <div className="mt-6">{children}</div>
  </section>
);

export default function TrueTexturesPage() {
  return (
    <main className="page-shell min-h-screen pb-16">
      <header className="py-10 sm:pt-14">
        <Link href={ADDONS_ROUTE} className="text-sm text-link hover:opacity-80">
          <span aria-hidden="true">←</span> WoW Addons
        </Link>
        <h1 className="mt-4 font-roboto text-3xl font-bold tracking-tight text-fg sm:text-4xl lg:text-5xl">
          True Textures
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-muted sm:text-base">
          Every texture in the addon. It gives your cast bar and tracked buff bars art that matches the spell, on top of
          True Colors.{' '}
          <a
            href={TRUE_TEXTURES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link underline hover:opacity-80"
          >
            Get it on CurseForge
          </a>
          .
        </p>
        <div className="mt-8 grid card-fit-96 gap-4">
          {SPELL_TEXTURES.slice(0, 3).map(texture => (
            <TextureBar key={texture.file} texture={texture} className="h-12 sm:h-16" />
          ))}
        </div>
      </header>

      <TextureSection id="spells-heading" title="Spells">
        <TextureGrid textures={SPELL_TEXTURES} />
      </TextureSection>
      <TextureSection
        id="buffs-heading"
        title="Buff bars"
        intro="Tracked buffs use their spell's art, so Ice Barrier gets the ice. Physical defensives get a plate of their own."
      >
        {BUFF_TEXTURES.map(texture => (
          <div key={texture.file} className="max-w-5xl">
            <TextureBar texture={texture} className="h-12" />
            <p className="mt-2 text-sm font-medium text-fg">
              {texture.name}
              <span className="ml-2 font-normal text-muted">{texture.note}</span>
            </p>
          </div>
        ))}
      </TextureSection>
      <TextureSection
        id="professions-heading"
        title="Professions"
        intro="Tinted by the quality of the item you're making."
      >
        <ProfessionTextures />
      </TextureSection>
      <TextureSection id="gathering-heading" title="Gathering and quest pickups">
        <TextureGrid textures={GATHERING_TEXTURES} />
      </TextureSection>
    </main>
  );
}
