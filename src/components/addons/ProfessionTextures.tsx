'use client';

import { useState } from 'react';
import clsx from 'clsx';
import { TextureGrid } from '@/components/addons/TextureGrid';
import { ITEM_QUALITIES, PROFESSION_TEXTURES } from '@/constants/trueTextures';

export const ProfessionTextures = () => {
  const [quality, setQuality] = useState(ITEM_QUALITIES[1]);

  return (
    <>
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Item quality">
        {ITEM_QUALITIES.map(option => (
          <button
            key={option.name}
            type="button"
            aria-pressed={option.name === quality.name}
            onClick={() => setQuality(option)}
            className={clsx(
              'flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-4 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-focus',
              option.name === quality.name
                ? 'border-accent bg-accent-soft text-link'
                : 'border-line bg-surface text-muted hover:bg-surface-raised'
            )}
          >
            <span
              className="h-3 w-3 rounded-full border border-line"
              style={{ backgroundColor: option.color }}
              aria-hidden="true"
            />
            {option.name}
          </button>
        ))}
      </div>
      <TextureGrid textures={PROFESSION_TEXTURES} tint={quality.color} />
    </>
  );
};
