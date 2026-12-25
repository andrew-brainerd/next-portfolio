import { PHONE_PANEL } from '@/components/brain-trust/phoneStyles';

// Covers the answers once this player has locked in, so nobody can read the pick off their phone (TB-33).
interface PhoneLockedProps {
  title?: string;
  note?: string;
}

export const PhoneLocked = ({ title = 'Locked in!', note = 'Your answer is hidden. Watch the TV.' }: PhoneLockedProps) => (
  <div role="status" className={`flex flex-1 flex-col items-center justify-center gap-3 text-center short:gap-1 ${PHONE_PANEL}`}>
    <svg viewBox="0 0 96 96" aria-hidden className="size-24 short:size-14">
      <path d="M28 48V36a20 20 0 0 1 40 0v12" fill="none" strokeWidth="9" className="stroke-bt-gold" />
      <rect x="15" y="44" width="66" height="48" rx="12" className="fill-bt-gold" />
      <circle cx="48" cy="64" r="6.5" className="fill-bt-night" />
      <path d="M48 64v14" strokeWidth="6" strokeLinecap="round" className="stroke-bt-night" />
    </svg>
    <p className="font-oswald text-[clamp(2rem,10vw,3rem)] leading-none font-bold text-bt-cream">{title}</p>
    <p className="text-bt-mist">{note}</p>
  </div>
);
