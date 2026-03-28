/**
 * Movement Phase Tracker — State Machine for Multi-Phase Exercises
 *
 * Detects which phase of a movement the user is currently in by
 * calling comparePose() against each phase's angle definitions.
 * This REUSES the existing comparison engine — no duplicate logic.
 *
 * State Machine (for Jab):
 *
 *   IDLE ──(guard matched)──▶ GUARD ──(extend matched)──▶ EXTEND
 *     ▲                                                       │
 *     │                      (guard matched again = 1 cycle)  │
 *     └──────────────────────── COMPLETE ◀────────────────────┘
 *
 * After COMPLETE, it immediately returns to GUARD for the next cycle.
 * A "match" requires score ≥ PHASE_THRESHOLD (default 55%).
 *
 * ALL COMPUTATION IS CLIENT-SIDE — zero data leaves the device.
 */

import { comparePose, AngleSmoother, PoseComparisonResult } from "./pose-comparison";
import type { Landmark } from "./pose-comparison";
import type { PosePhase } from "./target-poses";

// ─── Types ────────────────────────────────────────────────────────────────────

export type MovementPhase = "idle" | "guard" | "extend" | "complete";

export interface MovementState {
  phase: MovementPhase;
  cyclesCompleted: number;
  /** Whether a cycle JUST completed this frame (for triggering UI feedback) */
  justCompleted: boolean;
  /** The comparison result for the CURRENT phase target */
  comparison: PoseComparisonResult;
  /** Human-readable name of the current phase target */
  currentPhaseName: string;
}

// ─── Tracker ──────────────────────────────────────────────────────────────────

/**
 * Minimum overall score (0–100) for a phase to be considered "matched."
 *
 * Set at 55 — forgiving enough for beginners while still requiring
 * recognizable form. The non-linear scoring curve in pose-comparison.ts
 * means 55% corresponds to roughly "all joints within 1.5× threshold."
 */
const PHASE_THRESHOLD = 55;

/**
 * Minimum frames a phase must be held before transitioning.
 * Prevents accidental transitions from a single noisy frame.
 * At 30fps, 3 frames = ~100ms — imperceptible delay but stable.
 */
const MIN_HOLD_FRAMES = 3;

export class MovementTracker {
  private phase: MovementPhase = "idle";
  private cyclesCompleted = 0;
  private holdCounter = 0;
  private lastMatchedPhase: string | null = null;

  /**
   * Process one frame of landmarks against the movement phases.
   *
   * @param landmarks — Current MediaPipe landmarks (client-side only)
   * @param phases — The movement's phase definitions [guard, extend]
   * @param smoother — Optional angle smoother for jitter reduction
   */
  update(
    landmarks: Landmark[],
    phases: PosePhase[],
    smoother?: AngleSmoother
  ): MovementState {
    if (phases.length < 2) {
      return this.buildState(phases[0]?.name ?? "", this.emptyComparison());
    }

    const guardPhase = phases[0];
    const extendPhase = phases[1];

    const guardResult = comparePose(landmarks, guardPhase, smoother);
    const extendResult = comparePose(landmarks, extendPhase, smoother);

    let justCompleted = false;
    let comparison: PoseComparisonResult;
    let currentPhaseName: string;

    switch (this.phase) {
      case "idle": {
        comparison = guardResult;
        currentPhaseName = guardPhase.name;

        if (guardResult.score >= PHASE_THRESHOLD) {
          this.bumpHold("guard");
          if (this.holdCounter >= MIN_HOLD_FRAMES) {
            this.phase = "guard";
            this.holdCounter = 0;
          }
        } else {
          this.holdCounter = 0;
        }
        break;
      }

      case "guard": {
        comparison = extendResult;
        currentPhaseName = extendPhase.name;

        if (extendResult.score >= PHASE_THRESHOLD) {
          this.bumpHold("extend");
          if (this.holdCounter >= MIN_HOLD_FRAMES) {
            this.phase = "extend";
            this.holdCounter = 0;
          }
        } else {
          this.holdCounter = 0;
          // If they've completely lost form, go back to idle
          if (guardResult.score < 30) {
            this.phase = "idle";
          }
        }
        break;
      }

      case "extend": {
        comparison = guardResult;
        currentPhaseName = guardPhase.name;

        if (guardResult.score >= PHASE_THRESHOLD) {
          this.bumpHold("return");
          if (this.holdCounter >= MIN_HOLD_FRAMES) {
            this.cyclesCompleted++;
            justCompleted = true;
            this.phase = "guard"; // Ready for next cycle
            this.holdCounter = 0;
          }
        } else {
          this.holdCounter = 0;
        }
        break;
      }

      default: {
        comparison = guardResult;
        currentPhaseName = guardPhase.name;
      }
    }

    return {
      phase: this.phase,
      cyclesCompleted: this.cyclesCompleted,
      justCompleted,
      comparison,
      currentPhaseName,
    };
  }

  /** Increment hold counter only if same phase as last frame. */
  private bumpHold(phaseId: string): void {
    if (this.lastMatchedPhase === phaseId) {
      this.holdCounter++;
    } else {
      this.holdCounter = 1;
      this.lastMatchedPhase = phaseId;
    }
  }

  reset(): void {
    this.phase = "idle";
    this.cyclesCompleted = 0;
    this.holdCounter = 0;
    this.lastMatchedPhase = null;
  }

  private buildState(name: string, comparison: PoseComparisonResult): MovementState {
    return {
      phase: this.phase,
      cyclesCompleted: this.cyclesCompleted,
      justCompleted: false,
      comparison,
      currentPhaseName: name,
    };
  }

  private emptyComparison(): PoseComparisonResult {
    return {
      isCorrect: false,
      score: 0,
      feedback: [],
      incorrectJoints: new Set(),
      jointScoreMap: new Map(),
      topCoachingKeys: [],
    };
  }
}
