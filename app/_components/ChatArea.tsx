"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Mic,
  Paperclip,
  Send,
  Sparkles,
  Timer,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useApp } from "./app-context";
import {
  getMessagesByInterviewAction,
  sendMessageAction,
} from "@/actions/message.action";
import { useAuth } from "@/contexts/auth.context";

type UIMsg = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type ApiMessageRole = "USER" | "ASSISTANT" | "SYSTEM";

function getDisplayInitials(name: string): string {
  const trimmedName = name.trim();
  if (!trimmedName) return "";

  const words = trimmedName.split(/\s+/);

  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  } else {
    const singleWord = words[0];
    return singleWord.slice(0, 2).toUpperCase();
  }
}

function apiRoleToUI(role: ApiMessageRole): "user" | "assistant" {
  return role === "USER" ? "user" : "assistant";
}

function Markdown({ content }: { content: string }) {
  return (
    <div className="space-y-2 [&_code]:rounded [&_code]:bg-black/5 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[13px] [&_li]:ml-4 [&_li]:list-disc [&_ol_li]:list-decimal [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-black/5 [&_pre]:p-3 [&_pre_code]:bg-transparent [&_a]:text-primary [&_a]:underline">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}

function Avatar({ role, initials }: { role: UIMsg["role"]; initials: string }) {
  if (role === "assistant") {
    return (
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground ring-4 ring-primary/10">
        <Sparkles className="h-4 w-4" />
      </div>
    );
  }
  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground">
      {initials}
    </div>
  );
}

function MessageBubble({ msg, initials }: { msg: UIMsg; initials: string }) {
  const isUser = msg.role === "user";
  return (
    <div
      className={cn(
        "message-in flex gap-3",
        isUser ? "flex-row-reverse" : "flex-row",
      )}
    >
      <Avatar role={msg.role} initials={initials} />
      <div
        className={cn(
          "max-w-[min(640px,80%)] space-y-2",
          isUser ? "items-end text-right" : "items-start",
        )}
      >
        <div
          className={cn(
            "inline-block rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed",
            isUser
              ? "rounded-br-md bg-primary text-primary-foreground text-left"
              : "rounded-bl-md border border-border bg-card text-left text-card-foreground",
          )}
        >
          {isUser ? msg.content : <Markdown content={msg.content} />}
        </div>
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="message-in flex items-end gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground ring-4 ring-primary/10">
        <Sparkles className="h-4 w-4" />
      </div>
      <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-border bg-card px-4 py-3">
        <span className="typing-dot h-1.5 w-1.5 rounded-full bg-primary" />
        <span className="typing-dot h-1.5 w-1.5 rounded-full bg-primary" />
        <span className="typing-dot h-1.5 w-1.5 rounded-full bg-primary" />
      </div>
    </div>
  );
}

function useTimer(key: string, isActive: boolean) {
  const secondsRef = useRef(0);
  const frozenRef = useRef<number | null>(null);
  const prevKeyRef = useRef(key);
  const [display, setDisplay] = useState("00:00");

  useEffect(() => {
    if (!key || key === "none") return;

    if (prevKeyRef.current !== key) {
      prevKeyRef.current = key;
      secondsRef.current = 0;
      frozenRef.current = null;
    }

    if (!isActive) {
      if (frozenRef.current === null) {
        frozenRef.current = secondsRef.current;
      }
      return;
    }

    frozenRef.current = null;

    const id = setInterval(() => {
      secondsRef.current += 1;
      const total = secondsRef.current;
      const m = String(Math.floor(total / 60)).padStart(2, "0");
      const s = String(total % 60).padStart(2, "0");
      setDisplay(`${m}:${s}`);
    }, 1000);

    return () => clearInterval(id);
  }, [key, isActive]);

  return display;
}

const EMPTY_MESSAGES: UIMsg[] = [];

export function ChatArea() {
  const { t, interviews, activeId } = useApp();
  const active = interviews.find((i) => i.id === activeId) ?? interviews[0];
  const { user } = useAuth();

  const [convos, setConvos] = useState<Record<string, UIMsg[]>>({});
  const [isWaiting, setIsWaiting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const loadedRef = useRef<Set<string>>(new Set());

  const isInterviewRunning =
    !!active && (active.status === "ACTIVE" || active.status !== "COMPLETED");
  const time = useTimer(active?.id ?? "none", isInterviewRunning);

  const messages = active
    ? (convos[active.id] ?? EMPTY_MESSAGES)
    : EMPTY_MESSAGES;

  const initials = user?.name ? getDisplayInitials(user.name ?? "") : "";

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isWaiting]);

  // Load messages từ BE khi chuyển interview
  useEffect(() => {
    if (!active) return;
    if (loadedRef.current.has(active.id)) return;
    loadedRef.current.add(active.id);

    getMessagesByInterviewAction(active.id)
      .then((result) => {
        if (!result.success) return;
        const loaded: UIMsg[] = result.data
          .filter((m) => m.role !== "SYSTEM")
          .map((m) => ({
            id: m.id,
            role: apiRoleToUI(m.role as ApiMessageRole),
            content: m.content,
          }));
        setConvos((prev) => ({ ...prev, [active.id]: loaded }));
      })
      .catch(() => {});
  }, [active?.id, active]);

  const send = useCallback(async () => {
    const text = draft.trim();
    if (!text || isWaiting || !active) return;

    const userMsg: UIMsg = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
    };

    setConvos((prev) => ({
      ...prev,
      [active.id]: [...(prev[active.id] ?? []), userMsg],
    }));
    setDraft("");
    setIsWaiting(true);
    setError(null);

    try {
      const result = await sendMessageAction({
        interviewId: active.id,
        content: text,
      });

      if (!result.success) {
        setError(result.message);
        return;
      }

      const { aiMessage } = result.data as {
        userMessage: { id: string; role: string; content: string };
        aiMessage: { id: string; role: string; content: string };
      };

      const assistantMsg: UIMsg = {
        id: aiMessage.id,
        role: "assistant",
        content: aiMessage.content,
      };

      setConvos((prev) => ({
        ...prev,
        [active.id]: [...(prev[active.id] ?? []), assistantMsg],
      }));
    } catch {
      setError("The AI interviewer is unavailable right now.");
    } finally {
      setIsWaiting(false);
    }
  }, [draft, isWaiting, active]);

  const retry = useCallback(async () => {
    if (!active || isWaiting) return;
    const list = convos[active.id] ?? [];
    const lastUser = [...list].reverse().find((m) => m.role === "user");
    if (!lastUser) return;

    setIsWaiting(true);
    setError(null);

    try {
      const result = await sendMessageAction({
        interviewId: active.id,
        content: lastUser.content,
      });

      if (!result.success) {
        setError(result.message);
        return;
      }

      const { aiMessage } = result.data as {
        userMessage: { id: string; role: string; content: string };
        aiMessage: { id: string; role: string; content: string };
      };

      setConvos((prev) => ({
        ...prev,
        [active.id]: [
          ...(prev[active.id] ?? []),
          { id: aiMessage.id, role: "assistant", content: aiMessage.content },
        ],
      }));
    } catch {
      setError("The AI interviewer is unavailable right now.");
    } finally {
      setIsWaiting(false);
    }
  }, [active, isWaiting, convos]);

  const showTyping =
    isWaiting &&
    (messages.length === 0 || messages[messages.length - 1].role === "user");

  return (
    <section className="flex h-screen min-w-0 flex-1 flex-col bg-background">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-border px-6 py-4">
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold tracking-tight text-foreground">
            {active
              ? `${active.position} ${t("interviewWord")}`
              : t("emptyTitle")}
          </h1>
          <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2 py-0.5 font-medium text-accent-foreground">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
              </span>
              {t("aiOnline")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Timer className="h-3.5 w-3.5" />
              <span className="tabular-nums">{time}</span>
            </span>
          </div>
        </div>
      </header>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin">
        <div className="mx-auto max-w-4xl px-8 space-y-6 py-8">
          {messages.map((m) => (
            <MessageBubble key={m.id} msg={m} initials={initials} />
          ))}
          {showTyping && <TypingIndicator />}
          {error && (
            <div className="message-in flex items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              <span className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </span>
              <button
                onClick={retry}
                className="shrink-0 rounded-lg border border-destructive/30 px-3 py-1 text-xs font-medium transition-colors hover:bg-destructive/10"
              >
                {t("retry")}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Composer */}
      <div className="sticky bottom-0 border-t border-border bg-background/95 backdrop-blur">
        <div className="mx-auto max-w-3xl px-6 py-4">
          <div className="flex items-end gap-2 rounded-2xl border border-border bg-card p-2 transition-colors focus-within:border-primary/60 focus-within:ring-4 focus-within:ring-primary/10">
            <button
              aria-label="Upload resume"
              className="rounded-lg p-2 text-muted-foreground transition-colorss mb-1"
            >
              <Paperclip className="h-4.5 w-4.5" />
            </button>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={1}
              placeholder={t("composerPlaceholder")}
              disabled={!isInterviewRunning}
              className="max-h-40 flex-1 resize-none bg-transparent px-1 py-2 text-[15px] leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            />
            <button
              aria-label="Voice input"
              className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <Mic className="h-4.5 w-4.5" />
            </button>
            <button
              onClick={send}
              disabled={!draft.trim() || isWaiting}
              aria-label="Send"
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-xl transition-all",
                draft.trim() && !isWaiting
                  ? "bg-primary text-primary-foreground hover:bg-primary-hover"
                  : "bg-secondary text-muted-foreground",
              )}
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            {t("composerHint")}
          </p>
        </div>
      </div>
    </section>
  );
}
