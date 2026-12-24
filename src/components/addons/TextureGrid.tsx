import { TextureBar } from '@/components/addons/TextureBar';
import type { BarTexture } from '@/types/textures';

interface TextureGridProps {
  textures: BarTexture[];
  tint?: string;
}

export const TextureGrid = ({ textures, tint }: TextureGridProps) => (
  <ul className="grid card-grid-72 gap-x-6 gap-y-5">
    {textures.map(texture => (
      <li key={texture.file}>
        <TextureBar texture={texture} tint={tint} />
        <p className="mt-2 text-sm font-medium text-fg">
          {texture.name}
          {texture.note && <span className="ml-2 font-normal text-muted">{texture.note}</span>}
        </p>
      </li>
    ))}
  </ul>
);
