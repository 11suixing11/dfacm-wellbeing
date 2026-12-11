import assert from "node:assert/strict";
import { test } from "node:test";
import { formatRestTime, releaseFrame } from "../src/lib/relaxation.ts";
import { createAmbientMixer, parseSavedSoundSettings, parseSoundMix, SOUND_PRESETS } from "../src/lib/soundscape.ts";

function installAudioFixture(t, failDuringSetup = false) {
  const original = globalThis.AudioContext;
  const contexts = [];
  class AudioNode {
    frequency = { value: 0 };
    Q = { value: 0 };
    gain = { value: 0, targets: [], timeConstants: [], setTargetAtTime(value, _time, timeConstant) { this.targets.push(value); this.timeConstants.push(timeConstant); } };
    stopped = 0;
    stopTimes = [];
    connect() { return arguments[0]; }
    disconnect() {}
    start() {}
    stop(time) { this.stopped++; this.stopTimes.push(time); }
  }
  globalThis.AudioContext = class {
    sampleRate = 22050;
    currentTime = 0;
    state = "running";
    destination = new AudioNode();
    sources = [];
    gains = [];
    closed = 0;
    bufferBytes = 0;
    constructor() { contexts.push(this); }
    createBuffer(channels, frames) {
      if (failDuringSetup) throw new Error("Audio unavailable");
      this.bufferBytes += channels * frames * 4;
      return { getChannelData: () => new Float32Array(frames) };
    }
    createBufferSource() { const node = new AudioNode(); this.sources.push(node); return node; }
    createBiquadFilter() { return new AudioNode(); }
    createGain() { const node = new AudioNode(); this.gains.push(node); return node; }
    createOscillator() { const node = new AudioNode(); this.sources.push(node); return node; }
    resume() { return Promise.resolve(); }
    close() { this.closed++; return Promise.resolve(); }
  };
  t.after(() => { if (original === undefined) delete globalThis.AudioContext; else globalThis.AudioContext = original; });
  return contexts;
}

test("rest countdown handles partial seconds, pauses and elapsed-time limits", () => {
  assert.equal(formatRestTime(0, 180_000), "03:00");
  assert.equal(formatRestTime(400, 60_000), "01:00");
  assert.equal(formatRestTime(1000, 60_000), "00:59");
  assert.equal(formatRestTime(60_001, 60_000), "00:00");
  assert.equal(formatRestTime(-1, 60_000), "01:00");
  assert.equal(formatRestTime(NaN, 60_000), "01:00");
});

test("ambient mixer shares one context and releases every source on immediate stop", async (t) => {
  const contexts = installAudioFixture(t);
  assert.equal(contexts.length, 0);
  for (const mix of Object.values(SOUND_PRESETS)) {
    const player = createAmbientMixer(mix, 0.2);
    await player.ready;
    const context = contexts.at(-1);
    assert.ok(context.bufferBytes <= 710_000, "all layers share less than 710 KB of buffers");
    assert.equal(context.sources.length, 6, "four audio sources and two native modulators");
    player.stop();
    player.stop();
    assert.equal(context.closed, 1, "repeated cleanup does not close twice");
    assert.ok(context.sources.every((node) => node.stopped === 1), "all looping sound sources are stopped");
  }
});

test("volume is bounded, finite and cannot be changed after audio disposal", async (t) => {
  const contexts = installAudioFixture(t);
  const player = createAmbientMixer(SOUND_PRESETS.rain, 100);
  await player.ready;
  const output = contexts[0].gains[0];
  player.setVolume(-100);
  player.setVolume(NaN);
  player.setVolume(Infinity);
  player.setVolume(100);
  assert.ok(output.gain.targets.every((value) => Number.isFinite(value) && value >= 0 && value <= 0.15));
  assert.equal(output.gain.targets.at(-2), 0);
  player.stop();
  const calls = output.gain.targets.length;
  player.setVolume(0.2);
  assert.equal(output.gain.targets.length, calls);
});

test("failed audio initialization closes the partially allocated context", (t) => {
  const contexts = installAudioFixture(t, true);
  assert.throws(() => createAmbientMixer(SOUND_PRESETS.hills, 0.2), /Audio unavailable/);
  assert.equal(contexts[0].closed, 1);
});

test("soft stop fades before the native ended event closes the mixer; disposal can interrupt it", async (t) => {
  const contexts = installAudioFixture(t);
  const player = createAmbientMixer(SOUND_PRESETS.cabin, 0.2);
  await player.ready;
  const context = contexts[0];
  player.stop(true);
  assert.equal(context.gains[0].gain.targets.at(-1), 0);
  assert.ok(context.gains[0].gain.timeConstants.at(-1) >= 0.055);
  assert.ok(context.sources.every((source) => source.stopTimes[0] === 0.3));
  assert.equal(context.closed, 0, "the context stays alive until the fade ends");
  context.sources[0].onended();
  assert.equal(context.closed, 1);
  player.stop();
  assert.equal(context.closed, 1);

  const interrupted = createAmbientMixer(SOUND_PRESETS.hills, 0.2);
  interrupted.stop(true);
  interrupted.stop();
  assert.equal(contexts[1].closed, 1, "background/unmount closes immediately during a pending fade");
});

test("sound fade timer can fade for several seconds using native audio scheduling", async (t) => {
  const contexts = installAudioFixture(t);
  const player = createAmbientMixer(SOUND_PRESETS.rain, 0.2);
  await player.ready;
  let stopped = false;
  player.fadeOut(6, () => { stopped = true; });
  assert.ok(contexts[0].sources.every((source) => source.stopTimes[0] === 6));
  assert.equal(contexts[0].gains[0].gain.targets.at(-1), 0);
  assert.ok(Math.abs(contexts[0].gains[0].gain.timeConstants.at(-1) - 6 / 5.5) < 0.001);
  assert.equal(contexts[0].closed, 0);
  contexts[0].sources[0].onended();
  assert.equal(contexts[0].closed, 1);
  assert.equal(stopped, true);
});

test("saved sound combinations validate all levels and never trust malformed storage", () => {
  assert.deepEqual(parseSoundMix(JSON.stringify(SOUND_PRESETS.cabin)), SOUND_PRESETS.cabin);
  for (const raw of [null, "broken", "[]", "null", "{}", JSON.stringify({ ...SOUND_PRESETS.hills, rain: -1 }), JSON.stringify({ ...SOUND_PRESETS.hills, fire: 61 }), JSON.stringify({ ...SOUND_PRESETS.hills, shore: "20" })]) assert.equal(parseSoundMix(raw), null);
});

test("saved sound settings restore the total volume and accept legacy local mixes", () => {
  assert.deepEqual(parseSavedSoundSettings(JSON.stringify({ version: 2, mix: SOUND_PRESETS.cabin, volume: 13 })), { mix: SOUND_PRESETS.cabin, volume: 13 });
  assert.deepEqual(parseSavedSoundSettings(JSON.stringify(SOUND_PRESETS.rain)), { mix: SOUND_PRESETS.rain, volume: 20 });
  for (const value of [
    { version: 2, mix: SOUND_PRESETS.hills, volume: -1 },
    { version: 2, mix: SOUND_PRESETS.hills, volume: 61 },
    { version: 2, mix: { ...SOUND_PRESETS.hills, rain: "20" }, volume: 20 },
    { version: 3, mix: SOUND_PRESETS.hills, volume: 20 },
    { version: 1, mix: SOUND_PRESETS.hills, volume: 20 },
  ]) assert.equal(parseSavedSoundSettings(JSON.stringify(value)), null);
});

test("one-minute guidance changes gently and clamps invalid or completed clocks", () => {
  const initial = releaseFrame(0);
  assert.equal(initial.remaining, 60);
  assert.equal(initial.progress, 0);
  assert.equal(initial.complete, false);
  assert.equal(releaseFrame(9999).message, initial.message);
  assert.notEqual(releaseFrame(10000).message, initial.message);
  assert.equal(releaseFrame(60000).complete, true);
  assert.equal(releaseFrame(65000).remaining, 0);
  assert.equal(releaseFrame(-100).progress, 0);
  assert.equal(releaseFrame(NaN).remaining, 60);
});
