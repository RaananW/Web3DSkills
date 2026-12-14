import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
    base: "./",
    optimizeDeps: {
        exclude: ["@babylonjs/havok"],
    },
    build: {
        outDir: "dist",
        emptyOutDir: true,
        target: "es2022",
        rollupOptions: {
            input: {
                main: resolve(import.meta.dirname, "index.html"),
                studio: resolve(import.meta.dirname, "studio/index.html"),
                compute: resolve(import.meta.dirname, "compute/index.html"),
                htmlInCanvas: resolve(import.meta.dirname, "html-in-canvas/index.html"),
                underglass: resolve(import.meta.dirname, "underglass/index.html"),
                physicsForge: resolve(import.meta.dirname, "physics-forge/index.html"),
                indirectSwarm: resolve(import.meta.dirname, "indirect-swarm/index.html"),
                heroHeader: resolve(import.meta.dirname, "hero-header/index.html"),
                hicTransitions: resolve(import.meta.dirname, "hic-transitions/index.html"),
                csgSculptor: resolve(import.meta.dirname, "csg-sculptor/index.html"),
                archipelago: resolve(import.meta.dirname, "archipelago/index.html"),
                neoKyoto: resolve(import.meta.dirname, "neo-kyoto/index.html"),
                canyonOutpost: resolve(import.meta.dirname, "canyon-outpost/index.html"),
            },
        },
    },
});
