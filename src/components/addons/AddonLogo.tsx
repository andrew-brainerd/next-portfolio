import Image from 'next/image';
import { addonMonogram } from '@/utils/addons';

interface AddonLogoProps {
  name: string;
  src?: string | null;
}

export const AddonLogo = ({ name, src }: AddonLogoProps) =>
  src ? (
    <Image src={src} alt="" width={64} height={64} className="h-16 w-16 shrink-0 rounded-xl object-cover" />
  ) : (
    <div
      className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-xl font-bold text-link"
      aria-hidden="true"
    >
      {addonMonogram(name)}
    </div>
  );
