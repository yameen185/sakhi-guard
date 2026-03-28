/**
 * Pose Comparison Engine — Angle-Based Analysis with Real-Time Coaching
 *
 * ALL COMPUTATION IS CLIENT-SIDE — zero data leaves the device.
 *
 * Architecture:
 *   1. calculateAngle()  — Stable dot-product angle calculation
 *   2. AngleSmoother     — Ring buffer that averages last N frames per joint
 *   3. comparePose()     — Core engine: angle check → score → coaching
 *   4. Scoring           — Non-linear curve (forgiving near threshold, harsh far away)
 *
 * WHY ANGLES OVER COORDINATES:
 *   Angles are invariant to camera distance, user height, and frame position.
 *   A 90° knee bend reads as 90° whether you're close or far from the camera.
 */

import { JointAngle } from "./target-poses";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Landmark {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export interface JointFeedback {
  label: string;
  isCorrect: boolean;
  currentAngle: number;
  targetAngle: number;
  deviation: number;
  /** 0–100 score for THIS joint (used for gradient coloring) */
  jointScore: number;
  /** Landmark indices forming this angle (vertex = index 1) */
  joints: [number, number, number];
  /**
   * i18n key to look up in t.coaching for the directional coaching message.
   * null when the joint is correct.
   */
  coachingKey: string | null;
  /** Priority for display ordering (higher = more important) */
  priority: number;
}

export interface PoseComparisonResult {
  isCorrect: boolean;
  /** Overall score 0–100 */
  score: number;
  feedback: JointFeedback[];
  /** Set of landmark indices that are incorrect (for skeleton highlighting) */
  incorrectJoints: Set<number>;
  /** Per-landmark score 0–100 for gradient skeleton coloring */
  jointScoreMap: Map<number, number>;
  /**
   * Top coaching messages to show the user (max 3).
   * Each entry is an i18n key to look up in t.coaching.
   * Sorted by priority — most important correction first.
   */
  topCoachingKeys: string[];
}

// ─── Angle Math ───────────────────────────────────────────────────────────────

/**
 * Calculate the angle at vertex B formed by rays BA and BC.
 *
 * Uses the dot-product formula:
 *   cos(θ) = (BA · BC) / (|BA| × |BC|)
 *
 * This is more numerically stable than atan2 subtraction because:
 *   - No wraparound ambiguity at ±180°
 *   - Cosine is clamped to [-1, 1] to prevent NaN from float rounding
 *   - Degenerate cases (zero-length vectors) return 0° instead of NaN
 *
 * Returns angle in degrees [0, 180].
 */
export function calculateAngle(a: Landmark, b: Landmark, c: Landmark): number {
  const bax = a.x - b.x;
  const bay = a.y - b.y;
  const bcx = c.x - b.x;
  const bcy = c.y - b.y;

  const dot = bax * bcx + bay * bcy;
  const magBA = Math.sqrt(bax * bax + bay * bay);
  const magBC = Math.sqrt(bcx * bcx + bcy * bcy);

  // Guard against division by zero (degenerate triangle)
  if (magBA < 1e-6 || magBC < 1e-6) return 0;

  // Clamp to [-1, 1] to prevent NaN from floating-point overshoot
  const cosine = Math.max(-1, Math.min(1, dot / (magBA * magBC)));
  return (Math.acos(cosine) * 180) / Math.PI;
}

// ─── Angle Smoother ───────────────────────────────────────────────────────────

/**
 * Ring buffer that averages the last N angle readings per joint.
 *
 * WHY: Raw MediaPipe landmarks jitter ±2–5° frame-to-frame even when
 * the user holds perfectly still. Without smoothing, the UI flickers
 * between "Correct" and "Adjust" every few frames. A 7-frame moving
 * average eliminates this while adding <100ms perceived latency at 30fps.
 *
 * PERFORMANCE: One Map lookup + one division per joint per frame.
 * The buffer is a fixed-size array (no allocations in the hot path).
 */
const SMOOTH_WINDOW = 7;
const THRESHOLD_TOLERANCE_MULTIPLIER = 1.25;
const SCORE_FALLOFF_MULTIPLIER = 2.6;

export class AngleSmoother {
  private buffers = new Map<string, { values: number[]; index: number }>();

  /**
   * Push a new raw angle and return the smoothed (averaged) value.
   * The key should uniquely identify the joint-angle (e.g., joint triple).
   */
  smooth(key: string, rawAngle: number): number {
    let buf = this.buffers.get(key);
    if (!buf) {
      buf = { values: new Array(SMOOTH_WINDOW).fill(rawAngle), index: 0 };
      this.buffers.set(key, buf);
    }

    buf.values[buf.index] = rawAngle;
    buf.index = (buf.index + 1) % SMOOTH_WINDOW;

    let sum = 0;
    for (let i = 0; i < SMOOTH_WINDOW; i++) sum += buf.values[i];
    return sum / SMOOTH_WINDOW;
  }

  reset(): void {
    this.buffers.clear();
  }
}

// ─── Scoring ──────────────────────────────────────────────────────────────────

/**
 * Non-linear score curve for a single joint.
 *
 * Instead of linear deduction, this uses a smooth curve that is:
 *   - Forgiving near the threshold (gentle rolloff)
 *   - Harsh when far from the target (steep drop)
 *
 * The formula:  score = 100 × max(0, 1 - (deviation / (threshold × 2.6))²)
 *
 * At 0 deviation  → 100
 * At threshold    → ~85  (still "pretty good")
 * At 2.6×threshold → 0   (fully wrong)
 *
 * This feels much more natural than linear deduction, where being
 * 1° past threshold suddenly drops you from "good" to "bad".
 */
function jointScore(deviation: number, threshold: number): number {
  const maxDeviation = threshold * SCORE_FALLOFF_MULTIPLIER;
  const ratio = Math.min(deviation / maxDeviation, 1);
  return Math.round(100 * Math.max(0, 1 - ratio * ratio));
}

// ─── Coaching Logic ───────────────────────────────────────────────────────────

/**
 * Pick the correct directional coaching key for a single joint.
 *
 * The key difference from the old system: instead of just "X° off",
 * we know WHETHER the angle is too big or too small, and return
 * a specific coaching instruction.
 *
 * Example: For squat knee angle, target 90°:
 *   - User at 130° (angle too large = legs too straight) → "squat_knee_bend"
 *   - User at  60° (angle too small = overbent)          → "squat_knee_overbent"
 */
function pickCoachingKey(
  currentAngle: number,
  spec: JointAngle,
  threshold: number
): string | null {
  const deviation = Math.abs(currentAngle - spec.targetAngle);
  if (deviation <= threshold) return null;

  return currentAngle > spec.targetAngle ? spec.feedbackOver : spec.feedbackUnder;
}

// ─── Core Comparison ──────────────────────────────────────────────────────────

/**
 * Compare the user's detected landmarks against a target pose (or phase).
 *
 * Accepts any object with an `angles` array — this allows both full TargetPose
 * objects (for hold exercises) and PosePhase objects (for movement phases like
 * jab guard/extend) to be compared with the same engine. No duplicate logic.
 *
 * Returns:
 *   - Per-joint feedback with score, coaching key, and angle data
 *   - Overall score (weighted by priority)
 *   - Set of incorrect landmark indices (for skeleton highlighting)
 *   - Per-landmark score map (for gradient coloring)
 *   - Top 3 coaching keys sorted by priority
 *
 * CLIENT-SIDE ONLY. Landmarks come from MediaPipe running in the browser.
 * The comparison result stays in React state (browser memory).
 */
export function comparePose(
  landmarks: Landmark[],
  targetPose: { angles: JointAngle[] },
  smoother?: AngleSmoother
): PoseComparisonResult {
  const feedback: JointFeedback[] = [];
  const incorrectJoints = new Set<number>();
  const jointScoreMap = new Map<number, number>();

  let weightedScoreSum = 0;
  let weightSum = 0;

  for (const spec of targetPose.angles) {
    const [iA, iB, iC] = spec.joints;
    const a = landmarks[iA];
    const b = landmarks[iB];
    const c = landmarks[iC];

    if (!a || !b || !c) continue;

    // Skip low-visibility joints (e.g., occluded by body)
    const minVis = Math.min(a.visibility ?? 1, b.visibility ?? 1, c.visibility ?? 1);
    if (minVis < 0.3) continue;

    // Raw angle at the vertex (point B)
    let currentAngle = calculateAngle(a, b, c);

    // Apply smoothing to eliminate frame-to-frame jitter
    if (smoother) {
      const key = `${iA}_${iB}_${iC}`;
      currentAngle = smoother.smooth(key, currentAngle);
    }

    const effectiveThreshold = spec.threshold * THRESHOLD_TOLERANCE_MULTIPLIER;
    const deviation = Math.abs(currentAngle - spec.targetAngle);
    const isCorrect = deviation <= effectiveThreshold;
    const score = jointScore(deviation, effectiveThreshold);

    if (!isCorrect) {
      for (const j of spec.joints) incorrectJoints.add(j);
    }

    // Track per-landmark scores for gradient coloring.
    // If a landmark appears in multiple angles, keep the WORST score.
    for (const j of spec.joints) {
      const existing = jointScoreMap.get(j);
      if (existing === undefined || score < existing) {
        jointScoreMap.set(j, score);
      }
    }

    // Priority-weighted score accumulation
    weightedScoreSum += score * spec.priority;
    weightSum += spec.priority;

    feedback.push({
      label: spec.label,
      isCorrect,
      currentAngle: Math.round(currentAngle),
      targetAngle: spec.targetAngle,
      deviation: Math.round(deviation),
      jointScore: score,
      joints: spec.joints,
      coachingKey: pickCoachingKey(currentAngle, spec, effectiveThreshold),
      priority: spec.priority,
    });
  }

  const overallScore = weightSum > 0
    ? Math.round(Math.max(0, Math.min(100, weightedScoreSum / weightSum)))
    : 0;

  const allCorrect = feedback.length > 0 && feedback.every((f) => f.isCorrect);

  // Select top 3 coaching messages, sorted by priority (highest first).
  // Deduplicate: if both knees need "bend more", show it only once.
  const seen = new Set<string>();
  const topCoachingKeys: string[] = [];
  const sortedByPriority = [...feedback]
    .filter((f) => f.coachingKey !== null)
    .sort((a, b) => b.priority - a.priority);

  for (const f of sortedByPriority) {
    if (topCoachingKeys.length >= 3) break;
    if (f.coachingKey && !seen.has(f.coachingKey)) {
      seen.add(f.coachingKey);
      topCoachingKeys.push(f.coachingKey);
    }
  }

  return {
    isCorrect: allCorrect,
    score: overallScore,
    feedback,
    incorrectJoints,
    jointScoreMap,
    topCoachingKeys,
  };
}
