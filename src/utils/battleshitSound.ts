import { BATTLESHIT_MUSIC, BATTLESHIT_SOUNDS } from '@/constants/battleshit';
import type { BattleshitEvent, BattleshitSoundId } from '@/types/battleshit';

// Evens out how loud each file was recorded. Set through Web Audio because iOS ignores HTMLAudioElement.volume.
const GAINS: Record<BattleshitSoundId, number> = {
  miss: 2.2,
  hit: 1.9,
  sink: 3.5,
  win: 0.6,
  voiceStart: 0.7,
  voiceSunk: 0.7,
  voiceLow: 0.7,
  voiceWin: 0.7,
  voiceLose: 0.7
};
const MUSIC_GAIN = 0.18;
// Headroom so an effect, a voice line and the music together don't clip
const MASTER_GAIN = 0.75;

const VOICE_DELAY_MS = 700;
const WIN_VOICE_DELAY_MS = 3000;

interface EventSounds {
  effect: BattleshitSoundId;
  voice?: BattleshitSoundId;
  voiceDelayMs?: number;
}

// The last event of a shot decides its sounds, so a winning hit doesn't also play the hit and the flush.
const EVENT_SOUNDS: Record<BattleshitEvent, EventSounds> = {
  miss: { effect: 'miss' },
  hit: { effect: 'hit' },
  sunk: { effect: 'sink', voice: 'voiceSunk' },
  low: { effect: 'miss', voice: 'voiceLow' },
  won: { effect: 'win', voice: 'voiceWin', voiceDelayMs: WIN_VOICE_DELAY_MS },
  lost: { effect: 'miss', voice: 'voiceLose' }
};

interface Player {
  ctx: AudioContext;
  master: GainNode;
  buffers: Map<string, Promise<AudioBuffer>>;
}

let muted = false;
let player: Player | null = null;
let voiceTimer: ReturnType<typeof setTimeout> | undefined;
let voiceSource: AudioBufferSourceNode | null = null;

const load = ({ ctx, buffers }: Player, src: string) => {
  let buffer = buffers.get(src);
  if (!buffer) {
    buffer = fetch(src)
      .then(response => response.arrayBuffer())
      .then(data => ctx.decodeAudioData(data));
    buffers.set(src, buffer);
  }
  return buffer;
};

// Resolves to null when the file can't load or the player was closed meanwhile; the game then just stays quiet.
const createSource = async (src: string, gain: number) => {
  const owner = player;
  if (!owner) return null;
  const buffer = await load(owner, src).catch(() => null);
  if (!buffer || player !== owner) return null;
  const source = new AudioBufferSourceNode(owner.ctx, { buffer });
  source.connect(new GainNode(owner.ctx, { gain })).connect(owner.master);
  return source;
};

const play = async (id: BattleshitSoundId) => {
  if (muted) return null;
  const takes = BATTLESHIT_SOUNDS[id];
  const source = await createSource(takes[Math.floor(Math.random() * takes.length)], GAINS[id]);
  source?.start();
  return source;
};

const stopVoice = () => {
  clearTimeout(voiceTimer);
  voiceSource?.stop();
  voiceSource = null;
};

// One captain: a new line replaces the one before it.
const playVoice = (id: BattleshitSoundId, delayMs = VOICE_DELAY_MS) => {
  stopVoice();
  voiceTimer = setTimeout(async () => {
    voiceSource = await play(id);
  }, delayMs);
};

const startMusic = async () => {
  const source = await createSource(BATTLESHIT_MUSIC.src, MUSIC_GAIN);
  if (!source) return;
  source.loop = true;
  source.loopEnd = BATTLESHIT_MUSIC.loopEnd;
  source.start();
};

const handleVisibility = () => {
  if (document.hidden) player?.ctx.suspend().catch(() => {});
  else player?.ctx.resume().catch(() => {});
};

// Browsers only allow audio to start from a user gesture, so call this from a click.
export const startBattleshitAudio = () => {
  if (!player) {
    const ctx = new AudioContext();
    const master = new GainNode(ctx, { gain: muted ? 0 : MASTER_GAIN });
    master.connect(ctx.destination);
    const created: Player = { ctx, master, buffers: new Map() };
    player = created;
    document.addEventListener('visibilitychange', handleVisibility);
    Object.values(BATTLESHIT_SOUNDS)
      .flat()
      .forEach(src => load(created, src).catch(() => {}));
    startMusic();
  }
  playVoice('voiceStart');
};

export const playBattleshitEvents = (events: BattleshitEvent[]) => {
  const last = events.at(-1);
  if (!last) return;
  const { effect, voice, voiceDelayMs } = EVENT_SOUNDS[last];
  play(effect);
  if (voice) playVoice(voice, voiceDelayMs);
};

// The music keeps its place while muted.
export const setBattleshitMuted = (next: boolean) => {
  muted = next;
  if (player) player.master.gain.value = muted ? 0 : MASTER_GAIN;
};

export const stopBattleshitAudio = () => {
  stopVoice();
  document.removeEventListener('visibilitychange', handleVisibility);
  player?.ctx.close().catch(() => {});
  player = null;
};
