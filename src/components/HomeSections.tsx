import { HomeLink } from '@/components/HomeLink';
import { HOME_SECTIONS } from '@/constants/homeLinks';
import { visibleSections } from '@/utils/home';

interface HomeSectionsProps {
  isLoggedIn: boolean;
}

// Room for one card and its gap; short sections share a row when both fit
const CARD_REM = 19;

export const HomeSections = ({ isLoggedIn }: HomeSectionsProps) => (
  <div className="flex-1 bg-gradient-to-b from-transparent to-surface/30 py-10">
    <div className="page-shell flex flex-wrap gap-x-10 gap-y-12">
      {visibleSections(HOME_SECTIONS, isLoggedIn).map(section => (
        <section
          key={section.id}
          aria-labelledby={`home-${section.id}`}
          className="min-w-0 motion-safe:animate-fade-in-up"
          style={{ flex: `${section.links.length} 1 min(100%, ${section.links.length * CARD_REM}rem)` }}
        >
          <h2
            id={`home-${section.id}`}
            className="mb-4 border-b border-line pb-3 text-xl font-bold text-link"
          >
            {section.label}
          </h2>
          <ul className="grid card-fit-72 gap-4">
            {section.links.map(link => (
              <li key={link.path}>
                <HomeLink {...link} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  </div>
);
