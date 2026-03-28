"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import type { Landmark } from "@/lib/pose-comparison";

/**
 * PRIVACY-FIRST Pose Detection Hook
 *
 * CRITICAL: All pose detection runs ENTIRELY in the browser using MediaPipe.
 * - Camera feed is drawn to a local <canvas> element
 * - MediaPipe processes frames on the client's GPU/CPU
 * - ZERO frames, images, or pose data are ever sent to any server
 * - Landmark data stays in component state (browser memory only)
 */

interface UsePoseDetectionReturn {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  landmarks: Landmark[] | null;
  isLoading: boolean;
  isRunning: boolean;
  error: string | null;
  startDetection: () => Promise<void>;
  stopDetection: () => void;
}

// MediaPipe Pose connections for skeleton drawing (upper + lower body)
const POSE_CONNECTIONS: [number, number][] = [
  [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
  [11, 23], [12, 24], [23, 24], [23, 25], [25, 27],
  [24, 26], [26, 28], [27, 29], [28, 30], [29, 31], [30, 32],
];

export function usePoseDetection(): UsePoseDetectionReturn {
  const videoRef = useRef<HTMLVideoElement>(null!);
  const canvasRef = useRef<HTMLCanvasElement>(null!);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const landmarkerRef = useRef<any>(null);
  const animFrameRef = useRef<number>(0);
  const streamRef = useRef<MediaStream | null>(null);

  const [landmarks, setLandmarks] = useState<Landmark[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Lazily loads MediaPipe PoseLandmarker.
   * Keeps the initial bundle small — the ~5MB model
   * is only downloaded when the user starts the camera.
   */
  const initializeLandmarker = useCallback(async () => {
    if (landmarkerRef.current) return landmarkerRef.current;

    const { PoseLandmarker, FilesetResolver } = await import(
      "@mediapipe/tasks-vision"
    );

    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
    );

    const landmarker = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
        delegate: "GPU",
      },
      runningMode: "VIDEO",
      numPoses: 1,
    });

    landmarkerRef.current = landmarker;
    return landmarker;
  }, []);

  const startDetection = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      /**
       * PRIVACY: getUserMedia only grants access to the camera feed.
       * The stream stays local in the <video> element — it is NEVER
       * sent to any server or recorded.
       */
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const landmarker = await initializeLandmarker();
      setIsLoading(false);
      setIsRunning(true);

      let lastTimestamp = -1;

      const detect = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas || video.readyState < 2) {
          animFrameRef.current = requestAnimationFrame(detect);
          return;
        }

        const timestamp = video.currentTime * 1000;
        if (timestamp === lastTimestamp) {
          animFrameRef.current = requestAnimationFrame(detect);
          return;
        }
        lastTimestamp = timestamp;

        /**
         * PRIVACY: detectForVideo processes the frame LOCALLY on the device.
         * The result (landmark coordinates) stays in browser memory.
         */
        const result = landmarker.detectForVideo(video, timestamp);
        const ctx = canvas.getContext("2d")!;

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (result.landmarks && result.landmarks.length > 0) {
          const lm = result.landmarks[0];
          setLandmarks(lm);
          // Initial draw with no comparison data — page re-draws with comparison in useEffect
          drawSkeleton(ctx, lm, canvas.width, canvas.height, new Set(), new Map());
        } else {
          setLandmarks(null);
        }

        animFrameRef.current = requestAnimationFrame(detect);
      };

      animFrameRef.current = requestAnimationFrame(detect);
    } catch (err) {
      setIsLoading(false);
      setError(err instanceof Error ? err.message : "Failed to start camera");
    }
  }, [initializeLandmarker]);

  const stopDetection = useCallback(() => {
    cancelAnimationFrame(animFrameRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsRunning(false);
    setLandmarks(null);
  }, []);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(animFrameRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return {
    videoRef,
    canvasRef,
    landmarks,
    isLoading,
    isRunning,
    error,
    startDetection,
    stopDetection,
  };
}

// ─── Score → Color Interpolation ──────────────────────────────────────────────

/**
 * Maps a 0–100 score to a color on a green → yellow → red gradient.
 *
 *   100 → #22c55e (green)
 *    50 → #eab308 (yellow)
 *     0 → #ef4444 (red)
 *
 * Uses HSL interpolation for perceptually smooth transitions.
 * This is far more informative than the old binary red/green system:
 * the user can see at a glance HOW CLOSE each joint is.
 */
function scoreToColor(score: number): string {
  // Map 0–100 to hue 0° (red) → 130° (green)
  const hue = (score / 100) * 130;
  return `hsl(${hue}, 80%, 50%)`;
}

// ─── Skeleton Drawing ─────────────────────────────────────────────────────────

/**
 * Draws an enhanced 2D skeleton overlay on the canvas.
 *
 * Upgrades over the original:
 *   1. GRADIENT COLORING — each joint/bone is colored on a green→yellow→red
 *      gradient based on its individual score, not binary pass/fail.
 *   2. PULSING INCORRECT JOINTS — incorrect joints have a larger, glowing
 *      appearance to draw the user's attention.
 *   3. ANGLE ARCS — small arc indicators at key vertices showing
 *      the measured angle, so the user understands what's being tracked.
 *
 * PRIVACY: This rendering is purely local — canvas data is never extracted or uploaded.
 *
 * @param jointScoreMap - Map from landmark index → score (0–100). Joints not
 *   in the map are drawn in a neutral gray (they aren't being tracked).
 */
export function drawSkeleton(
  ctx: CanvasRenderingContext2D,
  landmarks: Landmark[],
  width: number,
  height: number,
  incorrectJoints: Set<number>,
  jointScoreMap: Map<number, number>,
  angleOverlays?: Array<{ joints: [number, number, number]; angle: number; score: number }>
) {
  // ── Pass 1: Draw connections (bones) ──
  for (const [i, j] of POSE_CONNECTIONS) {
    const a = landmarks[i];
    const b = landmarks[j];
    if (!a || !b) continue;
    if ((a.visibility ?? 1) < 0.3 || (b.visibility ?? 1) < 0.3) continue;

    // Color the bone based on the WORST score of its two endpoints
    const scoreA = jointScoreMap.get(i);
    const scoreB = jointScoreMap.get(j);
    let color: string;
    if (scoreA !== undefined && scoreB !== undefined) {
      color = scoreToColor(Math.min(scoreA, scoreB));
    } else if (scoreA !== undefined) {
      color = scoreToColor(scoreA);
    } else if (scoreB !== undefined) {
      color = scoreToColor(scoreB);
    } else {
      color = "rgba(200, 200, 200, 0.6)"; // Neutral gray for untracked bones
    }

    const isIncorrect = incorrectJoints.has(i) || incorrectJoints.has(j);

    ctx.beginPath();
    ctx.moveTo(a.x * width, a.y * height);
    ctx.lineTo(b.x * width, b.y * height);
    ctx.strokeStyle = color;
    ctx.lineWidth = isIncorrect ? 5 : 3;
    ctx.lineCap = "round";
    ctx.stroke();
  }

  // ── Pass 2: Draw angle arcs at vertices ──
  if (angleOverlays) {
    for (const overlay of angleOverlays) {
      const [iA, iB, iC] = overlay.joints;
      const a = landmarks[iA];
      const b = landmarks[iB]; // vertex
      const c = landmarks[iC];
      if (!a || !b || !c) continue;
      if ((b.visibility ?? 1) < 0.3) continue;

      const bx = b.x * width;
      const by = b.y * height;
      const angleBA = Math.atan2((a.y * height) - by, (a.x * width) - bx);
      const angleBC = Math.atan2((c.y * height) - by, (c.x * width) - bx);

      const arcRadius = 20;
      ctx.beginPath();
      ctx.arc(bx, by, arcRadius, angleBA, angleBC, false);
      ctx.strokeStyle = scoreToColor(overlay.score);
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.6;
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Draw angle value label near the arc
      const midAngle = (angleBA + angleBC) / 2;
      const labelX = bx + Math.cos(midAngle) * (arcRadius + 14);
      const labelY = by + Math.sin(midAngle) * (arcRadius + 14);

      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = scoreToColor(overlay.score);
      ctx.fillText(`${overlay.angle}°`, labelX, labelY);
    }
  }

  // ── Pass 3: Draw joint points ──
  for (let i = 0; i < landmarks.length; i++) {
    const lm = landmarks[i];
    if (!lm || (lm.visibility ?? 1) < 0.3) continue;

    // Only draw joints we're actually tracking (or standard body joints 11-32)
    if (i < 11) continue;

    const score = jointScoreMap.get(i);
    const isIncorrect = incorrectJoints.has(i);
    const x = lm.x * width;
    const y = lm.y * height;

    if (isIncorrect) {
      // Pulsing glow ring for incorrect joints — draws attention
      const glowRadius = 12;
      const gradient = ctx.createRadialGradient(x, y, 4, x, y, glowRadius);
      gradient.addColorStop(0, scoreToColor(score ?? 0));
      gradient.addColorStop(1, "rgba(239, 68, 68, 0)");
      ctx.beginPath();
      ctx.arc(x, y, glowRadius, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
    }

    // Joint dot
    const radius = isIncorrect ? 7 : 5;
    const color = score !== undefined ? scoreToColor(score) : "rgba(200, 200, 200, 0.7)";

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

// ─── Ghost Skeleton Drawing ───────────────────────────────────────────────────

/**
 * Draws a translucent "ghost" skeleton showing the target movement.
 *
 * The ghost is rendered BEFORE the user skeleton so it appears behind.
 * It uses the same POSE_CONNECTIONS for consistent anatomy, but with:
 *   - White color at 35% opacity (visible but unobtrusive)
 *   - Dashed lines to visually distinguish from the user skeleton
 *   - Slightly larger joints for visibility
 *
 * PRIVACY: Purely local canvas rendering — nothing is extracted or uploaded.
 */
export function drawGhostSkeleton(
  ctx: CanvasRenderingContext2D,
  landmarks: Landmark[],
  width: number,
  height: number
) {
  const GHOST_COLOR = "rgba(255, 255, 255, 0.35)";
  const GHOST_JOINT_COLOR = "rgba(255, 255, 255, 0.5)";

  ctx.setLineDash([6, 4]);

  // Draw ghost connections
  for (const [i, j] of POSE_CONNECTIONS) {
    const a = landmarks[i];
    const b = landmarks[j];
    if (!a || !b) continue;
    if ((a.visibility ?? 0) < 0.5 || (b.visibility ?? 0) < 0.5) continue;

    ctx.beginPath();
    ctx.moveTo(a.x * width, a.y * height);
    ctx.lineTo(b.x * width, b.y * height);
    ctx.strokeStyle = GHOST_COLOR;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.stroke();
  }

  ctx.setLineDash([]);

  // Draw ghost joints
  for (let i = 0; i < landmarks.length; i++) {
    const lm = landmarks[i];
    if (!lm || (lm.visibility ?? 0) < 0.5) continue;
    if (i < 11) continue;

    ctx.beginPath();
    ctx.arc(lm.x * width, lm.y * height, 6, 0, Math.PI * 2);
    ctx.fillStyle = GHOST_JOINT_COLOR;
    ctx.fill();
  }
}
