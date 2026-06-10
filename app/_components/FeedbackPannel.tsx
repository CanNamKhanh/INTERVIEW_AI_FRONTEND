"use client";

import { useEffect, useState } from "react";
import {
  TrendingUp,
  MessageCircle,
  Zap,
  Lightbulb,
  Star,
  StopCircle,
  Loader2,
} from "lucide-react";
import { useApp } from "./app-context";
import { getFeedbackByInterviewAction } from "@/actions/feedback.action";
import { endInterviewAction } from "@/actions/interview.action";
import type { Interview } from "@/types/index.type";

type Feedback = {
  id: string;
  interviewId: string;
  overallScore: number | null;
  strengths: string | null;
  weaknesses: string | null;
  summary: string | null;
  createdAt: string;
};

function Bar({ value }: { value: number }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
      <div
        className="h-full rounded-full bg-primary transition-all duration-500"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

function ScoreRing() {
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
      <TrendingUp className="h-5 w-5" />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-5 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent">
        <Star className="h-5 w-5 text-muted-foreground" />
      </div>
      <div>
        <p className="text-sm font-medium text-foreground">No feedback yet</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Complete the interview to receive AI feedback.
        </p>
      </div>
    </div>
  );
}

function BulletList({ text }: { text: string }) {
  const items = text
    .split(/\n|•|-/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  return (
    <ul className="space-y-1.5">
      {items.map((item, index) => (
        <li
          key={index}
          className="flex items-start gap-2 text-xs text-muted-foreground"
        >
          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
          {item}
        </li>
      ))}
    </ul>
  );
}

type FeedbackState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: Feedback }
  | { status: "error" };

// Helper unwrap response giống createInterviewAction
function unwrapInterview(data: unknown): Interview {
  if (
    data &&
    typeof data === "object" &&
    "interview" in data &&
    data.interview
  ) {
    return (data as { interview: Interview }).interview;
  }
  return data as Interview;
}

export function FeedbackPanel() {
  const { interviews, activeId, setInterviews } = useApp();
  const active = interviews.find((i) => i.id === activeId) ?? interviews[0];

  const [state, setState] = useState<FeedbackState>({ status: "idle" });
  const [isEnding, setIsEnding] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);

  const isCompleted = active?.status === "COMPLETED";

  useEffect(() => {
    if (!active || !active.id || active.status !== "COMPLETED") {
      return;
    }

    let isMounted = true;

    async function fetchFeedback() {
      setState({ status: "loading" });
      try {
        const result = await getFeedbackByInterviewAction(active.id);
        if (!isMounted) return;

        if (result.success && result.data) {
          setState({ status: "success", data: result.data });
        } else {
          setState({ status: "error" });
        }
      } catch {
        if (isMounted) setState({ status: "error" });
      }
    }

    fetchFeedback();

    return () => {
      isMounted = false;
      setState({ status: "idle" });
    };
  }, [active?.id, active?.status]);

  useEffect(() => {
    if (!confirmEnd) return;
    const timer = setTimeout(() => setConfirmEnd(false), 3000);
    return () => clearTimeout(timer);
  }, [confirmEnd]);

  async function handleEndInterview() {
    if (!active) return;

    if (!confirmEnd) {
      setConfirmEnd(true);
      return;
    }

    setIsEnding(true);
    setConfirmEnd(false);

    try {
      const result = await endInterviewAction({ interviewId: active.id });

      if (result.success) {
        // Unwrap nested { interview: {...} } nếu backend trả về dạng đó
        const updatedInterview = unwrapInterview(result.data);

        setInterviews(
          interviews.map((i) =>
            i.id === updatedInterview.id ? updatedInterview : i,
          ),
        );
      }
    } catch {
      setState({ status: "error" });
    } finally {
      setIsEnding(false);
    }
  }

  const feedback = state.status === "success" ? state.data : null;
  const loading = state.status === "loading";
  const scorePercent =
    feedback?.overallScore != null ? feedback.overallScore : null;

  return (
    <aside className="hidden xl:flex h-screen w-80 shrink-0 flex-col border-l border-border bg-background">
      {/* Header */}
      <div className="border-b border-border px-5 py-4">
        <div className="flex items-center justify-between h-7">
          <h2 className="text-sm font-semibold text-foreground">
            Interview Feedback
          </h2>
          {isCompleted ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-green-500/10 px-2 py-0.5 text-[11px] font-medium text-green-600">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
              Completed
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              In Progress
            </span>
          )}
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          {isCompleted
            ? "AI analysis of your performance."
            : "Complete the interview to get feedback."}
        </p>
      </div>

      {/* Loading spinner */}
      {loading && (
        <div className="flex flex-1 items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-xs text-muted-foreground">
              Generating feedback…
            </p>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && !feedback && <EmptyState />}

      {/* Feedback content */}
      {!loading && feedback && (
        <div className="flex flex-1 flex-col overflow-y-auto scrollbar-thin">
          {/* Overall Score */}
          {scorePercent != null && (
            <div className="px-5 pt-5">
              <div className="rounded-2xl border border-border bg-accent/40 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Overall Score
                    </div>
                    <div className="mt-1 flex items-baseline gap-1">
                      <span className="text-3xl font-semibold tracking-tight text-foreground">
                        {scorePercent}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        / 100
                      </span>
                    </div>
                  </div>
                  <ScoreRing />
                </div>
                <Bar value={scorePercent} />
                {feedback.summary && (
                  <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                    {feedback.summary}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Summary only (no score) */}
          {scorePercent == null && feedback.summary && (
            <div className="px-5 pt-5">
              <div className="rounded-2xl border border-border bg-accent/40 p-4">
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {feedback.summary}
                </p>
              </div>
            </div>
          )}

          <div className="flex-1 space-y-5 px-5 py-5">
            {/* Strengths */}
            {feedback.strengths && (
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <Lightbulb className="h-3.5 w-3.5 text-green-500" />
                  <span className="text-sm font-medium text-foreground">
                    Strengths
                  </span>
                </div>
                <BulletList text={feedback.strengths} />
              </div>
            )}

            {/* Weaknesses */}
            {feedback.weaknesses && (
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <Zap className="h-3.5 w-3.5 text-amber-500" />
                  <span className="text-sm font-medium text-foreground">
                    Areas to Improve
                  </span>
                </div>
                <BulletList text={feedback.weaknesses} />
              </div>
            )}

            {/* Session meta */}
            {active && (
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <MessageCircle className="h-3.5 w-3.5 text-primary" />
                  <span className="text-sm font-medium text-foreground">
                    Session Info
                  </span>
                </div>
                <div className="space-y-1.5 text-xs text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Position</span>
                    <span className="font-medium text-foreground">
                      {active.position}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Level</span>
                    <span className="font-medium text-foreground">
                      {active.level}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Type</span>
                    <span className="font-medium text-foreground">
                      {active.type}
                    </span>
                  </div>
                  {active.yearsOfExperience != null && (
                    <div className="flex justify-between">
                      <span>Experience</span>
                      <span className="font-medium text-foreground">
                        {active.yearsOfExperience}y
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* End Interview — pinned to bottom, hidden once completed */}
      {!isCompleted && active && (
        <div className="mt-auto border-t border-border px-5 py-4">
          <button
            onClick={handleEndInterview}
            disabled={isEnding}
            className={[
              "cursor-pointer relative flex w-full items-center justify-center gap-2",
              "rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200",
              "disabled:cursor-not-allowed disabled:opacity-60",
              confirmEnd
                ? "bg-red-500 text-white hover:bg-red-600 ring-2 ring-red-500/30"
                : "bg-destructive/10 text-destructive hover:bg-destructive/20 ring-1 ring-destructive/20",
            ].join(" ")}
          >
            {isEnding ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Ending interview…</span>
              </>
            ) : confirmEnd ? (
              <>
                <StopCircle className="h-4 w-4" />
                <span>Confirm end?</span>
                <span className="absolute right-3 text-[10px] opacity-60">
                  tap again
                </span>
              </>
            ) : (
              <>
                <StopCircle className="h-4 w-4" />
                <span>End Interview</span>
              </>
            )}
          </button>
          {confirmEnd && (
            <p className="mt-1.5 text-center text-[11px] text-muted-foreground">
              This will close the session and generate your feedback.
            </p>
          )}
        </div>
      )}
    </aside>
  );
}
