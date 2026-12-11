export const SOUND_LAYERS = [
  { id: "rain", label: "细雨", detail: "落在窗外的雨" },
  { id: "breeze", label: "晚风", detail: "穿过树梢的风" },
  { id: "shore", label: "海浪", detail: "慢慢起落的潮水" },
  { id: "fire", label: "炉火", detail: "小屋里的暖意" },
] as const;
export type Soundscape = typeof SOUND_LAYERS[number]["id"];
export type SoundMix = Record<Soundscape, number>;
export const SOUND_FADE_MINUTES = [0, 5, 15, 30, 60] as const;
export type SoundFadeMinutes = typeof SOUND_FADE_MINUTES[number];
export type SavedSoundSettings = { mix: SoundMix; volume: number };
export type AmbientPlayer = {
  ready: Promise<void>;
  setVolume: (volume: number) => void;
  setMix: (mix: SoundMix) => void;
  stop: (fade?: boolean, onStopped?: () => void) => void;
  fadeOut: (seconds: number, onStopped?: () => void) => void;
};

export const SOUND_MIX_STORAGE_KEY = "dfacm:wellbeing:sound-mix:v1";
export const SOUND_PRESETS = {
  hills: { rain: 0, breeze: 45, shore: 0, fire: 0 },
  rain: { rain: 40, breeze: 12, shore: 0, fire: 0 },
  sea: { rain: 0, breeze: 10, shore: 42, fire: 0 },
  cabin: { rain: 15, breeze: 0, shore: 0, fire: 38 },
} satisfies Record<string, SoundMix>;

function bounded(value: number, maximum: number) {
  return Math.max(0, Math.min(maximum, Number.isFinite(value) ? value : 0));
}

export function parseSoundMix(raw: string | null): SoundMix | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const mix = {} as SoundMix;
    for (const { id } of SOUND_LAYERS) {
      const level = (value as Record<string, unknown>)[id];
      if (typeof level !== "number" || !Number.isFinite(level) || level < 0 || level > 60) return null;
      mix[id] = level;
    }
    return mix;
  } catch { return null; }
}

export function parseSavedSoundSettings(raw: string | null): SavedSoundSettings | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const record = value as Record<string, unknown>;
    if (record.version === 2) {
      const mix = parseSoundMix(JSON.stringify(record.mix));
      if (!mix || typeof record.volume !== "number" || !Number.isFinite(record.volume) || record.volume < 0 || record.volume > 60) return null;
      return { mix, volume: record.volume };
    }
    if (record.version !== undefined) return null;
    // Earlier releases stored just the four sound layers. Keep those mixes usable.
    const mix = parseSoundMix(raw);
    return mix ? { mix, volume: 20 } : null;
  } catch { return null; }
}

// One context and two short buffers, allocated only after an explicit play.
// All modulation runs in native audio nodes; there are no JS audio callbacks.
export function createAmbientMixer(mix: SoundMix, volume: number): AmbientPlayer {
  const context = new AudioContext({ latencyHint: "playback", sampleRate: 22050 });
  const sources: (AudioBufferSourceNode | OscillatorNode)[] = [];
  let stopped = false;
  let closed = false;
  let output: GainNode | null = null;
  function close() {
    if (closed) return;
    closed = true;
    void context.close().catch(() => {});
  }
  function fadeOut(seconds: number, onStopped?: () => void) {
    if (stopped) return;
    if (!output) return;
    stopped = true;
    const duration = Math.max(0.3, Math.min(60, Number.isFinite(seconds) ? seconds : 0.3));
    const delayed = context.state === "running";
    if (delayed) {
      output.gain.setTargetAtTime(0, context.currentTime, Math.max(0.055, duration / 5.5));
      // The native ended event closes the context after the fade, without a timer.
      sources[0].onended = () => { close(); onStopped?.(); };
    }
    for (const source of sources) source.stop(context.currentTime + (delayed ? duration : 0));
    if (!delayed) { close(); onStopped?.(); }
  }
  try {
    const noise = context.createBuffer(1, context.sampleRate * 4, context.sampleRate);
    const noiseSamples = noise.getChannelData(0);
    for (let index = 0; index < noiseSamples.length; index++) noiseSamples[index] = Math.random() * 2 - 1;
    const fire = context.createBuffer(1, context.sampleRate * 4, context.sampleRate);
    const fireSamples = fire.getChannelData(0);
    let crackle = 0;
    for (let index = 0; index < fireSamples.length; index++) {
      if (Math.random() < 0.0007) crackle = 0.25 + Math.random() * 0.35;
      crackle *= 0.997;
      fireSamples[index] = noiseSamples[index] * (0.12 + crackle);
    }
    const outputNode = context.createGain();
    output = outputNode;
    outputNode.gain.value = 0;
    // Keep combined layers at a gentle bounded level, even with every slider up.
    const targetVolume = (value: number) => bounded(value, 0.6) * 0.25;
    outputNode.connect(context.destination);
    const channels = new Map<Soundscape, GainNode>();
    for (const { id } of SOUND_LAYERS) {
      const source = context.createBufferSource();
      sources.push(source);
      source.buffer = id === "fire" ? fire : noise;
      source.loop = true;
      const lowpass = context.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.value = id === "rain" ? 4800 : id === "breeze" ? 650 : id === "shore" ? 1700 : 2600;
      lowpass.Q.value = 0.5;
      const highpass = context.createBiquadFilter();
      highpass.type = "highpass";
      highpass.frequency.value = id === "rain" ? 500 : id === "fire" ? 180 : 70;
      const movement = context.createGain();
      movement.gain.value = id === "shore" ? 0.55 : 0.8;
      const channel = context.createGain();
      channel.gain.value = bounded(mix[id], 60) / 60;
      channels.set(id, channel);
      source.connect(lowpass).connect(highpass).connect(movement).connect(channel).connect(outputNode);
      if (id === "breeze" || id === "shore") {
        const modulation = context.createOscillator();
        sources.push(modulation);
        modulation.frequency.value = id === "shore" ? 0.09 : 0.055;
        const depth = context.createGain();
        depth.gain.value = id === "shore" ? 0.4 : 0.18;
        modulation.connect(depth).connect(movement.gain);
        modulation.start();
      }
      source.start(0, id === "shore" ? 1.3 : id === "breeze" ? 2.7 : 0);
    }
    outputNode.gain.setTargetAtTime(targetVolume(volume), context.currentTime, 0.2);
    return {
      ready: context.resume(),
      setVolume(value) { if (!stopped) outputNode.gain.setTargetAtTime(targetVolume(value), context.currentTime, 0.12); },
      setMix(value) {
        if (stopped) return;
        for (const { id } of SOUND_LAYERS) channels.get(id)!.gain.setTargetAtTime(bounded(value[id], 60) / 60, context.currentTime, 0.15);
      },
      stop(fade = false, onStopped) {
        if (stopped) { close(); onStopped?.(); return; }
        if (fade) { fadeOut(0.3, onStopped); return; }
        stopped = true;
        for (const source of sources) source.stop(context.currentTime);
        close();
        onStopped?.();
      },
      fadeOut,
    };
  } catch (error) {
    for (const source of sources) { try { source.stop(); } catch { /* Not yet started. */ } }
    close();
    throw error;
  }
}
