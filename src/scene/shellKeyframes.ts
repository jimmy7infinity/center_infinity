import * as THREE from 'three'
import { pageState } from '../lib/pages'
import type { PlanetKind } from './lunarSurface'

const DEG = Math.PI / 180
const FOV_HALF = 21 * DEG

/** Nominal camera depth that the `fx`/`fy` composition fractions are authored against. */
const FRAME_REFERENCE_Z = 27

/**
 * Where one shell sits in the hero composition.
 *
 * `fx`/`fy` are composition fractions (0..1, y down) rather than world
 * coordinates: they are resolved against the live aspect ratio every frame, so
 * the same pose frames correctly on a phone and an ultrawide.
 *
 * `light` is the world-space direction **toward** the light source, matching the
 * Lambert convention where `dot(N, light)` is positive on the lit hemisphere.
 */
export type ShellPose = {
  fx: number
  fy: number
  z: number
  light: [number, number, number]
  intensity: number
}

export type ShellMotion = {
  id: 'A' | 'B' | 'C' | 'D'
  surfaceKind: PlanetKind
  /** Diameter as a fraction of the smaller viewport axis at `referenceZ`. */
  diameter: number
  referenceZ: number
  normalScale: number
  /**
   * Strength of the tiled micro-relief. The shells that come closest to camera
   * magnify the base map most, so they lean hardest on the detail tile.
   */
  detailScale: number
  tint: string
  segments: number
  lightColor: string
  terminator: number
  spinAxis: [number, number, number]
  /** Radians per second. */
  spinRate: number
  pose: ShellPose
}

/** Mutable output of {@link resolveShellPose}; reuse one instance per consumer. */
export type ShellSample = {
  position: THREE.Vector3
  lightDir: THREE.Vector3
  intensity: number
}

export type CameraPose = {
  position: THREE.Vector3
  target: THREE.Vector3
  fov: number
}

/** Vertical world span of the frustum at depth `z`, from the reference camera. */
function viewHeightAt(z: number): number {
  return 2 * (FRAME_REFERENCE_Z - z) * Math.tan(FOV_HALF)
}

/**
 * The composition is laid out in units of the *smaller* viewport axis.
 *
 * On landscape that is the height, which reproduces the desktop framing these
 * numbers were tuned against. On portrait it becomes the width, so the whole
 * cluster scales down to fit instead of overflowing the sides — which is what
 * used to bury the copy under an oversized moon on phones.
 */
function compositionUnit(z: number, aspect: number): number {
  const viewHeight = viewHeightAt(z)
  return Math.min(viewHeight * aspect, viewHeight)
}

/** Below this width the cover lifts the hero cluster from measured DOM space. */
const COVER_LAYOUT_BIAS_MAX_W = 767

const pairMotions = [
  () => SHELL_MOTIONS[1],
  () => SHELL_MOTIONS[2],
] as const

const layoutBiasCamera = new THREE.PerspectiveCamera()
const layoutBiasLook = new THREE.Vector3()
const layoutBiasWorld = new THREE.Vector3()
const layoutBiasLift = new THREE.Vector3()

let layoutBiasCache = { readAt: 0, value: 0, w: 0, h: 0 }

function screenYFromWorld(world: THREE.Vector3, aspect: number, height: number): number {
  layoutBiasCamera.fov = HERO_CAMERA.fov
  layoutBiasCamera.aspect = aspect
  layoutBiasCamera.position.set(
    HERO_CAMERA.position[0],
    HERO_CAMERA.position[1],
    HERO_CAMERA.position[2],
  )
  layoutBiasLook.set(HERO_CAMERA.target[0], HERO_CAMERA.target[1], HERO_CAMERA.target[2])
  layoutBiasCamera.lookAt(layoutBiasLook)
  layoutBiasCamera.updateMatrixWorld()
  layoutBiasCamera.updateProjectionMatrix()
  layoutBiasWorld.copy(world).project(layoutBiasCamera)
  return (1 - layoutBiasWorld.y) * 0.5 * height
}

function shellScreenSpan(
  motion: ShellMotion,
  aspect: number,
  height: number,
  bias: number,
): { top: number; bottom: number } {
  const { fx, fy, z } = motion.pose
  resolveFrame(fx, fy, z, aspect, layoutBiasWorld, bias)
  const centerY = screenYFromWorld(layoutBiasWorld, aspect, height)
  const radius = resolveShellRadius(motion, aspect)
  layoutBiasLift.copy(layoutBiasWorld).add(new THREE.Vector3(0, radius, 0))
  const topY = screenYFromWorld(layoutBiasLift, aspect, height)
  const radiusY = Math.abs(centerY - topY)
  return { top: centerY - radiusY, bottom: centerY + radiusY }
}

/** Centre of the B/C crescent pair in screen pixels (top origin). */
function pairCentreScreenY(aspect: number, height: number, bias: number): number {
  let top = Infinity
  let bottom = -Infinity
  for (const motion of pairMotions) {
    const span = shellScreenSpan(motion(), aspect, height, bias)
    top = Math.min(top, span.top)
    bottom = Math.max(bottom, span.bottom)
  }
  return (top + bottom) / 2
}

function clusterTopScreenY(aspect: number, height: number, bias: number): number {
  let top = Infinity
  for (const motion of SHELL_MOTIONS) {
    const span = shellScreenSpan(motion, aspect, height, bias)
    top = Math.min(top, span.top)
  }
  return top
}

function coverHeroFyBias(): number {
  if (pageState.index !== 0) return 0
  if (typeof window === 'undefined') return 0
  const w = window.innerWidth
  if (w > COVER_LAYOUT_BIAS_MAX_W) return 0

  const h = window.innerHeight
  const now = performance.now()
  if (
    now - layoutBiasCache.readAt < 200 &&
    layoutBiasCache.w === w &&
    layoutBiasCache.h === h
  ) {
    return layoutBiasCache.value
  }

  const status = document.querySelector('.ink-statusbar')
  const name = document.querySelector('.cover__name')
  if (!status || !name) return 0

  const headerBottom = status.getBoundingClientRect().bottom
  const nameTop = name.getBoundingClientRect().top
  if (nameTop <= headerBottom + 48) return 0

  const targetY = (headerBottom + nameTop) / 2
  const aspect = w / h
  const topMargin = 8

  let lo = 0
  let hi = 0.45
  for (let i = 0; i < 28; i++) {
    const mid = (lo + hi) / 2
    const centreY = pairCentreScreenY(aspect, h, mid)
    if (centreY > targetY) lo = mid
    else hi = mid
  }

  let bias = (lo + hi) / 2
  for (let i = 0; i < 16; i++) {
    const topY = clusterTopScreenY(aspect, h, bias)
    if (topY >= headerBottom + topMargin) break
    bias = Math.max(0, bias - 0.012)
  }

  layoutBiasCache = { readAt: now, value: bias, w, h }
  return bias
}

/**
 * Portrait keeps the cluster vertically centred (no extra lift) so fx/fy/z and
 * diameters match the desktop authoring — only the composition unit shrinks to
 * the viewport width, which scales the whole silhouette uniformly.
 */
function resolveFrame(
  fx: number,
  fy: number,
  z: number,
  aspect: number,
  out: THREE.Vector3,
  fyBias = coverHeroFyBias(),
): THREE.Vector3 {
  const unit = compositionUnit(z, aspect)
  return out.set((fx - 0.5) * unit, (0.5 - (fy - fyBias)) * unit, z)
}

export function resolveShellRadius(
  motion: ShellMotion,
  aspect: number,
): number {
  return (motion.diameter * compositionUnit(motion.referenceZ, aspect)) / 2
}

/**
 * Light directions. A negative `tiltZ` puts the source behind the shells so the
 * camera at +Z sees a rim crescent rather than a flat, fully-lit face.
 */
function above(tiltX = 0, tiltZ = -0.6): [number, number, number] {
  const v = new THREE.Vector3(tiltX, 1, tiltZ).normalize()
  return [v.x, v.y, v.z]
}

function below(tiltX = 0, tiltZ = -0.6): [number, number, number] {
  const v = new THREE.Vector3(tiltX, -1, tiltZ).normalize()
  return [v.x, v.y, v.z]
}

function pose(
  fx: number,
  fy: number,
  z: number,
  light: [number, number, number],
  intensity: number,
): ShellPose {
  return { fx, fy, z, light, intensity }
}

/**
 * Four nested crescents forming the logo. Depth is staged far→near
 * A → C → B → D so the 2D silhouette holds while the world spheres keep
 * flyable gaps between every pair.
 */
export const SHELL_MOTIONS: ShellMotion[] = [
  {
    id: 'A',
    surfaceKind: 'jupiter',
    diameter: 0.70,
    referenceZ: -21,
    normalScale: 0.52,
    detailScale: 0.72,
    tint: '#7e8798',
    segments: 96,
    lightColor: '#dce6f5',
    terminator: 0.18,
    spinAxis: [0.12, 1, 0.05],
    spinRate: -0.016,
    pose: pose(0.5, 0.42, -21, above(-0.12, -0.65), 0.76),
  },
  {
    id: 'B',
    surfaceKind: 'moon',
    diameter: 0.38,
    referenceZ: 10,
    normalScale: 0.58,
    detailScale: 0.62,
    tint: '#8e96a6',
    segments: 96,
    lightColor: '#dce6f5',
    terminator: 0.18,
    spinAxis: [0.15, 0.75, 0.65],
    spinRate: -0.038,
    pose: pose(0.5, 0.31, 10, above(0.05, -0.6), 0.88),
  },
  {
    id: 'C',
    surfaceKind: 'venus',
    diameter: 0.48,
    referenceZ: 0,
    normalScale: 0.54,
    detailScale: 0.66,
    tint: '#828a9a',
    segments: 96,
    lightColor: '#d0dced',
    terminator: 0.16,
    spinAxis: [0.85, 0.15, 0.1],
    spinRate: 0.026,
    pose: pose(0.5, 0.62, 0, below(0.08, -0.68), 0.75),
  },
  {
    id: 'D',
    surfaceKind: 'ice',
    diameter: 0.19,
    referenceZ: 16,
    normalScale: 0.56,
    detailScale: 0.58,
    tint: '#9aa4b4',
    segments: 96,
    lightColor: '#d0dced',
    terminator: 0.16,
    spinAxis: [0.45, 0.45, 0.75],
    spinRate: 0.052,
    pose: pose(0.5, 0.65, 16, below(-0.12, -0.58), 0.9),
  },
]

/**
 * Slight look-up so the crescent cluster sits a touch below centre. Framed
 * wider through the lens rather than by dollying back: the shells span ~37
 * units of depth, so moving the camera would shrink the near ones far more
 * than the far ones and break the mark's arrangement.
 */
export const HERO_CAMERA = {
  position: [0, -0.2, FRAME_REFERENCE_Z],
  target: [0, 1.15, -2],
  fov: 52,
} as const

/**
 * Resolve a shell's hero pose against the live aspect and write into `out`.
 * No heap allocations — keep one `ShellSample` per shell.
 *
 * The Center Infinity page does not shift these fractions. It draws this same
 * picture smaller, in the right half, with the cover's facing.
 */
export function resolveShellPose(
  motion: ShellMotion,
  aspect: number,
  out: ShellSample,
): void {
  const { fx, fy, z, light, intensity } = motion.pose
  resolveFrame(fx, fy, z, aspect, out.position)
  out.lightDir.set(light[0], light[1], light[2]).normalize()
  out.intensity = intensity
}
