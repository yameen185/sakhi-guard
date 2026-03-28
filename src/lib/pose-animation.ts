/**
 * Ghost Skeleton Animation System
 *
 * Renders a translucent "ghost" skeleton that demonstrates the target movement.
 * The user watches the ghost and mirrors it with their own body.
 *
 * ALL RENDERING IS CLIENT-SIDE — the ghost is drawn to a local <canvas>.
 *
 * Architecture:
 *   1. Define keyframes as normalized landmark positions (same 0–1 space as MediaPipe)
 *   2. Interpolate between keyframes based on elapsed time
 *   3. Return the interpolated landmarks for drawing
 *
 * The ghost only defines landmarks 11–28 (upper + lower body joints relevant
 * to the exercise). Face landmarks are omitted for privacy symbolism.
 */

import type { Landmark } from "./pose-comparison";

// ─── Types ────────────────────────────────────────────────────────────────────

interface GhostKeyframe {
  /** Progress through the animation cycle, 0.0 to 1.0 */
  progress: number;
  /** Human-readable phase name for debugging */
  description: string;
  /**
   * Landmark positions at this keyframe.
   * Keyed by MediaPipe landmark index. Only body joints (11–28) needed.
   * Coordinates are normalized 0–1 (same as MediaPipe output).
   */
  joints: Record<number, { x: number; y: number }>;
}

export interface MovementAnimation {
  name: string;
  /** Total cycle duration in milliseconds */
  duration: number;
  loop: boolean;
  keyframes: GhostKeyframe[];
}

// ─── Interpolation ────────────────────────────────────────────────────────────

/**
 * Compute the ghost landmark positions at the given elapsed time.
 *
 * Uses linear interpolation between the two surrounding keyframes.
 * This is intentionally simple — cubic easing would add complexity
 * with minimal visual benefit for a coaching overlay.
 *
 * Returns Landmark[] suitable for drawGhostSkeleton().
 * Landmarks not defined in the keyframes are returned with visibility 0
 * so they're skipped during drawing.
 */
export function interpolateGhost(
  animation: MovementAnimation,
  elapsedMs: number
): Landmark[] {
  const { duration, loop, keyframes } = animation;

  // Current progress through the cycle (0–1)
  let t: number;
  if (loop) {
    t = (elapsedMs % duration) / duration;
  } else {
    t = Math.min(elapsedMs / duration, 1);
  }

  // Find the two surrounding keyframes
  let kfBefore = keyframes[0];
  let kfAfter = keyframes[keyframes.length - 1];

  for (let i = 0; i < keyframes.length - 1; i++) {
    if (t >= keyframes[i].progress && t <= keyframes[i + 1].progress) {
      kfBefore = keyframes[i];
      kfAfter = keyframes[i + 1];
      break;
    }
  }

  // Interpolation factor between the two keyframes
  const span = kfAfter.progress - kfBefore.progress;
  const localT = span > 0 ? (t - kfBefore.progress) / span : 0;

  // Smooth ease-in-out for natural movement feel
  const eased = smoothstep(localT);

  // Build the full landmark array (33 landmarks, most invisible)
  const landmarks: Landmark[] = [];
  for (let i = 0; i < 33; i++) {
    const before = kfBefore.joints[i];
    const after = kfAfter.joints[i];

    if (before && after) {
      landmarks.push({
        x: before.x + (after.x - before.x) * eased,
        y: before.y + (after.y - before.y) * eased,
        z: 0,
        visibility: 1,
      });
    } else {
      landmarks.push({ x: 0, y: 0, z: 0, visibility: 0 });
    }
  }

  return landmarks;
}

/**
 * Hermite smoothstep: ease-in-out curve.
 * Makes the ghost movement feel natural instead of mechanical.
 */
function smoothstep(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

/**
 * Returns which phase label the ghost is currently demonstrating.
 * Used by the UI to show "Guard" / "Extend" / "Return" labels.
 */
export function getCurrentPhaseLabel(animation: MovementAnimation, elapsedMs: number): string {
  const t = ((elapsedMs % animation.duration) / animation.duration);
  const keyframes = animation.keyframes;

  for (let i = keyframes.length - 1; i >= 0; i--) {
    if (t >= keyframes[i].progress) {
      return keyframes[i].description;
    }
  }
  return keyframes[0].description;
}

// ─── Jab Animation Keyframes ──────────────────────────────────────────────────

/**
 * Jab ghost animation — left-hand straight punch from a fighter's stance.
 *
 * The ghost is positioned in a slight left-forward stance so the punch
 * extension is clearly visible in the 2D front-camera view.
 *
 * Timing:
 *   0.00 → Guard (start)
 *   0.30 → Extend (fast punch out)
 *   0.50 → Extend (hold at full extension for clarity)
 *   0.75 → Guard (bring hand back)
 *   1.00 → Guard (brief pause before next cycle)
 *
 * The fast-out / hold / bring-back rhythm matches real jab timing.
 */

const GUARD_JOINTS: Record<number, { x: number; y: number }> = {
  11: { x: 0.40, y: 0.34 },  // L shoulder (lead, slightly forward)
  12: { x: 0.58, y: 0.35 },  // R shoulder (rear)
  13: { x: 0.34, y: 0.43 },  // L elbow (bent, tucked)
  14: { x: 0.63, y: 0.43 },  // R elbow (bent, tucked)
  15: { x: 0.38, y: 0.30 },  // L wrist (near chin — guard)
  16: { x: 0.57, y: 0.30 },  // R wrist (near chin — guard)
  23: { x: 0.42, y: 0.57 },  // L hip
  24: { x: 0.56, y: 0.57 },  // R hip
  25: { x: 0.41, y: 0.74 },  // L knee (slight bend)
  26: { x: 0.57, y: 0.74 },  // R knee
  27: { x: 0.40, y: 0.91 },  // L ankle
  28: { x: 0.58, y: 0.91 },  // R ankle
};

const EXTEND_JOINTS: Record<number, { x: number; y: number }> = {
  11: { x: 0.39, y: 0.34 },  // L shoulder (rotated forward)
  12: { x: 0.59, y: 0.35 },  // R shoulder
  13: { x: 0.27, y: 0.34 },  // L elbow (extending — nearly straight)
  14: { x: 0.63, y: 0.43 },  // R elbow (stays in guard!)
  15: { x: 0.19, y: 0.34 },  // L wrist (PUNCHED forward)
  16: { x: 0.57, y: 0.30 },  // R wrist (stays near chin!)
  23: { x: 0.43, y: 0.57 },  // L hip (slight rotation)
  24: { x: 0.56, y: 0.57 },  // R hip
  25: { x: 0.42, y: 0.74 },  // L knee
  26: { x: 0.57, y: 0.74 },  // R knee
  27: { x: 0.41, y: 0.91 },  // L ankle
  28: { x: 0.58, y: 0.91 },  // R ankle
};

export const JAB_ANIMATION: MovementAnimation = {
  name: "jab",
  duration: 2800,
  loop: true,
  keyframes: [
    { progress: 0.00, description: "Guard",  joints: GUARD_JOINTS },
    { progress: 0.30, description: "Extend", joints: EXTEND_JOINTS },
    { progress: 0.50, description: "Extend", joints: EXTEND_JOINTS },
    { progress: 0.75, description: "Return", joints: GUARD_JOINTS },
    { progress: 1.00, description: "Guard",  joints: GUARD_JOINTS },
  ],
};

/** Registry of all movement animations, keyed by exercise ID. */
export const MOVEMENT_ANIMATIONS: Record<string, MovementAnimation> = {
  jab: JAB_ANIMATION,
};
