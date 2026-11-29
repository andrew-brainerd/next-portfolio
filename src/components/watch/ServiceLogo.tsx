import type { StreamingServiceRef } from 'types/watch';

interface ServiceLogoProps {
  service: StreamingServiceRef;
  size?: 'sm' | 'md';
}

// Brand logos are drawn for light backgrounds, so they sit on a white chip in both color modes
export const ServiceLogo = ({ service, size = 'sm' }: ServiceLogoProps) => {
  const box = size === 'sm' ? 'h-6 w-6 p-0.5' : 'h-9 w-9 p-1';
  return service.imageUrl ? (
    <span
      className={`flex shrink-0 items-center justify-center rounded-md bg-white shadow ${box}`}
      title={service.name}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={service.imageUrl} alt={service.name} className="max-h-full max-w-full object-contain" />
    </span>
  ) : (
    <span
      className={`flex shrink-0 items-center justify-center rounded-md bg-white text-[10px] font-bold text-black shadow ${box}`}
      title={service.name}
    >
      {service.name.charAt(0)}
    </span>
  );
};
