/**
 * Target Pose Definitions — Angle-Based Pose Rule Engine
 *
 * Each pose defines key BODY ANGLES that the user should achieve.
 * Angles are measured in degrees at the vertex (middle joint) of three landmarks.
 *
 * Joint indices follow MediaPipe Pose Landmarker:
 * https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker
 *
 *  0 = nose
 *  7 = left ear,    8 = right ear
 * 11 = left shoulder, 12 = right shoulder
 * 13 = left elbow,   14 = right elbow
 * 15 = left wrist,   16 = right wrist
 * 23 = left hip,     24 = right hip
 * 25 = left knee,    26 = right knee
 * 27 = left ankle,   28 = right ankle
 *
 * WHY ANGLES OVER COORDINATES:
 * Angle-based comparison is invariant to the user's distance from the camera,
 * their height, and their position in the frame. A 90° knee bend is 90°
 * whether you're 2 feet or 10 feet from the camera.
 */

export interface JointAngle {
  joints: [number, number, number];
  targetAngle: number;
  threshold: number;
  label: string;
  feedbackOver: string;
  feedbackUnder: string;
  priority: number;
}

export type ExerciseCategory = "posture" | "yoga" | "mma";
export type ExerciseType = "hold" | "movement";

/**
 * A phase within a movement exercise (e.g., "guard" or "extend" within a jab).
 * Contains the same angle structure as a hold pose so it can be passed
 * directly to comparePose() for evaluation.
 */
export interface PosePhase {
  id: string;
  name: string;
  angles: JointAngle[];
}

export interface TargetPose {
  id: string;
  name: string;
  category: ExerciseCategory;
  /** "hold" = static pose (squat, tree). "movement" = multi-phase cycle (jab). */
  type: ExerciseType;
  /** For hold: the angles to check. For movement: the starting/guard angles. */
  angles: JointAngle[];
  /** Movement exercises define ordered phases. The tracker cycles through them. */
  phases?: PosePhase[];
}

/**
 * Category metadata for UI grouping.
 * The i18n label key is resolved in the training page.
 */
export const EXERCISE_CATEGORIES: { id: ExerciseCategory; labelKey: string; icon: string }[] = [
  { id: "posture", labelKey: "cat_posture", icon: "🏋️" },
  { id: "yoga", labelKey: "cat_yoga", icon: "🧘" },
  { id: "mma", labelKey: "cat_mma", icon: "🥊" },
];

// ─── Jab Phase Angle Definitions ──────────────────────────────────────────────

const JAB_GUARD_ANGLES: JointAngle[] = [
  {
    joints: [11, 13, 15], // L shoulder → elbow → wrist (lead arm bent)
    targetAngle: 55,
    threshold: 25,
    label: "Lead Elbow",
    feedbackOver: "jab_guard_elbow",
    feedbackUnder: "jab_guard_elbow_tight",
    priority: 10,
  },
  {
    joints: [12, 14, 16], // R shoulder → elbow → wrist (rear arm bent)
    targetAngle: 55,
    threshold: 25,
    label: "Rear Elbow",
    feedbackOver: "jab_guard_elbow",
    feedbackUnder: "jab_guard_elbow_tight",
    priority: 9,
  },
  {
    joints: [13, 11, 23], // L elbow → shoulder → hip (hands up)
    targetAngle: 50,
    threshold: 30,
    label: "Hands Up",
    feedbackOver: "jab_hands_higher",
    feedbackUnder: "jab_hands_lower",
    priority: 8,
  },
  {
    joints: [23, 25, 27], // L hip → knee → ankle (slight knee bend)
    targetAngle: 155,
    threshold: 20,
    label: "Knees",
    feedbackOver: "jab_knee_bend",
    feedbackUnder: "jab_knee_overbent",
    priority: 5,
  },
];

const JAB_EXTEND_ANGLES: JointAngle[] = [
  {
    joints: [11, 13, 15], // L shoulder → elbow → wrist (lead arm EXTENDED)
    targetAngle: 170,
    threshold: 22,
    label: "Punch Arm",
    feedbackOver: "jab_extend_more",
    feedbackUnder: "jab_extend_locked",
    priority: 10,
  },
  {
    joints: [12, 14, 16], // R shoulder → elbow → wrist (rear arm STAYS bent)
    targetAngle: 55,
    threshold: 25,
    label: "Guard Hand",
    feedbackOver: "jab_keep_guard",
    feedbackUnder: "jab_keep_guard_tight",
    priority: 9,
  },
  {
    joints: [14, 12, 24], // R elbow → shoulder → hip (rear hand stays near face)
    targetAngle: 50,
    threshold: 30,
    label: "Rear Guard",
    feedbackOver: "jab_rear_guard_up",
    feedbackUnder: "jab_rear_guard_down",
    priority: 7,
  },
  {
    joints: [23, 25, 27],
    targetAngle: 155,
    threshold: 20,
    label: "Knees",
    feedbackOver: "jab_knee_bend",
    feedbackUnder: "jab_knee_overbent",
    priority: 4,
  },
];

// ─── All Exercises ────────────────────────────────────────────────────────────

export const TARGET_POSES: TargetPose[] = [
  // ── Posture ──
  {
    id: "squat",
    name: "Squat",
    category: "posture",
    type: "hold",
    angles: [
      {
        joints: [23, 25, 27],
        targetAngle: 90,
        threshold: 25,
        label: "Left Knee",
        feedbackOver: "squat_knee_bend",
        feedbackUnder: "squat_knee_overbent",
        priority: 10,
      },
      {
        joints: [24, 26, 28],
        targetAngle: 90,
        threshold: 25,
        label: "Right Knee",
        feedbackOver: "squat_knee_bend",
        feedbackUnder: "squat_knee_overbent",
        priority: 10,
      },
      {
        joints: [11, 23, 25],
        targetAngle: 100,
        threshold: 25,
        label: "Back",
        feedbackOver: "squat_back_lean",
        feedbackUnder: "squat_back_upright",
        priority: 8,
      },
      {
        joints: [12, 24, 26],
        targetAngle: 100,
        threshold: 25,
        label: "Right Back",
        feedbackOver: "squat_back_lean",
        feedbackUnder: "squat_back_upright",
        priority: 6,
      },
      {
        joints: [23, 11, 13],
        targetAngle: 90,
        threshold: 40,
        label: "Arms",
        feedbackOver: "squat_arms_lower",
        feedbackUnder: "squat_arms_raise",
        priority: 3,
      },
    ],
  },

  // ── Yoga ──
  {
    id: "tree",
    name: "Tree Pose",
    category: "yoga",
    type: "hold",
    angles: [
      {
        joints: [24, 26, 28],
        targetAngle: 172,
        threshold: 18,
        label: "Standing Leg",
        feedbackOver: "tree_leg_straight",
        feedbackUnder: "tree_leg_locked",
        priority: 10,
      },
      {
        joints: [11, 13, 15],
        targetAngle: 165,
        threshold: 25,
        label: "Left Arm",
        feedbackOver: "tree_arm_extend",
        feedbackUnder: "tree_arm_relax",
        priority: 7,
      },
      {
        joints: [12, 14, 16],
        targetAngle: 165,
        threshold: 25,
        label: "Right Arm",
        feedbackOver: "tree_arm_extend",
        feedbackUnder: "tree_arm_relax",
        priority: 7,
      },
      {
        joints: [14, 12, 24],
        targetAngle: 170,
        threshold: 30,
        label: "Arms Overhead",
        feedbackOver: "tree_arms_up",
        feedbackUnder: "tree_arms_over",
        priority: 6,
      },
    ],
  },
  {
    id: "warrior",
    name: "Warrior Pose",
    category: "yoga",
    type: "hold",
    angles: [
      {
        joints: [23, 25, 27],
        targetAngle: 100,
        threshold: 22,
        label: "Front Knee",
        feedbackOver: "warrior_front_bend",
        feedbackUnder: "warrior_front_overbent",
        priority: 10,
      },
      {
        joints: [24, 26, 28],
        targetAngle: 168,
        threshold: 18,
        label: "Back Leg",
        feedbackOver: "warrior_back_straight",
        feedbackUnder: "warrior_back_locked",
        priority: 9,
      },
      {
        joints: [11, 13, 15],
        targetAngle: 168,
        threshold: 22,
        label: "Left Arm",
        feedbackOver: "warrior_arm_extend",
        feedbackUnder: "warrior_arm_relax",
        priority: 7,
      },
      {
        joints: [12, 14, 16],
        targetAngle: 168,
        threshold: 22,
        label: "Right Arm",
        feedbackOver: "warrior_arm_extend",
        feedbackUnder: "warrior_arm_relax",
        priority: 7,
      },
      {
        joints: [13, 11, 23],
        targetAngle: 160,
        threshold: 30,
        label: "Torso",
        feedbackOver: "warrior_torso_upright",
        feedbackUnder: "warrior_torso_lean",
        priority: 5,
      },
    ],
  },

  // ── MMA / Self-Defense ──
  {
    id: "guard",
    name: "Guard Stance",
    category: "mma",
    type: "hold",
    angles: [
      {
        joints: [11, 13, 15],
        targetAngle: 55,
        threshold: 25,
        label: "Left Elbow",
        feedbackOver: "guard_elbow_tighter",
        feedbackUnder: "guard_elbow_loosen",
        priority: 10,
      },
      {
        joints: [12, 14, 16],
        targetAngle: 55,
        threshold: 25,
        label: "Right Elbow",
        feedbackOver: "guard_elbow_tighter",
        feedbackUnder: "guard_elbow_loosen",
        priority: 10,
      },
      {
        joints: [23, 25, 27],
        targetAngle: 150,
        threshold: 20,
        label: "Left Knee",
        feedbackOver: "guard_knee_bend",
        feedbackUnder: "guard_knee_overbent",
        priority: 7,
      },
      {
        joints: [24, 26, 28],
        targetAngle: 150,
        threshold: 20,
        label: "Right Knee",
        feedbackOver: "guard_knee_bend",
        feedbackUnder: "guard_knee_overbent",
        priority: 7,
      },
      {
        joints: [13, 11, 23],
        targetAngle: 50,
        threshold: 30,
        label: "Hands Up",
        feedbackOver: "guard_hands_higher",
        feedbackUnder: "guard_hands_lower",
        priority: 9,
      },
    ],
  },
  {
    id: "jab",
    name: "Jab (Straight Punch)",
    category: "mma",
    type: "movement",
    angles: JAB_GUARD_ANGLES,
    phases: [
      { id: "guard", name: "Guard", angles: JAB_GUARD_ANGLES },
      { id: "extend", name: "Extend", angles: JAB_EXTEND_ANGLES },
    ],
  },
];
