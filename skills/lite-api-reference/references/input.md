# @babylonjs/lite API: input

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `createKeyboardInput(target: HTMLElement | Window): KeyboardInput` — Observe keys on a focusable element or a window, independently of camera controls.
- `createPointerInput(element: HTMLElement): PointerInput` — Observe primary mouse, pen, or touch input without capturing or canceling events.
- `disposeKeyboardInput(input: KeyboardInput): void` — Remove this keyboard observer and clear its keys.
- `disposePointerInput(input: PointerInput): void` — Remove this pointer observer and clear held/transient input.
- `isKeyboardKeyDown(input: KeyboardInput, code: string): boolean` — Read one physical key's held state.
- `readGamepad(index?: number): GamepadState | null` — Copy one browser gamepad slot, with no listeners or per-frame registration.
- `resetPointerInput(input: PointerInput): void` — Clear frame motion and wheel deltas, preserving position and held buttons.

## Interfaces

- `interface GamepadState` — Application-owned gamepad snapshot.
- `interface KeyboardInput` — Held physical keyboard keys, owned by one application input observer.
- `interface PointerInput` — Primary pointer state; read it in your frame callback, then reset its deltas.

