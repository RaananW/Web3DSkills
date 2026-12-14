import {
    attachSpatialTarget, createAudioEngineAsync, createSoundAsync, disposeAudioEngine, enableSpatial,
    playSound, setMasterVolume, setSoundVolume, unlockAudioEngineAsync, updateSpatialAudio,
    type AudioEngine, type BankedFreeCamera, type Mesh, type StaticSound,
} from "@babylonjs/lite";
import { clamp } from "./terrain.js";

function synth(audio: AudioEngine, voice: "surf" | "wind" | "bell") {
    const ctx = audio.audioContext, rate = ctx.sampleRate;
    const duration = voice === "bell" ? 17 : 12;
    const buffer = ctx.createBuffer(1, rate * duration, rate);
    const data = buffer.getChannelData(0);
    const tau = Math.PI * 2;
    let low = 0, rumble = 0;
    for (let i = 0; i < data.length; i++) {
        const t = i / rate;
        if (voice === "bell") {
            const strike = (1 - Math.exp(-60 * t)) * Math.exp(-0.63 * t);
            const brass = Math.sin(196 * tau * t) + 0.56 * Math.sin(393 * tau * t)
                + Math.exp(-1.4 * t) * (0.41 * Math.sin(535 * tau * t) + 0.3 * Math.sin(819 * tau * t));
            data[i] = strike * brass * 0.43;
        } else {
            const white = Math.random() * 2 - 1;
            low += (white - low) * (voice === "surf" ? 0.17 : 0.034);
            rumble += (low - rumble) * 0.009;
            const swell = 0.6 + 0.24 * Math.sin(t * tau / 6) + 0.14 * Math.sin(t * tau / 4);
            const fade = Math.min(1, t * 8, (duration - t) * 8);
            data[i] = fade * swell * (voice === "surf" ? low + rumble : (low - rumble) * 2);
        }
    }
    return buffer;
}

export function soundscape(camera: BankedFreeCamera, lantern: Mesh, signal: AbortSignal) {
    const button = document.querySelector<HTMLButtonElement>("#audio")!;
    let engine: AudioEngine | undefined;
    let wind: StaticSound | undefined;
    let active = false, previous = -1;

    function dispose() {
        if (engine) disposeAudioEngine(engine);
        engine = wind = undefined;
    }
    signal.addEventListener("abort", dispose, { once: true });
    function volume() {
        if (engine) setMasterVolume(engine, active && !document.hidden ? 0.72 : 0, { duration: 0.18 });
    }
    document.addEventListener("visibilitychange", volume, { signal });
    button.disabled = false;
    button.addEventListener("click", async () => {
        button.disabled = true;
        try {
            if (!engine) {
                const audio = await createAudioEngineAsync({ volume: 0, resumeOnInteraction: false });
                if (signal.aborted) return disposeAudioEngine(audio);
                engine = audio;
                await unlockAudioEngineAsync(audio);
                if (signal.aborted) return;
                const [surf, gust, bell] = await Promise.all([
                    createSoundAsync(audio, synth(audio, "surf"), { loop: true, volume: 0.27 }),
                    createSoundAsync(audio, synth(audio, "wind"), { loop: true, volume: 0.09 }),
                    createSoundAsync(audio, synth(audio, "bell"), { loop: true, volume: 0.6 }),
                ]);
                if (signal.aborted) return;
                wind = gust;
                enableSpatial(bell, { attachedTo: lantern, distanceModel: "inverse", minDistance: 22, maxDistance: 260 });
                attachSpatialTarget(audio, camera);
                updateSpatialAudio(audio);
                playSound(surf);
                playSound(gust);
                playSound(bell);
            } else if (!active) {
                await unlockAudioEngineAsync(engine);
                if (signal.aborted) return;
            }
            active = !active;
            volume();
            button.setAttribute("aria-pressed", String(active));
            button.textContent = active ? "Mute Audio" : "Enable Audio";
        } catch (error) {
            if (signal.aborted) return;
            dispose();
            console.error("Archipelago audio failed", error);
            button.textContent = "Retry Audio";
        } finally {
            button.disabled = false;
        }
    }, { signal });

    return () => {
        if (!engine || !wind || !active) return;
        updateSpatialAudio(engine);
        const altitude = camera.position.y;
        if (Math.abs(previous - altitude) > 1) {
            setSoundVolume(wind, 0.06 + 0.31 * clamp(altitude / 90), { duration: 0.24 });
            previous = altitude;
        }
    };
}
