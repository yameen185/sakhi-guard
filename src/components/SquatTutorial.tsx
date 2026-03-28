"use client";

import { CheckCircle2, Info, PlayCircle, PersonStanding } from "lucide-react";

interface SquatTutorialProps {
  onStart: () => void;
}

const STEPS = [
  "Stand straight",
  "Bend your knees",
  "Lower your hips",
  "Keep your back straight",
];

const TIPS = [
  "Keep heels on ground",
  "Do not lean forward too much",
];

export default function SquatTutorial({ onStart }: SquatTutorialProps) {
  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-sm sm:p-7">
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full border border-rose-400/20 bg-rose-500/10 text-rose-300 shadow-lg shadow-rose-900/20">
            <PersonStanding className="h-10 w-10" />
          </div>
          <h2 className="text-2xl font-bold text-white">How to do a Squat</h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-gray-300">
            We will guide you step by step
          </p>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-rose-300">
              <CheckCircle2 className="h-4 w-4" />
              Steps
            </div>
            <ul className="space-y-3">
              {STEPS.map((step, index) => (
                <li key={step} className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-3 text-sm text-gray-200">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rose-500 text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-300">
              <Info className="h-4 w-4" />
              Tips
            </div>
            <ul className="space-y-3">
              {TIPS.map((tip) => (
                <li key={tip} className="rounded-xl bg-black/20 px-3 py-3 text-sm leading-relaxed text-gray-200">
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <button
          type="button"
          onClick={onStart}
          className="mt-6 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-rose-900/40 transition-all hover:bg-rose-500 active:scale-[0.99]"
        >
          <PlayCircle className="h-5 w-5" />
          Start Training
        </button>
      </div>
    </div>
  );
}
