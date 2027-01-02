# @babylonjs/lite API: audio

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `attachSpatialTarget(target: AudioGraphHost | AudioEngine, worldTarget: SpatialTarget, type?: SpatialAttachmentType): void` — Attaches a spatial sound/bus — or the engine's listener — to a world transform.
- `createAudioBusAsync(engine: AudioEngine, name: string, options?: AudioBusOptions): Promise<AudioBus>` — Creates a generic mixer bus routed to another bus (defaulting to the engine's default main bus).
- `createAudioEngineAsync(options?: AudioEngineOptions): Promise<AudioEngine>` — Creates and initializes an audio engine.
- `createAudioEngineMediaStream(engine: AudioEngine): AudioEngineMediaStream` — Mirrors an engine's final master output into a MediaStream.
- `createAudioVisualizer(host: AudioGraphHost, canvas: HTMLCanvasElement, options?: AudioVisualizerOptions): AudioVisualizer` — Creates a real-time visualizer that taps the host's analyzer and draws to the given canvas.
- `createMicrophoneSoundSourceAsync(engine: AudioEngine, options?: SoundSourceOptions): Promise<AudioInputSource>` — Requests microphone access and wraps the resulting stream as a sound source.
- `createSoundAsync(engine: AudioEngine, source: SoundSource, options?: StaticSoundOptions): Promise<StaticSound>` — Creates a buffer-backed sound, routed to the given output bus (or the engine's default main bus).
- `createSoundBufferAsync(engine: AudioEngine, source: SoundSource, options?: SoundBufferOptions): Promise<SoundBuffer>` — Loads and decodes audio into a reusable `SoundBuffer`.
- `createSoundSourceAsync(engine: AudioEngine, node: AudioNode, options?: SoundSourceOptions): Promise<AudioInputSource>` — Wraps an arbitrary Web Audio node as a sound source, routed to the given output bus (or the engine's default main bus).
- `createStreamingSoundAsync(engine: AudioEngine, source: StreamingSoundSource, options?: StreamingSoundOptions): Promise<StreamingSound>` — Creates a streaming, media-element-backed sound routed to the given output bus (or the engine's default main bus).
- `createUnmuteUI(engine: AudioEngine, options?: UnmuteUIOptions): UnmuteUI` — Creates and mounts the unmute button.
- `detachSpatialTarget(target: AudioGraphHost | AudioEngine): void` — Detaches a spatial sound/bus — or the engine's listener — from its world transform.
- `disposeAudioBus(bus: AudioBus): void` — Disposes a generic bus, releasing its sub-graph.
- `disposeAudioEngine(engine: AudioEngine): void` — Disposes the audio engine: stops all sounds, tears down global hooks, and closes the (non-offline) audio context.
- `disposeAudioEngineMediaStream(output: AudioEngineMediaStream): void` — Disconnects a media-stream tap and stops every track owned by its stream.
- `disposeAudioVisualizer(viz: AudioVisualizer): void` — Stops the render loop and releases the visualizer.
- `disposeSound(sound: StaticSound): void` — Disposes the sound, stopping playback and releasing its graph.
- `disposeSoundSource(source: AudioInputSource): void` — Disposes a sound source, stopping any microphone tracks and releasing its graph.
- `disposeStreamingSound(sound: StreamingSound): void` — Disposes the sound, stopping playback and releasing its graph and preloaded instances.
- `disposeUnmuteUI(ui: UnmuteUI): void` — Removes the unmute button and its styles and unsubscribes from engine state.
- `enableAnalyzer(host: AudioGraphHost, options?: AudioAnalyzerOptions): void` — Enables (or reconfigures) frequency/amplitude analysis on a sound or bus, building the analyzer tap on first use.
- `enableSpatial(host: AudioGraphHost, options?: SpatialSoundOptions): void` — Enables (or reconfigures) 3D spatial audio on a sound or bus, building the panner sub-node on first use.
- `enableStereo(host: AudioGraphHost, options?: StereoSoundOptions): void` — Enables (or reconfigures) stereo panning on a sound or bus, building the stereo sub-node on first use.
- `getByteFrequencyData(host: AudioGraphHost, out: Uint8Array): void` — Writes the current frequency-domain data as unsigned bytes into `out`, building the analyzer tap on first use.
- `getByteTimeDomainData(host: AudioGraphHost, out: Uint8Array): void` — Writes the current time-domain (waveform) data as unsigned bytes into `out`, building the analyzer tap on first use.
- `getFloatFrequencyData(host: AudioGraphHost, out: Float32Array): void` — Writes the current frequency-domain data as floats (in dBFS) into `out`, building the analyzer tap on first use.
- `getFloatTimeDomainData(host: AudioGraphHost, out: Float32Array): void` — Writes the current time-domain (waveform) data as floats in `[-1, 1]` into `out`, building the analyzer tap on first use.
- `getMasterVolume(engine: AudioEngine): number` — The master output volume.
- `pauseSound(sound: StaticSound): void` — Pauses all of the sound's instances.
- `pauseStreamingSound(sound: StreamingSound): void` — Pauses all of the sound's instances.
- `playSound(sound: StaticSound, options?: StaticSoundPlayOptions): void` — Plays the sound.
- `playStreamingSound(sound: StreamingSound, options?: StreamingSoundPlayOptions): void` — Plays the streaming sound.
- `preloadStreamingInstanceAsync(sound: StreamingSound): Promise<void>` — Preloads a single instance of the sound and resolves once it can play through.
- `preloadStreamingInstancesAsync(sound: StreamingSound, count: number): Promise<void>` — Preloads the given number of instances and resolves once all can play through.
- `renderAudioVisualizerFrame(viz: AudioVisualizer): void` — Draws a single visualizer frame from the current analyzer data.
- `resumeSound(sound: StaticSound, options?: StaticSoundPlayOptions): void` — Resumes a paused sound.
- `resumeStreamingSound(sound: StreamingSound, options?: StreamingSoundPlayOptions): void` — Resumes a paused streaming sound.
- `setBusVolume(bus: PrimaryAudioBus, value: number, options?: RampOptions): void` — Sets a bus's output volume, optionally ramping.
- `setMasterVolume(engine: AudioEngine, value: number, options?: RampOptions): void` — Sets the master output volume, optionally ramping to the new value.
- `setSoundSourceVolume(source: AudioInputSource, value: number, options?: RampOptions): void` — Sets the source volume, optionally ramping.
- `setSoundVolume(sound: StaticSound, value: number, options?: RampOptions): void` — Sets the sound's output volume, optionally ramping.
- `setSpatialAutoUpdate(engine: AudioEngine, enabled: boolean, minUpdateMs?: number): void` — Toggles a `requestAnimationFrame`-driven loop that calls `updateSpatialAudio` automatically.
- `setSpatialListener(engine: AudioEngine, options?: SpatialListenerOptions): void` — Configures the spatial listener (the "ears").
- `setSpatialListenerPosition(engine: AudioEngine, position: Vec3): void` — Sets the listener world position, building the listener on first use.
- `setSpatialOrientation(host: AudioGraphHost, orientation: Vec3): void` — Sets the facing orientation of a spatial sound/bus.
- `setSpatialPosition(host: AudioGraphHost, position: Vec3): void` — Sets the world position of a spatial sound/bus, building the panner sub-node on first use.
- `setStereoPan(host: AudioGraphHost, pan: number, options?: RampOptions): void` — Sets the stereo pan of a sound or bus, building the stereo sub-node on first use.
- `setStreamingSoundVolume(sound: StreamingSound, value: number, options?: RampOptions): void` — Sets the sound's output volume, optionally ramping.
- `setUnmuteUIEnabled(ui: UnmuteUI, enabled: boolean): void` — Enables or disables the unmute button.
- `startAudioVisualizer(viz: AudioVisualizer): void` — Starts the `requestAnimationFrame` render loop.
- `stopAudioVisualizer(viz: AudioVisualizer): void` — Stops the render loop if it is running.
- `stopSound(sound: StaticSound, options?: StaticSoundStopOptions): void` — Stops the sound (and all its instances).
- `stopStreamingSound(sound: StreamingSound): void` — Stops the sound (and all its instances).
- `unlockAudioEngineAsync(engine: AudioEngine): Promise<void>` — Unlocks (resumes) the audio engine.
- `updateSpatialAudio(engine: AudioEngine): void` — Pumps one spatial update for every attached node and the listener.

## Constants

- `const SoundState: { readonly Stopping: 0; readonly Stopped: 1; readonly Starting: 2; readonly Started: 3; readonly FailedToStart: 4; readonly Paused: 5; }` — Playback state of a sound or sound instance.
  - `type SoundState = (typeof SoundState)[keyof typeof SoundState]`

## Interfaces

- `interface AudioAnalyzerOptions` — Options for `enableAnalyzer`.
- `interface AudioBus` — A generic mixer bus.
- `interface AudioBusOptions` — Options for `createAudioBusAsync`.
- `interface AudioEngine` — A Babylon Lite audio engine.
- `interface AudioEngineMediaStream` — Pure-state handle for a MediaStream carrying the audio engine's final master mix.
- `interface AudioEngineOptions` — Options for `createAudioEngineAsync`.
- `interface AudioInputSource` — A sound fed by a live or external Web Audio input node (e.g. a microphone).
- `interface AudioVisualizer` — Visualizer state.
- `interface AudioVisualizerOptions` — Options for `createAudioVisualizer`.
- `interface RampOptions` — Options for ramping an audio parameter's value.
- `interface SoundBuffer` — A decoded audio buffer ready to be played by one or more sounds.
- `interface SoundBufferOptions` — Options for `createSoundBufferAsync`.
- `interface SoundSourceOptions` — Options for `createSoundSourceAsync` and `createMicrophoneSoundSourceAsync`.
- `interface SpatialListenerOptions` — Spatial listener options.
- `interface SpatialSoundOptions` — Spatial (3D) options for a sound or bus.
- `interface SpatialTarget` — Anything exposing a world transform — typically a Lite `Mesh` or camera.
- `interface StaticSound` — A buffer-backed sound.
- `interface StaticSoundOptions extends SoundBufferOptions` — Options for `createSoundAsync`.
- `interface StaticSoundPlayOptions` — Per-play overrides for `playSound`.
- `interface StaticSoundStopOptions` — Options for `stopSound`.
- `interface StereoSoundOptions` — Options for `enableStereo`.
- `interface StreamingSound` — A streaming, media-element-backed sound.
- `interface StreamingSoundOptions` — Options for `createStreamingSoundAsync`.
- `interface StreamingSoundPlayOptions` — Per-play overrides for `playStreamingSound`.
- `interface UnmuteUI` — Unmute UI handle.
- `interface UnmuteUIOptions` — Options for `createUnmuteUI`.

## Types

- `type AudioGraphHost = StaticSound | StreamingSound | AudioBus | AudioInputSource` — A sound, source, or bus that can carry spatial, stereo, or analyzer sub-nodes.
- `type PrimaryAudioBus = AudioBus | MainBus` — A bus that sounds or other buses can output to (the engine main bus or a generic `AudioBus`).
- `type SoundSource = ArrayBuffer | AudioBuffer | SoundBuffer | string | string[]` — Source accepted when creating a sound or sound buffer.
- `type SpatialAttachmentType = "position" | "rotation" | "positionAndRotation"` — Which components of a target's world transform drive the spatial node.
- `type StreamingSoundSource = string | string[] | HTMLMediaElement` — A streaming sound source: a URL, a list of candidate URLs, or an existing media element.

