export type ChatRole = "user" | "assistant";
export type ChatMessage = { role: ChatRole; content: string };

export type InterviewContext = {
  candidate: string;
  position: string;
  experience: number;
  level: "junior" | "mid" | "senior";
};

/**
 * Streams an interviewer reply from the /api/chat server route token-by-token.
 * Calls onDelta for each chunk of text as it arrives.
 */
export async function streamInterview({
  interview,
  messages,
  onDelta,
  signal,
}: {
  interview: InterviewContext;
  messages: ChatMessage[];
  onDelta: (chunk: string) => void;
  signal?: AbortSignal;
}): Promise<void> {
  const resp = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ interview, messages }),
    signal,
  });

  if (!resp.ok || !resp.body) {
    let message = "The AI interviewer is unavailable right now.";
    try {
      const data = await resp.json();
      if (data?.error) message = data.error;
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let done = false;

  const flushLine = (line: string) => {
    if (line.endsWith("\r")) line = line.slice(0, -1);
    if (line.startsWith(":") || line.trim() === "") return;
    if (!line.startsWith("data: ")) return;
    const jsonStr = line.slice(6).trim();
    if (jsonStr === "[DONE]") {
      done = true;
      return;
    }
    try {
      const parsed = JSON.parse(jsonStr);
      const content = parsed.choices?.[0]?.delta?.content as string | undefined;
      if (content) onDelta(content);
    } catch {
      // partial JSON — re-buffer
      buffer = line + "\n" + buffer;
    }
  };

  while (!done) {
    const { done: streamDone, value } = await reader.read();
    if (streamDone) break;
    buffer += decoder.decode(value, { stream: true });

    let idx: number;
    while ((idx = buffer.indexOf("\n")) !== -1) {
      const line = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 1);
      flushLine(line);
      if (done) break;
    }
  }

  if (buffer.trim()) {
    for (const raw of buffer.split("\n")) {
      if (raw) flushLine(raw);
    }
  }
}
