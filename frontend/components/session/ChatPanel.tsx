"use client";

import { useEffect, useRef, useState } from "react";
import { LogOut } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { SessionTimer } from "./SessionTimer";
import { ChatInput } from "./ChatInput";
import { MessageBubble } from "./MessageBubble";
import type { ChatMessage } from "./useSession";

interface ChatPanelProps {
  messages: ChatMessage[];
  streaming: string;
  isStreaming: boolean;
  isAiTyping: boolean;
  ended: boolean;
  onSend: (text: string) => void;
  onEnd: () => void;
}

function TypingIndicator() {
  return (
    <div className="flex justify-start">
      <div className="glass flex items-center gap-1.5 rounded-2xl rounded-tl-sm px-4 py-3.5">
        <span className="typing-dot" />
        <span className="typing-dot [animation-delay:0.2s]" />
        <span className="typing-dot [animation-delay:0.4s]" />
      </div>
    </div>
  );
}

export function ChatPanel({
  messages,
  streaming,
  isStreaming,
  isAiTyping,
  ended,
  onSend,
  onEnd,
}: ChatPanelProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, streaming, isAiTyping]);

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
        <SessionTimer running={!ended} />
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<LogOut className="h-4 w-4" />}
          onClick={() => setConfirmOpen(true)}
        >
          End Session
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-6">
        {messages.map((m) => (
          <MessageBubble key={m.id} role={m.role} content={m.content} />
        ))}
        {isStreaming && streaming && (
          <MessageBubble role="assistant" content={streaming} streaming />
        )}
        {isAiTyping && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <ChatInput onSend={onSend} disabled={isStreaming || isAiTyping || ended} />

      {/* End confirmation */}
      <Modal
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="End this session?"
        description="We'll finalize your scores and update your knowledge graph. You can review the transcript later from your history."
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>
              Keep learning
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setConfirmOpen(false);
                onEnd();
              }}
            >
              End session
            </Button>
          </>
        }
      />
    </div>
  );
}
