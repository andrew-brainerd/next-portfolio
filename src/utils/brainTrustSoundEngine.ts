import {
  BRAIN_TRUST_MUSIC_CROSSFADE_S,
  BRAIN_TRUST_MUSIC_DUCK,
  BRAIN_TRUST_MUSIC_LEVELS,
  BRAIN_TRUST_MUSIC_TRACKS,
  BRAIN_TRUST_OUTRO_DELAY_MS,
  BRAIN_TRUST_SFX_LEVELS,
  brainTrustMusicUrl,
  brainTrustSfxUrl
} from '@/constants/brainTrust';
import { brainTrustTrackIndex } from '@/utils/brainTrust';
import type { BrainTrustMusic, BrainTrustSfx } from '@/types/brainTrust';

const FADE_OUT_S = 0.8;
const DUCK_TIME_CONSTANT_S = 0.12;
// Each loop pass is scheduled this far ahead of when it starts.
const SCHEDULE_AHEAD_S = 1;
// The tie-breaker countdown pluck (TN-07, owner's pick "Pluck A"): starts on G2 and climbs a half step a second.
const PLUCK_BASE_HZ = 98;
const PLUCK_LEVEL = 0.45;
const PLUCK_OVERTONE_LEVEL = 0.12;
const PLUCK_ATTACK_S = 0.004;
const PLUCK_RELEASE_S = 0.3;
const PLUCK_OVERTONE_RELEASE_S = 0.18;

interface Voice {
  source: AudioBufferSourceNode;
  gain: GainNode;
}

// The TV's effects and music on one Web Audio context. Browsers keep it suspended until the page is
// clicked, so nothing plays (or piles up) before then; the music the game wants starts on unlock.
export class BrainTrustSoundEngine {
  private ctx = new AudioContext();
  private sfxBus = this.ctx.createGain();
  private musicBus = this.ctx.createGain();
  private buffers = new Map<string, Promise<AudioBuffer | null>>();
  private wanted: BrainTrustMusic | null = null;
  private playing: BrainTrustMusic | null = null;
  private voices = new Set<Voice>();
  private loopTimer: ReturnType<typeof setTimeout> | undefined;
  // Bumped on every music change so a late-loading track never starts after it was replaced.
  private musicToken = 0;
  private gameId = '';

  constructor() {
    this.sfxBus.connect(this.ctx.destination);
    this.musicBus.connect(this.ctx.destination);
  }

  private get running() {
    return this.ctx.state === 'running';
  }

  private load(url: string) {
    let buffer = this.buffers.get(url);
    if (!buffer) {
      buffer = fetch(url)
        .then(res => (res.ok ? res.arrayBuffer() : Promise.reject(new Error(`${res.status} ${url}`))))
        .then(bytes => this.ctx.decodeAudioData(bytes))
        .catch(() => null);
      this.buffers.set(url, buffer);
    }
    return buffer;
  }

  preload(sfx: BrainTrustSfx[], music: BrainTrustMusic[]) {
    sfx.forEach(name => void this.load(brainTrustSfxUrl(name)));
    music.forEach(name => BRAIN_TRUST_MUSIC_TRACKS[name].forEach(track => void this.load(brainTrustMusicUrl(track.file))));
  }

  unlock() {
    if (this.ctx.state !== 'suspended') return;
    void this.ctx.resume().then(() => this.applyMusic());
  }

  async playSfx(name: BrainTrustSfx, delayMs = 0) {
    if (!this.running) return;
    const buffer = await this.load(brainTrustSfxUrl(name));
    if (!buffer || !this.running) return;
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const gain = this.ctx.createGain();
    gain.gain.value = BRAIN_TRUST_SFX_LEVELS[name];
    source.connect(gain).connect(this.sfxBus);
    source.start(this.ctx.currentTime + delayMs / 1000);
  }

  // One pluck of the tie-breaker countdown, a half step higher for each second gone (TN-07).
  pluck(step: number) {
    if (!this.running) return;
    const at = this.ctx.currentTime;
    const freq = PLUCK_BASE_HZ * 2 ** (step / 12);
    this.pluckTone('triangle', freq, at, PLUCK_LEVEL, PLUCK_RELEASE_S);
    this.pluckTone('sine', freq * 2, at, PLUCK_OVERTONE_LEVEL, PLUCK_OVERTONE_RELEASE_S);
  }

  private pluckTone(type: OscillatorType, freq: number, at: number, level: number, release: number) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(level, at + PLUCK_ATTACK_S);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + PLUCK_ATTACK_S + release);
    osc.connect(gain).connect(this.sfxBus);
    osc.start(at);
    osc.stop(at + PLUCK_ATTACK_S + release + 0.05);
  }

  setMusic(name: BrainTrustMusic | null, gameId: string) {
    this.gameId = gameId;
    this.wanted = name;
    this.applyMusic();
  }

  duck(on: boolean) {
    this.musicBus.gain.setTargetAtTime(on ? BRAIN_TRUST_MUSIC_DUCK : 1, this.ctx.currentTime, DUCK_TIME_CONSTANT_S);
  }

  close() {
    this.stopMusic();
    void this.ctx.close();
  }

  private applyMusic() {
    if (!this.running || this.wanted === this.playing) return;
    this.stopMusic();
    this.playing = this.wanted;
    if (this.wanted) void this.startMusic(this.wanted, ++this.musicToken);
  }

  private stopMusic() {
    this.musicToken += 1;
    clearTimeout(this.loopTimer);
    const now = this.ctx.currentTime;
    this.voices.forEach(({ source, gain }) => {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0, now + FADE_OUT_S);
      source.stop(now + FADE_OUT_S + 0.05);
    });
    this.voices.clear();
    this.playing = null;
  }

  private voice(buffer: AudioBuffer, level: number, at: number, length: number, fadeIn: number, fadeOut: number) {
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(fadeIn ? 0 : level, at);
    if (fadeIn) gain.gain.linearRampToValueAtTime(level, at + fadeIn);
    if (fadeOut) {
      gain.gain.setValueAtTime(level, at + length - fadeOut);
      gain.gain.linearRampToValueAtTime(0, at + length);
    }
    source.connect(gain).connect(this.musicBus);
    source.start(at);
    source.stop(at + length + 0.05);
    const voice = { source, gain };
    this.voices.add(voice);
    source.onended = () => this.voices.delete(voice);
  }

  // The file carries on past the loop's end with the music from its start, so the jump is silent.
  private loop(buffer: AudioBuffer, level: number, [start, end]: [number, number]) {
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = start;
    source.loopEnd = end;
    const gain = this.ctx.createGain();
    const at = this.ctx.currentTime + 0.05;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(level, at + BRAIN_TRUST_MUSIC_CROSSFADE_S);
    source.connect(gain).connect(this.musicBus);
    source.start(at);
    const voice = { source, gain };
    this.voices.add(voice);
    source.onended = () => this.voices.delete(voice);
  }

  private async startMusic(name: BrainTrustMusic, token: number) {
    const tracks = BRAIN_TRUST_MUSIC_TRACKS[name];
    const track = tracks[brainTrustTrackIndex(this.gameId, tracks.length)]!;
    const buffer = await this.load(brainTrustMusicUrl(track.file));
    if (!buffer || token !== this.musicToken) return;
    const level = BRAIN_TRUST_MUSIC_LEVELS[name] * track.gain;

    if (name === 'outro') {
      this.voice(buffer, level, this.ctx.currentTime + BRAIN_TRUST_OUTRO_DELAY_MS / 1000, buffer.duration, 0, 0);
      return;
    }

    if (track.loopS) {
      this.loop(buffer, level, track.loopS);
      return;
    }

    // Each pass skips the track's fade-out tail and crossfades into the next pass.
    const fade = BRAIN_TRUST_MUSIC_CROSSFADE_S;
    const length = Math.max(fade * 4, buffer.duration - track.tailS);
    let at = this.ctx.currentTime + 0.05;
    const pass = () => {
      if (token !== this.musicToken) return;
      this.voice(buffer, level, at, length, fade, fade);
      at += length - fade;
      this.loopTimer = setTimeout(pass, Math.max(0, (at - this.ctx.currentTime - SCHEDULE_AHEAD_S) * 1000));
    };
    pass();
  }
}
