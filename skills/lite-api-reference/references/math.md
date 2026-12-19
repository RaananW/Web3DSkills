# @babylonjs/lite API: math

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `addPolarToRef<T extends PolarCoordinates>(left: PolarCoordinates, right: PolarCoordinates, result: T): T` — Adds two polar-coordinate values component-wise.
- `addSphericalToRef<T extends SphericalCoordinates>(left: SphericalCoordinates, right: SphericalCoordinates, result: T): T` — Adds two spherical-coordinate values component-wise.
- `addVec3(a: Vec3, b: Vec3): Vec3` — Add two vectors component-wise.
- `addVec3InPlace(target: Vec3, b: Vec3): Vec3` — Add `b` into `target`.
- `addVec3ToRef(a: Vec3, b: Vec3, out: Vec3): Vec3` — Add two vectors into `out`.
- `composeMat4(tx: number, ty: number, tz: number, qx: number, qy: number, qz: number, qw: number, sx: number, sy: number, sz: number): Mat4` — Compose TRS (translation * rotation * scale) into a single Mat4.
- `composeMat4IntoBuffer(dst: Float32Array | Float64Array, off: number, tx: number, ty: number, tz: number, qx: number, qy: number, qz: number, qw: number, sx: number, sy: number, sz: number): void` — Compose translation * rotation (unit quaternion) * scale into `dst[off..off+16]` without allocating.
- `computeAabb(positions: Float32Array, world?: Mat4): Aabb` — Compute an AABB by folding XYZ min/max over a positions buffer.
- `createIdentityMat4(): Mat4` — Create a new identity Mat4.
- `createLookAtMat4LH(eye: Vec3, target: Vec3, up: Vec3): Mat4` — Left-handed look-at matrix matching Babylon.js `Matrix.LookAtLHToRef`.
- `createMat4FromQuat(qx: number, qy: number, qz: number, qw: number): Mat4` — Create a rotation matrix from a quaternion.
- `createPerspectiveMat4LH(fov: number, aspect: number, near: number, far: number): Mat4` — Reverse-Z perspective projection (left-handed, zero-to-one depth).
- `createQuatFromLookDirectionRH(forward: Vec3, up: Vec3): Quat` — Build a unit quaternion that orients local +Z onto `forward` and local +Y onto `up`, using a right-handed basis (`right = up × forward`).
- `createQuatFromRotationMat4(matrix: Mat4): Quat` — Build a unit quaternion from the rotation part of a column-major 4×4 matrix, matching Babylon.js `Quaternion.FromRotationMatrix`.
- `createScalingMat4(x: number, y: number, z: number): Mat4` — Create a scaling matrix.
- `createTranslationMat4(x: number, y: number, z: number): Mat4` — Create a translation matrix.
- `crossVec3(a: Vec3, b: Vec3): Vec3` — Compute the right-handed cross product `a x b`.
- `crossVec3InPlace(target: Vec3, b: Vec3): Vec3` — Replace `target` with `target x b`.
- `crossVec3ToRef(a: Vec3, b: Vec3, out: Vec3): Vec3` — Compute the right-handed cross product `a x b` into `out`.
- `dampScalar(current: number, goal: number, t: number): number` — Blend a scalar toward a goal by weight `t`.
- `decomposeMat4(m: Mat4): DecomposedTransform` — Decompose a column-major 4×4 affine matrix into translation, rotation (unit quaternion), and scale.
- `dividePolarToRef<T extends PolarCoordinates>(left: PolarCoordinates, right: PolarCoordinates, result: T): T` — Divides two polar-coordinate values component-wise.
- `divideSphericalToRef<T extends SphericalCoordinates>(left: SphericalCoordinates, right: SphericalCoordinates, result: T): T` — Divides two spherical-coordinate values component-wise.
- `dotVec3(a: Vec3, b: Vec3): number` — Compute the dot product of two vectors.
- `eulerXYZToQuatTuple(rx: number, ry: number, rz: number): [number, number, number, number]` — Euler XYZ → quaternion (intrinsic XYZ order).
- `expDampFactor(deltaSeconds: number, factor: number): number` — Exponential damping weight for one frame, matching the frame-rate-independent easing used by core ArcRotateCamera: `1 - 2^(-deltaSeconds / factor)`.
- `getWhiteBalanceMatrix(temperatureKelvin: number, tint: number): Float32Array`
- `inverseLerp(a: number, b: number, value: number): number` — Return the parameter of `value` between either-ordered endpoints, clamped to [0, 1]; identical endpoints return 0.
- `invertMat4(input: Mat4): Mat4 | null` — Compute inverse of a Mat4.
- `lengthVec3(v: Vec3): number` — Compute the Euclidean length of a vector.
- `lerpAngleShortest(current: number, goal: number, t: number): number` — Blend an angle (radians) toward a goal along the shortest arc, correctly handling wrap-around past `±PI` (e.g.
- `lerpVec3(a: Vec3, b: Vec3, t: number): Vec3` — Linearly interpolate from vector `a` to vector `b` by factor `t`.
- `lerpVec3InPlace(target: Vec3, b: Vec3, t: number): Vec3` — Linearly interpolate `target` toward `b` by factor `t`.
- `lerpVec3ToRef(a: Vec3, b: Vec3, t: number, out: Vec3): Vec3` — Linearly interpolate from vector `a` to vector `b` by factor `t` into `out`.
- `linearToSrgbByte(v: number): number` — Convert linear [0,1] to sRGB [0,255] using the IEC 61966-2-1 transfer curve.
- `maximizeMat4InPlace<T extends Mat4 | Float32Array | Float64Array>(target: T, other: ArrayLike<number>): T` — Replaces every element of `target` with the larger value from `target` and `other`.
- `multiplyMat4(a: Mat4, b: Mat4): Mat4` — Multiply two Mat4: out = a * b (column-major).
- `multiplyMat4IntoBuffer(dst: Float32Array | Float64Array, d: number, a: Mat4 | Float32Array | Float64Array, i: number, b: Mat4 | Float32Array | Float64Array, j: number): void` — Multiply `a[i..i+16] * b[j..j+16]` (column-major, same order as `multiplyMat4(a, b)`) into `dst[d..d+16]` without allocating.
- `multiplyPolarToRef<T extends PolarCoordinates>(left: PolarCoordinates, right: PolarCoordinates, result: T): T` — Multiplies two polar-coordinate values component-wise.
- `multiplySphericalToRef<T extends SphericalCoordinates>(left: SphericalCoordinates, right: SphericalCoordinates, result: T): T` — Multiplies two spherical-coordinate values component-wise.
- `negateVec3(v: Vec3): Vec3` — Negate every vector component.
- `negateVec3InPlace(target: Vec3): Vec3` — Negate `target` in place.
- `negateVec3ToRef(v: Vec3, out: Vec3): Vec3` — Negate every vector component into `out`.
- `normalizeVec2ToRef<T extends Vec2>(source: Vec2, result: T): T` — Writes the unit-length form of `source` into `result`.
- `normalizeVec3(v: Vec3): Vec3` — Normalize a `Vec3` object, returning `{ x: 0, y: 0, z: 0 }` for degenerate input.
- `normalizeVec3InPlace(target: Vec3, epsilon?: number): Vec3` — Normalize `target` in place, writing zero for degenerate input.
- `normalizeVec3ToRef(v: Vec3, out: Vec3, epsilon?: number): Vec3` — Normalize `v` into `out`, writing zero for degenerate input.
- `normalizeVec3TupleOrUp(x: number, y: number, z: number, epsilon?: number): Vec3Tuple` — Normalizes the vector `(x, y, z)` to unit length.
- `packedSrgbToLinearRgba(packed: number, alpha?: number): readonly [number, number, number, number]` — Convert a packed 0xRRGGBB sRGB color to a linear-RGBA tuple suitable for text-renderer `defaultColor` / `PlacedGlyph.color`.
- `polarFromVec2ToRef<T extends PolarCoordinates>(vector: Vec2, result: T): T` — Writes the polar representation of `vector` into `result`.
- `polarToVec2ToRef<T extends Vec2>(polar: PolarCoordinates, result: T): T` — Writes the rectangular representation of `polar` into `result`.
- `quatToBabylonAlphaBetaGammaToRef<T extends Vec3>(qx: number, qy: number, qz: number, qw: number, out: T): T` — Write Babylon.js alpha/beta/gamma Euler angles from a quaternion.
- `quatToBabylonEulerToRef<T extends Vec3>(qx: number, qy: number, qz: number, qw: number, out: T): T` — Write Babylon.js pitch/yaw/roll Euler angles from a quaternion.
- `quatToEulerXYZTuple(qx: number, qy: number, qz: number, qw: number): [number, number, number]` — Quaternion → Euler XYZ (inverse of eulerXYZToQuatTuple).
- `sampleArcThroughThreePoints(first: Vec3, second: Vec3, third: Vec3, steps?: number, closed?: boolean, fullCircle?: boolean): Vec3[]` — Samples the circular arc passing through three points with Babylon.js `Curve3.ArcThru3Points` semantics.
- `sampleCatmullRomSpline(points: readonly Vec3[], pointsPerSegment: number, closed?: boolean): Vec3[]` — Samples a Catmull-Rom spline, optionally wrapping its control points into a closed loop.
- `sampleHermiteSpline(p1: Vec3, t1: Vec3, p2: Vec3, t2: Vec3, segmentCount: number): Vec3[]` — Samples a cubic Hermite spline into `segmentCount + 1` points.
- `scaleBoundsFromCenterToRef<TMin extends Vec3, TMax extends Vec3>(minimum: Vec3, maximum: Vec3, center: Vec3, factor: number, resultMinimum: TMin, resultMaximum: TMax): void` — Scales axis-aligned bounds around `center`, preserving their per-axis shape.
- `scalePolarToRef<T extends PolarCoordinates>(polar: PolarCoordinates, scale: number, result: T): T` — Scales both components of a polar-coordinate value.
- `scaleSphericalToRef<T extends SphericalCoordinates>(spherical: SphericalCoordinates, scale: number, result: T): T` — Scales every component of a spherical-coordinate value.
- `scaleVec3(v: Vec3, s: number): Vec3` — Multiply every component of `v` by scalar `s`.
- `scaleVec3InPlace(target: Vec3, s: number): Vec3` — Multiply every component of `target` by scalar `s`.
- `scaleVec3ToRef(v: Vec3, s: number, out: Vec3): Vec3` — Multiply every component of `v` by scalar `s` into `out`.
- `setMat4Translation<T extends Mat4 | Float32Array | Float64Array>(matrix: T, x: number, y: number, z: number): T` — Set the translation components of a 4x4 matrix in place.
- `slerpVec3ToRef<T extends Vec3>(start: Vec3, end: Vec3, amount: number, result: T): T` — Spherically interpolates vector direction and linearly interpolates magnitude.
- `sphericalFromVec3ToRef<T extends SphericalCoordinates>(vector: Vec3, result: T): T` — Writes the spherical representation of `vector` into `result`.
- `sphericalToVec3ToRef<T extends Vec3>(spherical: SphericalCoordinates, result: T): T` — Writes the rectangular representation of `spherical` into `result`.
- `srgbByteToLinear(b: number): number` — Inverse of `linearToSrgbByte` — sRGB byte [0,255] → linear [0,1].
- `subtractPolarToRef<T extends PolarCoordinates>(left: PolarCoordinates, right: PolarCoordinates, result: T): T` — Subtracts two polar-coordinate values component-wise.
- `subtractSphericalToRef<T extends SphericalCoordinates>(left: SphericalCoordinates, right: SphericalCoordinates, result: T): T` — Subtracts two spherical-coordinate values component-wise.
- `subtractVec3(a: Vec3, b: Vec3): Vec3` — Subtract vector `b` from vector `a` component-wise.
- `subtractVec3InPlace(target: Vec3, b: Vec3): Vec3` — Subtract `b` from `target`.
- `subtractVec3ToRef(a: Vec3, b: Vec3, out: Vec3): Vec3` — Subtract vector `b` from vector `a` into `out`.
- `temperatureTintToXyz(temperatureKelvin: number, tint: number): Vec3Tuple_2`
- `transformCoordinatesToRef(x: number, y: number, z: number, m: Mat4 | Float32Array | Float64Array, out: Vec3): void` — Transform the point `(x, y, z)` by the column-major 4x4 matrix `m` (including the perspective divide), writing the world-space result into `out`.
- `transformNormalToRef(x: number, y: number, z: number, m: Mat4 | Float32Array | Float64Array, out: Vec3): void` — Transform the direction `(x, y, z)` by the upper 3x3 (rotation/scale, no translation) of the column-major matrix `m`, writing the result into `out`.
- `tryInvertMat4ToRef(input: Mat4 | Float32Array | Float64Array, result: Float32Array | Float64Array): boolean` — Write the inverse of `input` into `result` without allocating, and return whether it succeeded.
- `vec3(x: number, y: number, z: number): Vec3` — Create a plain `{ x, y, z }` vector object.
- `writeLookAtMat4LHIntoBuffer(out: Float32Array | Float64Array, eye: Vec3, target: Vec3, up: Vec3): void` — Write an LH look-at view matrix into `out` without allocating.
- `writeMat4FromLookDirectionLHIntoBuffer<T extends Float32Array | Float64Array>(out: T, forward: Vec3, up: Vec3): T` — Write an orientation matrix that maps local +Z to `forward` and local +Y to `up`.
- `writeMat4FromLookDirectionRHIntoBuffer<T extends Float32Array | Float64Array>(out: T, forward: Vec3, up: Vec3): T` — Write an orientation matrix that maps local -Z to `forward` and local +Y to `up`.
- `writeMat4FromQuatIntoBuffer<T extends Float32Array | Float64Array>(out: T, qx: number, qy: number, qz: number, qw: number): T` — Write a rotation matrix from a quaternion into an existing matrix buffer.
- `writeQuatFromRotationMat4IntoRef<T extends Quat>(matrix: Mat4, out: T): T` — Write a unit quaternion from the rotation part of a column-major 4x4 matrix into caller-owned storage.
- `writeVec3(out: Float32Array, offset: number, v: Vec3): void` — Write Vec3 into a Float32Array at the given byte offset (for uniform buffers).

## Constants

- `const MaxTintMagnitude`
- `const MinTemperatureKelvin: number`
- `const Vec3Up: Readonly<Vec3>` — Unit vector pointing up on the positive Y axis.

## Classes

- `class ObservableQuat implements Quat` — A 4-component quaternion whose `x`/`y`/`z`/`w` setters fire an `onDirty` callback when a component actually changes, letting the hierarchy system detect rotation updates.
- `class ObservableVec3 implements Vec3`

## Interfaces

- `interface DecomposedTransform` — Result of `decomposeMat4`: a TRS triple.
- `interface Mat4` — 4x4 column-major matrix (16 elements).
- `interface PolarCoordinates` — Polar-coordinate value accepted by the pure polar helpers.
- `interface Quat` — Quaternion rotation
- `interface SphericalCoordinates` — Spherical-coordinate value accepted by the pure spherical helpers.
- `interface Vec2` — 2-component vector (uv, screen-space, 2D scale)
- `interface Vec3` — 3-component vector (position, direction, color)

## Types

- `type Aabb = [min: [number, number, number], max: [number, number, number]]` — Axis-aligned bounding box represented as `[min, max]` XYZ tuples.
- `type Vec3Tuple = [number, number, number]` — 3-component vector as a fixed-length `[x, y, z]` tuple.

