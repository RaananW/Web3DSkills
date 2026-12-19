---
name: lite-port-shadertoy
description: Port Shadertoy-style GLSL fragment shaders (mainImage, fragCoord, iTime, iResolution, iMouse, iFrame, iChannel textures) to WGSL and run them fullscreen in Babylon Lite with an effect wrapper and effect renderer, including a GLSL-to-WGSL translation table for types, swizzles, mod, ternaries, loops, matrices and texture sampling. Use when converting a GLSL fragment shader, Shadertoy or GLSL Sandbox effect, or a fullscreen procedural background to WebGPU, or when a GLSL shader produces errors or an upside-down image after conversion to WGSL.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.43.0 <1.49.0"
  last-verified: "2026-12-19"
---

# Port a Shadertoy shader to Babylon Lite

Babylon Lite is WebGPU-only, so a GLSL shader must be translated to WGSL. Run the result with
`createEffectWrapper` + `createEffectRenderer`: no scene, camera or mesh is needed. Never create a raw
WebGL or WebGPU context for it.

This skill covers single-pass shaders (Shadertoy's "Image" tab) with procedural or static-texture
inputs. The complete working port is [assets/main.ts](assets/main.ts).

## 1. How Lite runs a fullscreen effect

- Lite prepends its own vertex stage. It draws one fullscreen triangle and passes
  `EffectVertexOutput { @builtin(position) position: vec4f, @location(0) uv: vec2f }`.
- Your fragment entry point must be named `effectFragment` and take that struct.
- `input.position.xy` is the pixel center in framebuffer pixels, origin **top-left**.
- `input.uv` runs 0..1 with origin **bottom-left**, like `fragCoord / iResolution.xy`.
- Declare every resource in `bindings` with the same `binding` index you use in
  `@group(0) @binding(n)`. Uniform bindings default to fragment visibility.
- `setEffectUniforms(effect, data)` copies bytes into the uniform buffer. Call it from the renderer's
  `update(deltaMs)` callback, which runs before each frame's draw.

## 2. Supply the Shadertoy uniforms

Pack the inputs into one 48-byte uniform struct. WGSL aligns `vec3f` to 16 bytes, so an `f32` placed
after it fills the fourth slot:

```wgsl
struct ShadertoyUniforms {
    iResolution: vec3f, // offset 0
    iTime: f32,         // offset 12
    iMouse: vec4f,      // offset 16
    iTimeDelta: f32,    // offset 32
    iFrame: i32,        // offset 36
    pad0: f32,
    pad1: f32,          // size 48
}
@group(0) @binding(0) var<uniform> u: ShadertoyUniforms;
```

Write it from TypeScript with two views over one `ArrayBuffer`:

```ts
import { createEffectRenderer, createEffectWrapper, registerEffectRenderer, setEffectUniforms, type EngineContext } from "@babylonjs/lite";

export function runShadertoy(engine: EngineContext, canvas: HTMLCanvasElement, fragmentWGSL: string): void {
    const effect = createEffectWrapper(engine, {
        name: "shadertoy",
        fragmentWGSL,
        bindings: [{ name: "shadertoy", binding: 0, kind: "uniform", uniformByteLength: 48 }],
    });
    const data = new ArrayBuffer(48);
    const f32 = new Float32Array(data);
    const i32 = new Int32Array(data);
    let time = 0;
    let frame = 0;
    const renderer = createEffectRenderer(engine, effect, {
        update(deltaMs) {
            time += deltaMs / 1000;
            f32[0] = canvas.width; // backing-store pixels, kept at CSS size x devicePixelRatio
            f32[1] = canvas.height;
            f32[2] = 1;
            f32[3] = time;
            f32[8] = deltaMs / 1000;
            i32[9] = frame++;
            setEffectUniforms(effect, data);
        },
    });
    registerEffectRenderer(renderer);
}
```

Then `await startEngine(engine)`. For `iMouse` (offsets 4–7), convert pointer events to backing-store
pixels with a bottom-left origin: `x = offsetX * canvas.width / canvas.clientWidth`,
`y = canvas.height - offsetY * canvas.height / canvas.clientHeight`. Shadertoy's convention is: `xy`
is the last position while dragging, `z` is the click x (negative once released), and `w` is the click
y (positive only on the click frame). [assets/main.ts](assets/main.ts) implements it.

## 3. Translate the shader

Wrap Shadertoy's `mainImage` so the body stays recognizable:

```glsl
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    vec2 uv = (2.0 * fragCoord - iResolution.xy) / iResolution.y;
    vec2 m = iMouse.z > 0.0 ? (2.0 * iMouse.xy - iResolution.xy) / iResolution.y : vec2(0.0);
    uv *= rot(0.1 * iTime);
    vec3 col = vec3(0.02, 0.03, 0.06) * (1.5 - length(uv));
    for (int i = 0; i < 4; i++) {
        vec2 cell = mod(uv * float(i + 2) + m, 1.0) - 0.5;
        float ring = 1.0 - smoothstep(0.0, 0.03, abs(length(cell) - 0.3 + 0.1 * sin(iTime + float(i))));
        col += ring * (0.5 + 0.5 * cos(iTime + float(i) + vec3(0.0, 2.0, 4.0)));
    }
    col.rg *= 0.8 + 0.2 * uv.y;
    fragColor = vec4(col, 1.0);
}
```

becomes `fn mainImage(fragCoord: vec2f) -> vec4f` plus this entry point:

```wgsl
@fragment fn effectFragment(input: EffectVertexOutput) -> @location(0) vec4f {
    // Shadertoy's fragCoord starts bottom-left; @builtin(position) starts top-left.
    let fragCoord = vec2f(input.position.x, u.iResolution.y - input.position.y);
    return mainImage(fragCoord);
}
```

The full WGSL is in [assets/main.ts](assets/main.ts). The rules that break most ports:

| GLSL | WGSL | Why |
|---|---|---|
| `float`, `int`, `vec3`, `ivec2`, `mat2` | `f32`, `i32`, `vec3f`, `vec2i`, `mat2x2f` | Type names |
| `vec3 c = ...;` | `var c = ...;` (mutable) or `let c = ...;` | Declarations |
| `const float PI = 3.14159;`, `#define PI 3.14159` | `const PI = 3.14159;` | No preprocessor |
| `mod(x, y)` | `x - y * floor(x / y)` | WGSL `%` truncates; results differ for negative `x` |
| `atan(y, x)` | `atan2(y, x)` | One-argument `atan` is unchanged |
| `inversesqrt`, `dFdx`, `dFdy` | `inverseSqrt`, `dpdx`, `dpdy` | Renamed builtins |
| `c ? a : b` | `select(b, a, c)` | Note the reversed order |
| `float(i)`, `int(x)` | `f32(i)`, `i32(x)` | No implicit int↔float conversion |
| `v.xy = w;` | `v = vec3f(w, v.z);` | No multi-component swizzle assignment |
| `void f(inout vec2 p)` | Return the new value, or take `ptr<function, vec2f>` | No `inout`/`out` |
| Assigning to a parameter | Copy it: `var p = pIn;` | Parameters are immutable |
| `for (int i = 0; i < 4; i++)` | `for (var i = 0; i < 4; i++)` | |
| Global mutable variable | `var<private> name: T;` | |
| `mat2(c, -s, s, c)`, `v * m`, `m * v` | `mat2x2f(c, -s, s, c)`, `v * m`, `m * v` | Same column-major order and meaning |
| `smoothstep(hi, lo, x)` (reversed edges) | `1.0 - smoothstep(lo, hi, x)` | Reversed edges are undefined in both languages |
| `texture(iChannel0, uv)` | `textureSample(tex, samp, uv)` | `textureSampleLevel(tex, samp, uv, 0.0)` inside non-uniform branches or loops |
| `texelFetch(iChannel0, ivec2(p), 0)` | `textureLoad(tex, vec2i(p), 0)` | |
| `fragColor = ...` | `return ...;` | |
| `gl_FragCoord.xy` | `vec2f(input.position.x, u.iResolution.y - input.position.y)` | Y origin differs |

More rows (arrays, structs, integer math, bit operations, loops with `break`) are in
[references/glsl-to-wgsl.md](references/glsl-to-wgsl.md).

Don't add gamma correction. Shadertoy writes its output straight to the canvas, and so does the
effect renderer.

## 4. Texture channels (iChannel0–3)

Declare a texture and a sampler for each channel. A sampler binding takes its sampler from the
texture named in `textureBinding`. Set every texture before `registerEffectRenderer`; registering with
an empty texture slot throws.

```ts
import { createEffectWrapper, createTexture2DFromPixels, setEffectTexture, wgsl, type EngineContext } from "@babylonjs/lite";

const channelWGSL = wgsl`
struct Params { iResolution: vec3f, iTime: f32 }
@group(0) @binding(0) var<uniform> u: Params;
@group(0) @binding(1) var iChannel0: texture_2d<f32>;
@group(0) @binding(2) var iChannel0Sampler: sampler;

@fragment fn effectFragment(input: EffectVertexOutput) -> @location(0) vec4f {
    let uv = input.uv + vec2f(0.05 * u.iTime, 0.0);
    return textureSample(iChannel0, iChannel0Sampler, uv * 4.0);
}`;

export function createChannelEffect(engine: EngineContext) {
    const size = 64;
    const pixels = new Uint8Array(size * size * 4);
    for (let i = 0; i < size * size; i++) {
        const on = ((i % size >> 3) + ((i / size) >> 3)) % 2 === 0;
        pixels.set(on ? [240, 200, 60, 255] : [30, 30, 50, 255], i * 4);
    }
    const effect = createEffectWrapper(engine, {
        name: "channel",
        fragmentWGSL: channelWGSL,
        bindings: [
            { name: "params", binding: 0, kind: "uniform", uniformByteLength: 16 },
            { name: "iChannel0", binding: 1, kind: "texture" },
            { name: "iChannel0Sampler", binding: 2, kind: "sampler", textureBinding: "iChannel0" },
        ],
    });
    setEffectTexture(effect, "iChannel0", createTexture2DFromPixels(engine, pixels, size, size));
    return effect;
}
```

For image files, use `loadTexture2D(engine, url, { srgb: true })` for color images. It flips Y on
upload by default, so sampling with the bottom-left `uv` shows the image upright, as in Shadertoy.
The canvas renderer caches its bind group when registered: to swap a texture later, call
`setEffectTexture`, then `unregisterEffectRenderer` and `registerEffectRenderer` again.

## 5. Check the port

1. Validate that the WGSL compiles: WebGPU reports shader errors in the console with line numbers.
2. Compare against the original at the same resolution and time: orientation (y-flip), animation
   speed (`iTime` in seconds), mouse response and colors.
3. To stop, call `unregisterEffectRenderer`; for teardown, `disposeEffectRenderer` and
   `disposeEffectWrapper`.

## Don't

- Don't keep GLSL, wrap it in a WebGL canvas, or create `canvas.getContext("webgpu")` yourself.
- Don't name the entry point `main` or `mainImage`; Lite looks for `effectFragment`.
- Don't use `%` as a drop-in for `mod` with negative inputs.
- Don't forget the y-flip when deriving `fragCoord` from `@builtin(position)`.
- Don't declare uniforms in a different order or size than the bytes you write; a `vec3f` takes 16
  bytes of alignment.
- Don't call `textureSample` inside a loop or branch that depends on per-pixel values; use
  `textureSampleLevel`.
- Don't apply `pow(col, 1.0 / 2.2)` that the original didn't have.
- Don't register the renderer before every texture binding has a texture.
