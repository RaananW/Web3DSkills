---
name: lite-audio
description: Add sound to Babylon Lite apps with its Web Audio engine - creating and unlocking the audio engine after a user gesture, one-shot and looping sounds from URLs or generated buffers, streaming music, mixer buses and volume ramps, 3D spatial sound attached to meshes with the listener on the camera, stereo panning, analyzers and visualizers, microphone input, and disposal. Use when adding sound effects, music, positional or 3D audio, volume controls, audio-reactive visuals, or an unmute button to a Lite scene, or porting Babylon.js Sound or AudioEngineV2 code.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.43.0 <1.49.0"
  last-verified: "2026-12-09"
---

# Audio in Babylon Lite

Lite's audio module is a function-based port of Babylon.js Audio V2 on top of Web Audio. It is
independent of the rendering engine: you create an `AudioEngine` with `createAudioEngineAsync`, then
sounds, buses and spatial settings with functions that take it (or the sound) first. There is no
`new Sound(...)`, `BABYLON.Engine.audioEngine` or `scene.audioEnabled`.

[assets/main.ts](assets/main.ts) is a complete example: a generated looping sound attached to an
orbiting mesh, the listener on the camera, a bus with a volume slider and an unmute button.

## Create and unlock the engine

```ts
import { createAudioEngineAsync, createSoundAsync, createUnmuteUI, playSound, unlockAudioEngineAsync } from "@babylonjs/lite";

async function main(): Promise<void> {
    const audio = await createAudioEngineAsync({ volume: 0.9 });
    createUnmuteUI(audio); // optional: a button shown while the context is not running

    const click = await createSoundAsync(audio, "/sounds/click.mp3", { volume: 0.6 });
    const playButton = document.getElementById("play") as HTMLButtonElement;
    playButton.addEventListener("click", () => {
        void unlockAudioEngineAsync(audio);
        playSound(click);
    });
}

main().catch(console.error);
```

- Browsers keep a new `AudioContext` suspended until a user gesture. Create the engine and load
  sounds at startup, but expect silence until a click, tap or key press resumes it.
- With the default `resumeOnInteraction: true`, any `click` on the document resumes the context.
  Call `unlockAudioEngineAsync(audio)` from your own gesture handler to resume explicitly (for
  example on `keydown` or `pointerdown`, which the default doesn't listen to).
- `audio.state` is `"running"`, `"suspended"`, `"interrupted"` or `"closed"`;
  `audio.onStateChanged.add(cb)` returns an unsubscribe function.
- `resumeOnPause` (default `true`) retries resuming after the browser interrupts playback.
- `setMasterVolume(audio, value, { duration })` ramps the master volume.
- For deterministic tests, pass an `OfflineAudioContext` as `audioContext`; it always reports
  `"running"`.

## Sounds

`createSoundAsync(audio, source, options)` decodes the whole file into memory. `source` can be a URL,
an array of URLs (the first format the browser can decode wins), an `ArrayBuffer`, an `AudioBuffer`
you generate, or a `SoundBuffer`.

- Options: `loop`, `volume`, `autoplay`, `playbackRate`, `pitch` (cents), `startOffset`,
  `duration`, `loopStart`, `loopEnd`, `maxInstances` and `outBus`.
- Every `playSound(sound, options)` starts a new overlapping instance. Set `maxInstances: 1` for a
  sound that must not overlap; the oldest instance stops when the limit is exceeded.
- `stopSound`, `pauseSound`, `resumeSound`, `setSoundVolume(sound, v, { duration })`,
  `sound.state` (a `SoundState` value) and `sound.onEnded.add(cb)`.
- Decode once and share: `const buffer = await createSoundBufferAsync(audio, url)`, then pass
  `buffer` to several `createSoundAsync` calls.
- For long music, use `createStreamingSoundAsync(audio, url, { loop: true })` with
  `playStreamingSound`, `stopStreamingSound` and `setStreamingSoundVolume`. It streams through a
  media element instead of decoding everything.
- To route your own Web Audio nodes (oscillators, filters) through the engine, build them on
  `audio.audioContext` and wrap them with `createSoundSourceAsync(audio, node)`.

## Buses and mixing

```ts no-check
const music = await createAudioBusAsync(audio, "music", { volume: 0.5 });
const sfx = await createAudioBusAsync(audio, "sfx");
const theme = await createStreamingSoundAsync(audio, "/music/theme.ogg", { loop: true, outBus: music });
setBusVolume(music, 0.2, { duration: 1.5, shape: "exponential" }); // duck the music
```

Sounds and buses output to the engine's default main bus unless you pass `outBus`. Buses can output to
other buses. Ramps are clamped to at least `parameterRampDuration` (default 0.01 s) to avoid clicks.

## Spatial (3D) sound

```ts no-check
enableSpatial(sound, { attachedTo: mesh, distanceModel: "inverse", minDistance: 2, maxDistance: 100 });
attachSpatialTarget(audio, camera); // the listener follows the camera
onBeforeRender(scene, () => updateSpatialAudio(audio));
playSound(sound);
```

- `enableSpatial(host, options)` works on a sound, streaming sound, bus or input source. Use
  `setSpatialPosition(host, { x, y, z })` for a fixed source, or `attachedTo` / `attachSpatialTarget`
  to follow anything with a `worldMatrix` (meshes, transform nodes, cameras).
- Attaching a bus makes every sound routed to it share one position.
- The listener is the engine: `attachSpatialTarget(audio, camera)`, `setSpatialListener(audio, {
  attachedTo: camera })` or `setSpatialListenerPosition(audio, position)`.
- Attached transforms are only read when spatial audio is updated. Call `updateSpatialAudio(audio)`
  once per frame (for example in `onBeforeRender`), or let
  `setSpatialAutoUpdate(audio, true, minUpdateMs)` run its own `requestAnimationFrame` loop.
- Defaults follow Babylon.js Audio V2: `distanceModel: "linear"`, `minDistance: 1`,
  `maxDistance: 10000`, `rolloffFactor: 1`, `panningModel: "equalpower"`. With the linear model a
  source fades over the whole `maxDistance`, so set `maxDistance` or use `"inverse"` for audible
  falloff at scene scale.
- Use `enableStereo(host)` and `setStereoPan(host, -1..1)` for simple left/right panning without 3D.

## Analysis and visualizers

- `enableAnalyzer(host, { fftSize })`, then `getByteFrequencyData(host, out)`,
  `getFloatFrequencyData`, `getByteTimeDomainData` or `getFloatTimeDomainData` each frame to drive
  audio-reactive visuals. The analyzer is created on first use if you skip `enableAnalyzer`.
- `createAudioVisualizer(host, canvas2d, { mode: "bars" | "waveform" | "both" })` draws to a separate
  2D canvas; start it with `startAudioVisualizer` and release it with `disposeAudioVisualizer`.
- `createMicrophoneSoundSourceAsync(audio)` asks for microphone permission and returns an input source
  you can analyze, spatialize or route. Dispose it with `disposeSoundSource` to stop the tracks.
- `createAudioEngineMediaStream(audio).stream` mirrors the final mix into a `MediaStream` for
  recording.

## Cleanup

`disposeAudioEngine(audio)` stops and disposes every sound and bus it created, removes its document
listeners and auto-update loop, and closes its real-time `AudioContext` (even one you passed in).
Dispose individual items earlier with `disposeSound`, `disposeStreamingSound`, `disposeAudioBus`,
`disposeSoundSource`, `disposeAudioVisualizer` and `disposeUnmuteUI`. The audio engine is not tied to
`disposeScene` or `disposeEngine`.

## Don't

- Don't use Babylon.js audio APIs in Lite code: `new Sound(...)`, `CreateSoundAsync`,
  `CreateAudioEngineAsync`, `Engine.audioEngine` or `scene.audioEnabled`.
- Don't create your own `AudioContext` and connect nodes to its `destination` behind the engine's back;
  wrap nodes with `createSoundSourceAsync` so master volume and unlocking apply.
- Don't expect sound before a user gesture, and don't call `unlockAudioEngineAsync` only at startup.
- Don't attach a sound to a mesh and forget `updateSpatialAudio` or `setSpatialAutoUpdate`; the sound
  would stay at the mesh's first position.
- Don't decode long music with `createSoundAsync`; stream it with `createStreamingSoundAsync`.
- Don't assume `disposeScene` stops audio; dispose the sounds and the audio engine yourself.
