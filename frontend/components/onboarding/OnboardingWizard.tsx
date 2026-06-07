"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/clerkClient";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { setupUser, ApiError } from "@/lib/api";
import { StepGoal } from "./StepGoal";
import { StepStyle } from "./StepStyle";
import { StepDailyGoal } from "./StepDailyGoal";
import type { LearningStyle, OnboardingData } from "./types";

const TOTAL_STEPS = 3;

const INITIAL: OnboardingData = {
  learningGoal: "",
  topics: [],
  learningStyle: null,
  dailyGoalMinutes: 30,
};

export function OnboardingWizard() {
  const router = useRouter();
  const { getToken } = useAuth();

  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [data, setData] = useState<OnboardingData>(INITIAL);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (patch: Partial<OnboardingData>) =>
    setData((d) => ({ ...d, ...patch }));

  const toggleTopic = (topic: string) =>
    setData((d) => ({
      ...d,
      topics: d.topics.includes(topic)
        ? d.topics.filter((t) => t !== topic)
        : [...d.topics, topic],
    }));

  // Per-step validation gating the "Continue" button.
  const canAdvance =
    (step === 0 && (data.learningGoal.trim().length > 0 || data.topics.length > 0)) ||
    (step === 1 && data.learningStyle !== null) ||
    step === 2;

  const goNext = () => {
    setDirection(1);
    setStep((s) => Math.min(s + 1, TOTAL_STEPS - 1));
  };

  const goBack = () => {
    setDirection(-1);
    setStep((s) => Math.max(s - 1, 0));
  };

  const finish = async () => {
    if (!data.learningStyle) return;
    setSubmitting(true);
    setError(null);
    try {
      const token = await getToken();
      await setupUser(
        {
          learningGoal: data.learningGoal.trim(),
          topics: data.topics,
          learningStyle: data.learningStyle,
          dailyGoalMinutes: data.dailyGoalMinutes,
        },
        token,
      );
      router.push("/dashboard");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `Couldn't save your profile (${err.status}). ${err.message}`
          : "Something went wrong saving your profile. Please try again.";
      setError(message);
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-2xl">
      {/* Progress header */}
      <div className="mb-10">
        <div className="mb-3 flex items-center justify-between text-sm text-[var(--text-muted)]">
          <span>
            Step {step + 1} of {TOTAL_STEPS}
          </span>
          <span>{Math.round(((step + 1) / TOTAL_STEPS) * 100)}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-800">
          <motion.div
            className="h-full rounded-full bg-accent-gradient"
            initial={false}
            animate={{ width: `${((step + 1) / TOTAL_STEPS) * 100}%` }}
            transition={{ type: "spring", stiffness: 200, damping: 26 }}
          />
        </div>
      </div>

      {/* Animated step content */}
      <div className="relative">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            initial={{ opacity: 0, x: direction * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -40 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {step === 0 && (
              <StepGoal
                goal={data.learningGoal}
                topics={data.topics}
                onGoalChange={(v) => update({ learningGoal: v })}
                onToggleTopic={toggleTopic}
              />
            )}
            {step === 1 && (
              <StepStyle
                value={data.learningStyle}
                onSelect={(v: LearningStyle) => update({ learningStyle: v })}
              />
            )}
            {step === 2 && (
              <StepDailyGoal
                value={data.dailyGoalMinutes}
                onChange={(m) => update({ dailyGoalMinutes: m })}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {error && (
        <p className="mt-6 rounded-lg border border-coral-400/30 bg-coral-400/10 px-4 py-3 text-sm text-coral-400">
          {error}
        </p>
      )}

      {/* Controls */}
      <div className="mt-10 flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={goBack}
          disabled={step === 0 || submitting}
          leftIcon={<ArrowLeft className="h-4 w-4" />}
        >
          Back
        </Button>

        {step < TOTAL_STEPS - 1 ? (
          <Button
            onClick={goNext}
            disabled={!canAdvance}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Continue
          </Button>
        ) : (
          <Button
            onClick={finish}
            loading={submitting}
            rightIcon={!submitting ? <Check className="h-4 w-4" /> : undefined}
          >
            Finish setup
          </Button>
        )}
      </div>
    </div>
  );
}
