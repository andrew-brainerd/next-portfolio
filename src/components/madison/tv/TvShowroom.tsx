'use client';

import { useState } from 'react';

import { SeatingPanel } from '@/components/madison/tv/SeatingPanel';
import { TvBrandsTab } from '@/components/madison/tv/TvBrandsTab';
import { TvCompareTab } from '@/components/madison/tv/TvCompareTab';
import { TvPicksTab } from '@/components/madison/tv/TvPicksTab';
import { TvPriorities, TvShelfPicker } from '@/components/madison/tv/TvShelfPicker';
import { TvStage } from '@/components/madison/tv/TvStage';
import { TvStores } from '@/components/madison/tv/TvStores';
import { TvSyncBadges } from '@/components/madison/tv/TvSyncBadges';
import { TvProsCons } from '@/components/madison/tv/TvUI';
import {
  COUCH_FEET,
  DEFAULT_TV_SHOWROOM,
  MADISON_TVS,
  MAX_COMPARE,
  TV_PRICES_CHECKED,
  TV_STORAGE_KEY
} from '@/constants/madisonTv';
import { useLocalJson } from '@/hooks/useLocalJson';
import type { TvShowroomState } from '@/types/madisonTv';
import { clampPosition, lowestTv, roomScale } from '@/utils/madisonTv';

const TABS = [
  { key: 'room', label: 'In the room' },
  { key: 'picks', label: 'Top picks' },
  { key: 'compare', label: 'Compare' },
  { key: 'brands', label: 'Brands' }
] as const;

export const TvShowroom = () => {
  const [tab, setTab] = useState<(typeof TABS)[number]['key']>('room');
  const [saved, setSaved] = useLocalJson<Partial<TvShowroomState>>(TV_STORAGE_KEY);
  const state: TvShowroomState = {
    ...DEFAULT_TV_SHOWROOM,
    ...saved,
    weights: { ...DEFAULT_TV_SHOWROOM.weights, ...saved?.weights }
  };
  state.distance = Math.min(state.distance, COUCH_FEET.max);
  const tv = MADISON_TVS.find(({ id }) => id === state.tvId) ?? MADISON_TVS[0];
  const scale = roomScale(state.lowCeiling);
  const lowest = lowestTv(state, scale);
  const position = clampPosition(tv.size * scale, state.position, lowest);

  const update = (change: Partial<TvShowroomState>) => setSaved({ ...state, ...change });
  const show = (tvId: string) => {
    update({ tvId });
    setTab('room');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const toggleCompare = (id: string) =>
    update({
      compare: state.compare.includes(id)
        ? state.compare.filter(other => other !== id)
        : [...state.compare, id].slice(-MAX_COMPARE)
    });

  return (
    <>
      <div className="page-shell flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
        <div>
          <h1 className="font-oswald text-3xl text-fg sm:text-4xl">Madison TV</h1>
        </div>
        <div role="tablist" aria-label="View" className="flex rounded-full border border-line bg-surface p-1">
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              role="tab"
              id={`tv-tab-${key}`}
              aria-selected={tab === key}
              aria-controls="tv-panel"
              onClick={() => setTab(key)}
              className={`min-h-10 cursor-pointer rounded-full px-3 text-sm sm:px-4 font-medium transition-colors ${
                tab === key ? 'bg-accent text-on-accent' : 'text-muted hover:text-fg'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div id="tv-panel" role="tabpanel" aria-labelledby={`tv-tab-${tab}`}>
        {tab === 'room' && (
          <>
            <div className="lg:page-shell lg:grid lg:grid-cols-[minmax(0,1.8fr)_minmax(21rem,1fr)] lg:gap-6">
              <TvStage tv={tv} state={state} position={position} lowest={lowest} onChange={update} />
              <div className="relative">
                <TvShelfPicker state={state} onChange={update} onShow={show} onCompare={toggleCompare} />
              </div>
            </div>
            <div className="page-shell">
              <div className="pt-2 pb-8 lg:pt-6">
                <TvPriorities weights={state.weights} onChange={update} />
              </div>
              <section className="grid items-start gap-6 border-t border-line pt-8 lg:grid-cols-[2fr_3fr] lg:gap-10">
                <div>
                  <h2 className="mb-1 font-oswald text-3xl text-fg">
                    {tv.brand} {tv.model}
                  </h2>
                  <p className="mb-4 text-muted">
                    {tv.panel}, {tv.os}. HDMI 2.1: {tv.hdmi21}. Dolby Vision: {tv.dolbyVision.toLowerCase()}.
                  </p>
                  <TvSyncBadges tv={tv} className="mb-4" />
                  <TvStores tv={tv} />
                </div>
                <TvProsCons pros={tv.pros} cons={tv.cons} />
              </section>
              <SeatingPanel
                tv={tv}
                screenHeight={position.height / scale}
                distance={state.distance}
                onDistance={distance => update({ distance })}
              />
            </div>
          </>
        )}
        {tab !== 'room' && (
          <div className="page-shell py-4">
            {tab === 'picks' && <TvPicksTab state={state} onChange={update} onShow={show} />}
            {tab === 'compare' && <TvCompareTab state={state} onCompare={toggleCompare} />}
            {tab === 'brands' && <TvBrandsTab onShow={show} />}
          </div>
        )}
      </div>

      <footer className="page-shell my-10 flex flex-col gap-2 text-sm text-muted">
        <p>
          Costco and Best Buy prices were read on {TV_PRICES_CHECKED}, before tax, for the Madison area. Amazon prices
          come from third-party trackers on the dates shown, so they don’t count toward the best price or the ranking.
          They only fill a budget that has fewer than three store picks.
        </p>
        <p>
          The room is stitched from a tour video and squared up, with people and belongings cleared from the wall. Its
          scale assumes a 9-foot wall. If yours measures 8 feet, turn on 8-ft wall in Room options: every TV looks about
          11% bigger. The mount’s position is approximate and its weight rating is unknown.
        </p>
        <p>
          “From the couch” zooms to a 56° wide view from your seat, so sizes are right relative to each other and to the
          wall. How big it looks still depends on your screen. The dashed outline is the TV as it appeared in the video.
          It stood on a console in front of the wall, so it looks a little larger than it was. The TV stand is drawn
          from its listed size, 71.38″ wide, 26.57″ high and 18.7″ deep, and Eye level stops at its top. The computer is
          a HYTE Y70, 12.6″ wide, 18.5″ high and 18.5″ deep. The PlayStation is the original PS5, the largest one, lying
          flat.
        </p>
        <p>
          Frame widths and colors are matched by eye to store photos. The QM7K, M97L and U65 Pro borrow a sibling
          model’s frame. The glow and window reflections illustrate each panel type. They aren’t measurements.
        </p>
        <p>
          A FreeSync badge means AMD, the maker, a store or an independent test lists support. A G-SYNC badge means it
          worked in RTINGS’ testing: none of these TVs is certified by NVIDIA. Some results come from another size of
          the same model. No badge means not confirmed. AMD FreeSync is a trademark of Advanced Micro Devices, Inc. and
          G-SYNC is a trademark of NVIDIA Corporation. Neither company is connected with this page.
        </p>
      </footer>
    </>
  );
};
