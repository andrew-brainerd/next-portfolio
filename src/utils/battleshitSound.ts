import { BATTLESHIT_MUSIC, BATTLESHIT_SOUNDS } from '@/constants/battleshit';
import type { BattleshitEvent, BattleshitSoundId } from '@/types/battleshit';

const MUSIC_VOLUME = 0.25;
const EFFECT_VOLUME = 0.7;
// Lets the plop or flush land before the captain talks over it
const VOICE_DELAY_MS = 700;

// The last event of a shot decides its sounds, so a winning hit doesn't also play the hit and the flush.
const EVENT_SOUNDS: Record<BattleshitEvent, { effect: BattleshitSoundId; voice?: BattleshitSoundId }> = {
  miss: { effect: 'miss' },
  hit: { effect: 'hit' },
  sunk: { effect: 'sink', voice: 'voiceSunk' },
  low: { effect: 'miss', voice: 'voiceLow' },
  won: { effect: 'win', voice: 'voiceWin' },
  lost: { effect: 'lose', voice: 'voiceLose' }
};

let muted = false;
let music: HTMLAudioElement | null = null;
let voiceTimer: ReturnType<typeof setTimeout> | undefined;
const playing = new Set<HTMLAudioElement>();

const play = (id: BattleshitSoundId) => {
  const takes = BATTLESHIT_SOUNDS[id];
  if (muted || takes.length === 0) return;
  const audio = new Audio(takes[Math.floor(Math.random() * takes.length)]);
  audio.volume = EFFECT_VOLUME;
  playing.add(audio);
  audio.onended = () => playing.delete(audio);
  audio.play().catch(() => playing.delete(audio));
};

const playVoice = (id: BattleshitSoundId) => {
  clearTimeout(voiceTimer);
  voiceTimer = setTimeout(() => play(id), VOICE_DELAY_MS);
};

// Browsers only allow audio to start from a user gesture, so call this from a click.
export const startBattleshitAudio = () => {
  if (BATTLESHIT_MUSIC && !music) {
    music = new Audio(BATTLESHIT_MUSIC);
    music.loop = true;
    music.volume = MUSIC_VOLUME;
  }
  if (!muted) music?.play().catch(() => {});
  playVoice('voiceStart');
};

export const playBattleshitEvents = (events: BattleshitEvent[]) => {
  const last = events.at(-1);
  if (!last) return;
  const { effect, voice } = EVENT_SOUNDS[last];
  play(effect);
  if (voice) playVoice(voice);
};

const silence = () => {
  clearTimeout(voiceTimer);
  playing.forEach(audio => audio.pause());
  playing.clear();
  music?.pause();
};

export const setBattleshitMuted = (next: boolean) => {
  muted = next;
  if (muted) silence();
  else music?.play().catch(() => {});
};

export const stopBattleshitAudio = () => {
  silence();
  music = null;
};
