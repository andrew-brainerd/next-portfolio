// Shared look for the phone controller, matching the setup screen's panels and buttons.
export const PHONE_PANEL =
  'rounded-3xl border-2 border-bt-line/60 bg-bt-navy/80 p-4 shadow-[0_0_20px_color-mix(in_srgb,var(--color-bt-line)_15%,transparent)] backdrop-blur short:rounded-2xl short:p-3';
export const PHONE_LABEL = 'font-oswald text-xs font-bold tracking-[0.2em] text-bt-gold uppercase';
export const GOLD_BUTTON =
  'min-h-14 w-full cursor-pointer rounded-full bg-bt-gold px-6 font-oswald text-2xl font-bold text-bt-night shadow-[0_0_24px_color-mix(in_srgb,var(--color-bt-gold)_50%,transparent)] transition active:scale-95 disabled:cursor-default disabled:opacity-40 disabled:shadow-none short:min-h-12 short:text-xl';
export const SMALL_BUTTON =
  'min-h-11 min-w-11 cursor-pointer rounded-full border-2 border-bt-line/40 px-4 font-oswald text-sm font-bold text-bt-mist hover:text-bt-cream disabled:cursor-default disabled:opacity-40';
// Prompt text scales with the phone's width, inside readable bounds.
export const PROMPT_TEXT = 'text-[clamp(1.05rem,4.8vw,1.5rem)] leading-snug font-semibold';

export const PHONE_INPUT =
  'w-full rounded-2xl border-2 border-bt-line/30 bg-bt-night/70 px-4 py-3 text-lg text-bt-cream placeholder:text-bt-mist/60 focus:border-bt-gold focus:outline-none';
