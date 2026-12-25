import { THEME_TILE } from '@/components/brain-trust/choiceStyles';
import type { BrainTrustQuestion } from '@/types/brainTrust';

interface PhoneThemeProps {
  theme: NonNullable<BrainTrustQuestion['theme']>;
  round: number;
  rounds: number;
}

export const PhoneTheme = ({ theme, round, rounds }: PhoneThemeProps) => (
  <div className={`mb-3 w-full rounded-3xl p-6 short:p-4 ${THEME_TILE[theme.id]}`}>
    <p className="font-oswald text-xs font-bold tracking-[0.2em] uppercase">
      Round {round + 1} of {rounds}
    </p>
    <p className="mt-2 font-oswald text-[clamp(2rem,10vw,3.5rem)] leading-tight font-bold">{theme.name}</p>
    <p className="mt-1 text-lg">{theme.rule}</p>
  </div>
);
