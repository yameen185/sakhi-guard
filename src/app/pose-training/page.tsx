"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useLanguage } from "@/hooks/useLanguage";
import { usePoseDetection, drawSkeleton, drawGhostSkeleton } from "@/hooks/usePoseDetection";
import { comparePose, PoseComparisonResult, AngleSmoother } from "@/lib/pose-comparison";
import { TARGET_POSES, EXERCISE_CATEGORIES, TargetPose } from "@/lib/target-poses";
import { MovementTracker, MovementState } from "@/lib/movement-tracker";
import { interpolateGhost, getCurrentPhaseLabel, MOVEMENT_ANIMATIONS } from "@/lib/pose-animation";
import { useStreak } from "@/hooks/useStreak";
import PrivacyBanner from "@/components/PrivacyBanner";
import SquatTutorial from "@/components/SquatTutorial";
import { Camera, CameraOff, CheckCircle2, XCircle, MessageCircle, Zap } from "lucide-react";
import clsx from "clsx";

// ── Coach voice cue map (EN + HI) ────────────────────────────────────────────
const COACH_CUES: Record<string, { en: string; hi: string }> = {
  // General states
  good:       { en: "Good",          hi: "अच्छा" },
  hold:       { en: "Hold",          hi: "रुकें" },
  fix:        { en: "Fix posture",   hi: "ठीक करें" },
  almost:     { en: "Almost",        hi: "लगभग" },
  // Lower body
  knees_bend: { en: "Knees bend",    hi: "घुटने मोड़ें" },
  knees_up:   { en: "Come up",       hi: "ऊपर आएं" },
  stand_tall: { en: "Stand tall",    hi: "सीधे खड़े हों" },
  lower:      { en: "Lower",         hi: "नीचे" },
  // Posture
  back_str:   { en: "Back straight", hi: "पीठ सीधी" },
  lean_fwd:   { en: "Lean forward",  hi: "आगे झुकें" },
  // Arms / hands
  hands_up:   { en: "Hands up",      hi: "हाथ ऊपर" },
  hands_down: { en: "Hands down",    hi: "हाथ नीचे" },
  arms_out:   { en: "Arms out",      hi: "हाथ फैलाएं" },
  reach_up:   { en: "Reach up",      hi: "ऊपर उठें" },
  guard_up:   { en: "Guard up",      hi: "गार्ड ऊपर" },
  extend:     { en: "Extend",        hi: "फैलाएं" },
  relax:      { en: "Relax",         hi: "ढीले" },
  // Jab
  jab_yes:    { en: "Yes",           hi: "हाँ" },
};

// Maps each coaching key → a cue key in COACH_CUES
const COACHING_KEY_TO_CUE: Record<string, string> = {
  squat_knee_bend:        "knees_bend",
  squat_knee_overbent:    "knees_up",
  squat_back_lean:        "back_str",
  squat_back_upright:     "lean_fwd",
  squat_arms_lower:       "hands_down",
  squat_arms_raise:       "hands_up",
  guard_elbow_tighter:    "guard_up",
  guard_elbow_loosen:     "relax",
  guard_knee_bend:        "knees_bend",
  guard_knee_overbent:    "stand_tall",
  guard_hands_higher:     "hands_up",
  guard_hands_lower:      "hands_down",
  tree_leg_straight:      "stand_tall",
  tree_leg_locked:        "knees_bend",
  tree_arm_extend:        "reach_up",
  tree_arm_relax:         "relax",
  tree_arms_up:           "reach_up",
  tree_arms_over:         "hands_up",
  warrior_front_bend:     "knees_bend",
  warrior_front_overbent: "knees_up",
  warrior_back_straight:  "arms_out",
  warrior_back_locked:    "relax",
  warrior_arm_extend:     "arms_out",
  warrior_arm_relax:      "relax",
  warrior_torso_upright:  "stand_tall",
  warrior_torso_lean:     "back_str",
  jab_guard_elbow:        "guard_up",
  jab_guard_elbow_tight:  "relax",
  jab_hands_higher:       "hands_up",
  jab_hands_lower:        "hands_down",
  jab_knee_bend:          "knees_bend",
  jab_knee_overbent:      "stand_tall",
  jab_extend_more:        "extend",
  jab_extend_locked:      "relax",
  jab_keep_guard:         "guard_up",
  jab_keep_guard_tight:   "relax",
  jab_rear_guard_up:      "guard_up",
  jab_rear_guard_down:    "hands_down",
};

export default function PoseTrainingPage() {
  const { t, language } = useLanguage();
  const {
    videoRef, canvasRef, landmarks,
    isLoading, isRunning, error,
    startDetection, stopDetection,
  } = usePoseDetection();
  const { completeSession } = useStreak();

  const [selectedPose, setSelectedPose] = useState<TargetPose>(TARGET_POSES[0]);
  const [showSquatTutorial, setShowSquatTutorial] = useState(TARGET_POSES[0]?.id === "squat");
  const [comparison, setComparison] = useState<PoseComparisonResult | null>(null);
  const [correctHoldTime, setCorrectHoldTime] = useState(0);
  const [setCount, setSetCount] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [holdStartTime, setHoldStartTime] = useState<number | null>(null);
  const [sessionComplete, setSessionComplete] = useState(false);
  const restTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Movement tracking state (for jab and future movement exercises)
  const [movementState, setMovementState] = useState<MovementState | null>(null);
  const [jabFlash, setJabFlash] = useState(false);

  // Persistent instances that survive across frames
  const smoother = useMemo(() => new AngleSmoother(), []);
  const movementTracker = useMemo(() => new MovementTracker(), []);
  const ghostStartRef = useRef<number>(0);

  // ── Coach voice refs (state tracking + cooldown) ──
  const coachStateRef = useRef<string>("idle");
  const lastSpokenRef = useRef<number>(0);

  const isMovement = selectedPose.type === "movement";

  // Resolve i18n keys
  const coaching = (t as Record<string, Record<string, string>>).coaching ?? {};
  const categories = (t as Record<string, Record<string, string>>).categories ?? {};
  function resolveCoaching(key: string): string {
    return coaching[key] ?? key;
  }

  const poseNameMap: Record<string, string> = {
    squat: t.training.pose_squat,
    guard: t.training.pose_guard,
    tree: t.training.pose_tree,
    warrior: t.training.pose_warrior,
    jab: categories.jab_label ?? "Jab (Straight Punch)",
  };

  // Reset state when exercise changes
  useEffect(() => {
    smoother.reset();
    movementTracker.reset();
    setCorrectHoldTime(0);
    setSetCount(0);
    setIsResting(false);
    setHoldStartTime(null);
    setComparison(null);
    setMovementState(null);
    ghostStartRef.current = performance.now();
    coachStateRef.current = "idle";
    lastSpokenRef.current = 0;
    if (restTimeoutRef.current) {
      clearTimeout(restTimeoutRef.current);
      restTimeoutRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [selectedPose, smoother, movementTracker]);

  useEffect(() => {
    return () => {
      if (restTimeoutRef.current) {
        clearTimeout(restTimeoutRef.current);
      }
    };
  }, []);

  // ── Frame-by-frame comparison (hold mode) ──
  useEffect(() => {
    if (!landmarks || !isRunning || isMovement || isResting) return;

    const result = comparePose(landmarks, selectedPose, smoother);
    setComparison(result);

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const angleOverlays = result.feedback.map((f) => ({
          joints: f.joints,
          angle: f.currentAngle,
          score: f.jointScore,
        }));
        drawSkeleton(ctx, landmarks, canvas.width, canvas.height,
          result.incorrectJoints, result.jointScoreMap, angleOverlays);
      }
    }
  }, [landmarks, selectedPose, isRunning, isMovement, isResting, canvasRef, smoother]);

  // ── Frame-by-frame comparison (movement mode — jab) ──
  useEffect(() => {
    if (!landmarks || !isRunning || !isMovement || isResting || !selectedPose.phases) return;

    const state = movementTracker.update(landmarks, selectedPose.phases, smoother);
    setMovementState(state);
    setComparison(state.comparison);

    // Flash on cycle completion
    if (state.justCompleted) {
      setJabFlash(true);
      setTimeout(() => setJabFlash(false), 1200);

      // Voice feedback
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        const now = performance.now();
        if (now - lastSpokenRef.current >= 600) {
          lastSpokenRef.current = now;
          window.speechSynthesis.cancel();
          const jabText = COACH_CUES.jab_yes[language === "hi" ? "hi" : "en"];
          const u = new SpeechSynthesisUtterance(jabText);
          u.rate = 1.4;
          u.volume = 0.9;
          window.speechSynthesis.speak(u);
        }
      }
    }

    // Draw ghost + user skeleton
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Ghost skeleton (drawn first, behind user)
        const animation = MOVEMENT_ANIMATIONS[selectedPose.id];
        if (animation) {
          const elapsed = performance.now() - ghostStartRef.current;
          const ghostLandmarks = interpolateGhost(animation, elapsed);
          drawGhostSkeleton(ctx, ghostLandmarks, canvas.width, canvas.height);
        }

        // User skeleton with comparison coloring
        const angleOverlays = state.comparison.feedback.map((f) => ({
          joints: f.joints,
          angle: f.currentAngle,
          score: f.jointScore,
        }));
        drawSkeleton(ctx, landmarks, canvas.width, canvas.height,
          state.comparison.incorrectJoints, state.comparison.jointScoreMap, angleOverlays);
      }
    }
  }, [landmarks, selectedPose, isRunning, isMovement, isResting, canvasRef, smoother, movementTracker, language]);

  // ── Rest phase: pause scoring, overlays, and coaching ──
  useEffect(() => {
    if (!isResting) return;

    setComparison(null);
    setMovementState(null);
    setCorrectHoldTime(0);
    setHoldStartTime(null);
    coachStateRef.current = "idle";

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    if (restTimeoutRef.current) {
      clearTimeout(restTimeoutRef.current);
    }
    restTimeoutRef.current = setTimeout(() => {
      setIsResting(false);
      setCorrectHoldTime(0);
      setHoldStartTime(null);
      coachStateRef.current = "idle";
      restTimeoutRef.current = null;
    }, 5000);
  }, [isResting, canvasRef]);

  // ── Hold tracking for automatic sets (hold poses only) ──
  useEffect(() => {
    if (isMovement || !isRunning || isResting) {
      setHoldStartTime(null);
      setCorrectHoldTime(0);
      return;
    }

    if (comparison?.isCorrect) {
      setHoldStartTime((prev) => prev ?? performance.now());
      return;
    }

    setHoldStartTime(null);
    setCorrectHoldTime(0);
  }, [comparison?.isCorrect, isRunning, isMovement, isResting]);

  useEffect(() => {
    if (holdStartTime === null || !isRunning || isMovement || isResting) return;

    const updateHold = () => {
      const elapsedMs = performance.now() - holdStartTime;
      setCorrectHoldTime(elapsedMs / 1000);

      if (elapsedMs >= 2000) {
        setHoldStartTime(null);
        setSetCount((prev) => prev + 1);
        setIsResting(true);
      }
    };

    updateHold();
    const interval = setInterval(updateHold, 100);
    return () => clearInterval(interval);
  }, [holdStartTime, isRunning, isMovement, isResting]);

  const handleStopTraining = () => {
    if (restTimeoutRef.current) {
      clearTimeout(restTimeoutRef.current);
      restTimeoutRef.current = null;
    }
    setIsResting(false);
    setHoldStartTime(null);
    setCorrectHoldTime(0);
    setComparison(null);
    setMovementState(null);
    coachStateRef.current = "idle";
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    stopDetection();
  };

  const handleCompleteSession = () => {
    setSessionComplete(true);
    completeSession();
    handleStopTraining();
  };

  // ── Coach voice system (hold poses) ──
  useEffect(() => {
    if (isMovement || isResting || !comparison || !isRunning) return;

    function coachSpeak(text: string) {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      const now = performance.now();
      if (now - lastSpokenRef.current < 600) return;
      lastSpokenRef.current = now;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.3;
      u.volume = 0.9;
      window.speechSynthesis.speak(u);
    }

    // ── Derive next coach state ──
    let nextState: string;

    if (comparison.isCorrect) {
      // Transition from "hold" → keep saying "Hold" only on the 2s mark
      nextState = correctHoldTime >= 2 ? "hold" : "correct";
    } else if (coachStateRef.current === "correct" || coachStateRef.current === "hold") {
      // Was correct, now broke form
      nextState = "fix";
    } else if (selectedPose.id === "squat") {
      // Squat-specific: read left knee angle (hip→knee→ankle, target 90°)
      const knee = comparison.feedback.find(
        (f) => f.joints[0] === 23 && f.joints[1] === 25
      );
      if (knee && knee.currentAngle > 120) {
        nextState = "lower"; // still standing — need to squat deeper
      } else if (comparison.score >= 55) {
        nextState = "close"; // near depth, minor corrections
      } else {
        nextState = "idle";
      }
    } else {
      nextState = comparison.score >= 55 ? "close" : "idle";
    }

    // ── Only speak on state change ──
    if (nextState === coachStateRef.current) return;
    coachStateRef.current = nextState;

    // Helper: resolve bilingual cue text
    const lang = language === "hi" ? "hi" : "en";
    function cue(key: string): string {
      return (COACH_CUES[key] ?? COACH_CUES.good)[lang];
    }

    // Top failing joint → body-specific cue key
    const topKey = comparison.topCoachingKeys[0];
    const bodyCueKey = topKey ? COACHING_KEY_TO_CUE[topKey] : undefined;

    switch (nextState) {
      case "correct": coachSpeak(cue("good"));                               break;
      case "hold":    coachSpeak(cue("hold"));                               break;
      case "fix":     coachSpeak(bodyCueKey ? cue(bodyCueKey) : cue("fix")); break;
      case "lower":   coachSpeak(cue("knees_bend"));                         break;
      case "close":   coachSpeak(bodyCueKey ? cue(bodyCueKey) : cue("almost")); break;
      // "idle" → silence
    }
  }, [comparison, correctHoldTime, isRunning, isMovement, isResting, selectedPose.id, language]);

  // Group exercises by category
  const groupedPoses = EXERCISE_CATEGORIES.map((cat) => ({
    ...cat,
    label: categories[cat.labelKey] ?? cat.labelKey,
    poses: TARGET_POSES.filter((p) => p.category === cat.id),
  })).filter((g) => g.poses.length > 0);

  // Ghost phase label (for movement overlay)
  const ghostPhaseLabel = isMovement && isRunning && MOVEMENT_ANIMATIONS[selectedPose.id]
    ? getCurrentPhaseLabel(MOVEMENT_ANIMATIONS[selectedPose.id], performance.now() - ghostStartRef.current)
    : null;

  // Hold progress (0–100%) over 2 seconds for set completion
  const holdPct = Math.min((correctHoldTime / 2) * 100, 100);

  const handlePoseSelect = (pose: TargetPose) => {
    setSelectedPose(pose);
    setSessionComplete(false);

    if (pose.id === "squat") {
      setShowSquatTutorial(true);
      if (isRunning) {
        handleStopTraining();
      }
      return;
    }

    setShowSquatTutorial(false);
  };

  const handleStartSquatTraining = () => {
    setShowSquatTutorial(false);
    startDetection();
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">{t.training.title}</h1>
        <p className="text-gray-400 mt-1">{t.training.subtitle}</p>
      </div>

      <PrivacyBanner />

      {/* Exercise selector */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/8 rounded-2xl p-4 space-y-4">
        {groupedPoses.map((group) => (
          <div key={group.id}>
            <div className="flex items-center gap-2 mb-2.5">
              <span>{group.icon}</span>
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {group.label}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {group.poses.map((pose) => (
                <button
                  key={pose.id}
                  onClick={() => handlePoseSelect(pose)}
                  className={clsx(
                    "px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 min-h-[44px] active:scale-95",
                    selectedPose.id === pose.id
                      ? pose.category === "mma"
                        ? "bg-orange-500 text-white shadow-lg shadow-orange-900/40"
                        : "bg-rose-500 text-white shadow-lg shadow-rose-900/40"
                      : "bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 hover:text-white"
                  )}
                >
                  {pose.type === "movement" && <Zap className="w-3.5 h-3.5" />}
                  {poseNameMap[pose.id] || pose.name}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Camera area / tutorial */}
      {showSquatTutorial && selectedPose.id === "squat" ? (
        <SquatTutorial onStart={handleStartSquatTraining} />
      ) : (
        <div className="relative max-w-2xl mx-auto">
          <div className="relative bg-gray-950 rounded-2xl overflow-hidden aspect-[4/3] border border-white/10 shadow-2xl">
            <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover -scale-x-100" playsInline muted />
            <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover -scale-x-100" />

            {/* Idle overlay */}
            {!isRunning && !isLoading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 text-white gap-3">
                <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                  <Camera className="w-8 h-8 opacity-40" />
                </div>
                <p className="text-gray-400 text-sm text-center max-w-xs px-4">{t.training.privacy_note}</p>
              </div>
            )}

            {/* Loading overlay */}
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                <div className="text-center text-white">
                  <div className="w-10 h-10 border-2 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-sm text-gray-400">{t.training.loading}</p>
                </div>
              </div>
            )}

            {/* "Align with guide" label */}
            {isRunning && !isResting && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 pointer-events-none">
                <span className="px-3 py-1 rounded-full bg-black/50 backdrop-blur text-white/60 text-xs font-medium tracking-wide">
                  Align with guide
                </span>
              </div>
            )}

            {isRunning && isResting && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                <div className="rounded-2xl border border-white/10 bg-white/10 px-6 py-4 text-center text-white animate-fade-in">
                  <p className="text-lg font-bold">Rest...</p>
                  <p className="mt-1 text-sm text-gray-300">Get ready for the next set</p>
                </div>
              </div>
            )}

            {/* Status + Score */}
            {isRunning && comparison && (
              <div className="absolute top-10 left-4 right-4 flex justify-between items-start pointer-events-none">
                {isMovement && movementState ? (
                  <div className="flex flex-col gap-1.5">
                    <div className={clsx(
                      "px-3 py-1.5 rounded-xl text-sm font-bold backdrop-blur border",
                      movementState.phase === "extend"
                        ? "bg-orange-500/80 border-orange-400/30 text-white"
                        : movementState.phase === "guard"
                          ? "bg-blue-500/80 border-blue-400/30 text-white"
                          : "bg-black/60 border-white/10 text-white"
                    )}>
                      {movementState.currentPhaseName}
                    </div>
                    <div className="px-3 py-1 rounded-lg bg-black/60 backdrop-blur text-white text-xs font-semibold border border-white/10">
                      {movementState.cyclesCompleted} cycles
                    </div>
                  </div>
                ) : (
                  <div className={clsx(
                    "px-4 py-2 rounded-xl text-base font-bold backdrop-blur border transition-all",
                    comparison.isCorrect
                      ? "bg-emerald-500/80 border-emerald-400/30 text-white"
                      : "bg-yellow-500/70 border-yellow-400/30 text-white"
                  )}>
                    {comparison.isCorrect ? (
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-5 h-5" /> {t.training.correct}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5">
                        <XCircle className="w-5 h-5" /> {t.training.adjust}
                      </span>
                    )}
                  </div>
                )}
                <ScoreRing score={comparison.score} />
              </div>
            )}

            {/* Ghost phase label */}
            {isMovement && isRunning && ghostPhaseLabel && (
              <div className="absolute bottom-14 left-1/2 -translate-x-1/2 pointer-events-none">
                <span className="px-3 py-1 rounded-full bg-black/50 backdrop-blur text-white/60 text-xs font-medium">
                  Ghost: {ghostPhaseLabel}
                </span>
              </div>
            )}

            {/* Jab flash */}
            {jabFlash && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none animate-fade-in">
                <div className="px-8 py-4 rounded-2xl bg-emerald-500/90 backdrop-blur text-white text-xl font-bold shadow-2xl border border-emerald-400/30">
                  ✅ Jab!
                </div>
              </div>
            )}

            {/* Joint pills */}
            {isRunning && comparison && comparison.feedback.length > 0 && (
              <div className="absolute bottom-3 left-3 right-3 pointer-events-none">
                <div className="flex flex-wrap gap-1.5 justify-center">
                  {comparison.feedback.map((f, i) => (
                    <span
                      key={i}
                      className={clsx(
                        "px-2.5 py-0.5 rounded-full text-xs font-semibold backdrop-blur transition-colors",
                        f.jointScore >= 75 ? "bg-emerald-500/70 text-white" :
                        f.jointScore >= 40 ? "bg-yellow-500/70 text-white" :
                        "bg-red-500/70 text-white"
                      )}
                    >
                      {f.label}: {f.isCorrect ? "✓" : `${f.jointScore}%`}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {!isMovement && (
            <div className="mt-3 px-4 py-3 bg-white/5 border border-white/10 rounded-xl animate-fade-in text-sm text-gray-200">
              <span className="font-semibold text-white">Set: {setCount}</span>
            </div>
          )}

          {/* Hold progress bar */}
          {!isMovement && isRunning && !isResting && comparison?.isCorrect && (
            <div className="mt-3 animate-fade-in">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> {t.training.hold_pose}
                </span>
                <span className="text-xs text-gray-500">{correctHoldTime.toFixed(1)}s</span>
              </div>
              <div className="h-2 rounded-full bg-white/5 border border-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-700 ease-out"
                  style={{ width: `${holdPct}%` }}
                />
              </div>
            </div>
          )}

          {/* Movement cycle summary */}
          {isMovement && isRunning && movementState && movementState.cyclesCompleted > 0 && (
            <div className="mt-3 px-4 py-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl animate-fade-in flex items-center gap-2">
              <Zap className="w-4 h-4 text-emerald-400" />
              <span className="font-semibold text-emerald-400 text-sm">
                {movementState.cyclesCompleted} {movementState.cyclesCompleted === 1 ? "cycle" : "cycles"} completed
              </span>
            </div>
          )}

          {/* Coach panel */}
          {isRunning && comparison && comparison.topCoachingKeys.length > 0 && (
            <div className={clsx(
              "mt-3 rounded-2xl p-4 animate-fade-in border",
              isMovement
                ? "bg-orange-500/10 border-orange-500/20"
                : "bg-amber-500/10 border-amber-500/20"
            )}>
              <div className="flex items-center gap-2 mb-2">
                <MessageCircle className={clsx("w-4 h-4", isMovement ? "text-orange-400" : "text-amber-400")} />
                <span className={clsx("font-semibold text-sm", isMovement ? "text-orange-400" : "text-amber-400")}>
                  Coach
                </span>
                {isMovement && movementState && (
                  <span className="text-xs text-gray-500 ml-auto">
                    Phase: {movementState.currentPhaseName}
                  </span>
                )}
              </div>
              <ul className="space-y-1.5">
                {comparison.topCoachingKeys.map((key, i) => (
                  <li key={key} className="flex items-start gap-2 text-gray-300">
                    <span className={clsx("font-bold mt-0.5 text-sm", isMovement ? "text-orange-500" : "text-amber-500")}>
                      {i + 1}.
                    </span>
                    <span className="text-sm leading-relaxed">{resolveCoaching(key)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Controls */}
          <div className="flex justify-center gap-3 mt-4">
            {!isRunning ? (
              <button
                onClick={startDetection}
                disabled={isLoading}
                className="flex items-center gap-2 px-8 py-3.5 text-base font-semibold rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-95 text-white transition-all shadow-lg shadow-rose-900/40 disabled:opacity-40 min-h-[48px]"
              >
                <Camera className="w-5 h-5" />
                {t.training.start_camera}
              </button>
            ) : (
              <>
                <button
                  onClick={handleStopTraining}
                  className="flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 hover:text-white active:scale-95 transition-all min-h-[48px]"
                >
                  <CameraOff className="w-4 h-4" />
                  {t.training.stop_camera}
                </button>
                <button
                  onClick={handleCompleteSession}
                  className="flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white transition-all shadow-lg shadow-emerald-900/40 min-h-[48px]"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {t.training.complete_session}
                </button>
              </>
            )}
          </div>

          {error && (
            <p className="text-center text-red-400 mt-3 text-sm">{error}</p>
          )}
        </div>
      )}

      {/* Session Complete Modal */}
      {sessionComplete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
          <div className="bg-gray-900 border border-white/10 rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl animate-slide-up">
            <div className="text-5xl mb-4">🎉</div>
            <h2 className="text-xl font-bold text-white mb-2">{t.training.session_complete}</h2>
            <p className="text-gray-400 mb-4 text-sm">
              {poseNameMap[selectedPose.id] || selectedPose.name}
            </p>
            {isMovement && movementState && (
              <p className="text-base font-semibold text-emerald-400 mb-4">
                {movementState.cyclesCompleted} jab cycles
              </p>
            )}
            <button
              onClick={() => setSessionComplete(false)}
              className="px-8 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-95 text-white font-semibold transition-all min-h-[48px]"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ScoreRing({ score }: { score: number }) {
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const hue = (score / 100) * 130;
  const color = `hsl(${hue}, 80%, 55%)`;

  return (
    <div className="relative w-14 h-14 bg-black/60 backdrop-blur rounded-full flex items-center justify-center border border-white/10">
      <svg className="absolute inset-0" viewBox="0 0 56 56">
        <circle cx="28" cy="28" r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
        <circle
          cx="28" cy="28" r={radius} fill="none" stroke={color} strokeWidth="3"
          strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
          transform="rotate(-90 28 28)" className="transition-all duration-300"
        />
      </svg>
      <span className="text-white font-bold text-sm z-10">{score}%</span>
    </div>
  );
}
