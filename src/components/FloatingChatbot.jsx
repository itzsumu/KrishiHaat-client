
"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bot,
  X,
  Send,
  Minus,
  Sparkles,
} from "lucide-react";
import ReactMarkdown from "react-markdown";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const FARM_BACKGROUND =
  "https://images.unsplash.com/photo-1655903724829-37b3cd3d4ab9?auto=format&fit=crop&w=1600&q=80";

const initialMessage = {
  role: "assistant",
  content:
    "Hello! 👋 I'm your KrishiHaat Harvest Assistant. Tell me which crops you need, your preferred district, or the quantity you're looking for. I'll help you find available harvest batches!",
};

const suggestions = [
  "Show me available mango batches",
  "I need 10 kg vegetables in Dhaka",
];

function RobotAvatar({ size = "normal" }) {
  const small = size === "small";

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white/80 bg-gradient-to-br from-emerald-300 via-green-700 to-green-950 text-white shadow-lg ${
        small ? "h-7 w-7" : "h-11 w-11"
      }`}
    >
      <div className="absolute inset-[3px] rounded-full border border-white/20 bg-gradient-to-br from-green-800 to-green-950" />

      <Bot
        size={small ? 16 : 26}
        strokeWidth={1.8}
        className="relative z-10 text-emerald-100"
      />

      <span
        className={`absolute z-20 rounded-full bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.9)] ${
          small
            ? "right-1 top-1 h-1.5 w-1.5"
            : "right-1.5 top-1.5 h-2 w-2"
        }`}
      />
    </div>
  );
}

function ThinkingIndicator() {
  return (
    <div className="flex items-center gap-2">
      <RobotAvatar size="small" />

      <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-white/70 bg-white/75 px-3 py-2.5 text-xs text-green-900 shadow-sm backdrop-blur-md">
        <span className="font-medium">Thinking</span>

        <span className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-green-700 [animation-delay:-0.3s]" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-green-700 [animation-delay:-0.15s]" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-green-700" />
        </span>
      </div>
    </div>
  );
}

export default function FloatingChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([initialMessage]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const message = text.trim();

    if (!message || loading) return;

    setMessages((previous) => [
      ...previous,
      { role: "user", content: message },
      { role: "assistant", content: "" },
    ]);

    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        credentials: "include",
        body: JSON.stringify({ message }),
      });

      if (!response.ok) {
        let errorMessage = "Something went wrong.";

        try {
          const data = await response.json();
          errorMessage = data.message || errorMessage;
        } catch {
          // Keep fallback message.
        }

        throw new Error(errorMessage);
      }

      if (!response.body) {
        throw new Error("Streaming is not supported by this connection.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      let buffer = "";
      let receivedText = false;

      const appendText = (chunk) => {
        if (!chunk) return;

        receivedText = true;

        setMessages((previous) => {
          const updated = [...previous];
          const lastIndex = updated.length - 1;

          updated[lastIndex] = {
            ...updated[lastIndex],
            content: updated[lastIndex].content + chunk,
          };

          return updated;
        });
      };

      while (true) {
        const { value, done } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split("\n\n");
        buffer = events.pop() || "";

        for (const event of events) {
          const dataLine = event
            .split("\n")
            .find((line) => line.startsWith("data: "));

          if (!dataLine) continue;

          const data = JSON.parse(dataLine.slice(6));

          if (data.type === "chunk") {
            appendText(data.text);
          }

          if (data.type === "error") {
            throw new Error(data.message);
          }
        }
      }

      buffer += decoder.decode();

      if (buffer.trim()) {
        const dataLine = buffer
          .split("\n")
          .find((line) => line.startsWith("data: "));

        if (dataLine) {
          const data = JSON.parse(dataLine.slice(6));

          if (data.type === "chunk") {
            appendText(data.text);
          }

          if (data.type === "error") {
            throw new Error(data.message);
          }
        }
      }

      if (!receivedText) {
        throw new Error("The assistant returned an empty response.");
      }
    } catch (err) {
      setError(
        err.message ||
          "Unable to connect to the assistant. Please try again."
      );

      setMessages((previous) => {
        const updated = [...previous];

        if (
          updated.length > 0 &&
          updated[updated.length - 1].role === "assistant" &&
          !updated[updated.length - 1].content
        ) {
          updated.pop();
        }

        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Harvest Assistant"
          className="fixed bottom-5 right-5 z-[100] flex h-14 w-14 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-green-700 to-green-950 shadow-[0_8px_30px_rgba(20,83,45,0.4)] transition-all duration-300 hover:scale-110"
        >
          <RobotAvatar />

          <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-lime-400 text-green-950">
            <Sparkles size={9} />
          </span>
        </button>
      )}

      {isOpen && (
        <section
          className="fixed bottom-4 right-3 z-[100] flex h-[min(490px,calc(100vh-32px))] w-[min(350px,calc(100vw-24px))] flex-col overflow-hidden rounded-[24px] border border-white/60 shadow-[0_15px_50px_rgba(15,60,35,0.25)] sm:bottom-5 sm:right-5"
          style={{
            backgroundImage: `linear-gradient(rgba(247,255,247,0.35), rgba(247,255,247,0.35)), url("${FARM_BACKGROUND}")`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
          aria-label="KrishiHaat Harvest Assistant"
        >
          <div className="relative flex items-center gap-3 overflow-hidden bg-gradient-to-r from-green-950 via-green-900 to-green-800 px-4 py-3.5 text-white">
            <div className="absolute -right-5 -top-8 h-24 w-24 rounded-full bg-emerald-400/15 blur-2xl" />

            <div className="relative z-10">
              <RobotAvatar />
            </div>

            <div className="relative z-10 min-w-0 flex-1">
              <h2 className="text-sm font-bold tracking-wide">
                Harvest Assistant
              </h2>
              <p className="mt-0.5 text-[11px] text-green-200">
                Your KrishiHaat AI companion 🌱
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Minimize chat"
              className="relative z-10 rounded-full p-2 text-white/80 transition hover:bg-white/15"
            >
              <Minus size={18} />
            </button>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="relative z-10 rounded-full p-2 text-white/80 transition hover:bg-white/15"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto p-3.5">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-2 ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                {message.role === "assistant" && (
                  <RobotAvatar size="small" />
                )}

                <div
                  className={`max-w-[84%] rounded-2xl px-3 py-2.5 text-[12px] leading-5 shadow-sm ${
                    message.role === "user"
                      ? "whitespace-pre-wrap rounded-br-sm border border-green-700/20 bg-green-900/95 text-white"
                      : "rounded-bl-sm border border-white/70 bg-white/75 text-gray-800 backdrop-blur-md"
                  }`}
                >
                  {message.role === "assistant" ? (
                    <ReactMarkdown
                      components={{
                        p: ({ children }) => (
                          <p className="mb-1 leading-5 last:mb-0">
                            {children}
                          </p>
                        ),
                        ul: ({ children }) => (
                          <ul className="my-1 list-disc space-y-0 pl-4">
                            {children}
                          </ul>
                        ),
                        ol: ({ children }) => (
                          <ol className="my-1 list-decimal space-y-0 pl-4">
                            {children}
                          </ol>
                        ),
                        li: ({ children }) => (
                          <li className="pl-0.5 leading-5">
                            {children}
                          </li>
                        ),
                        strong: ({ children }) => (
                          <strong className="font-semibold text-green-950">
                            {children}
                          </strong>
                        ),
                      }}
                    >
                      {message.content}
                    </ReactMarkdown>
                  ) : (
                    message.content
                  )}
                </div>
              </div>
            ))}

            {loading &&
              !messages[messages.length - 1]?.content && (
                <ThinkingIndicator />
              )}

            {error && (
              <p className="ml-9 rounded-lg border border-red-200/70 bg-red-50/80 p-2.5 text-[11px] text-red-700">
                {error}
              </p>
            )}

            <div ref={messagesEndRef} />
          </div>

          {messages.length === 1 && !loading && (
            <div className="border-t border-white/30 bg-transparent px-3 py-2.5">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-green-950">
                <Sparkles size={12} className="mr-1 inline" />
                Try asking
              </p>

              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    disabled={loading}
                    onClick={() => sendMessage(suggestion)}
                    className="rounded-full border border-green-900/20 bg-white/55 px-2.5 py-1.5 text-[10px] text-green-950 backdrop-blur-sm transition hover:border-green-700 hover:bg-white/75 disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-white/30 bg-transparent p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about crops or harvests..."
              maxLength={1000}
              disabled={loading}
              className="h-10 min-w-0 flex-1 rounded-full border border-white/50 bg-white/40 px-3.5 text-xs text-gray-900 outline-none backdrop-blur-sm transition placeholder:text-gray-600 focus:border-green-700 focus:bg-white/60"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-900 text-white shadow-md transition hover:bg-green-950 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send size={16} />
            </button>
          </form>

          <div className="bg-green-950/85 py-1.5 text-center text-[9px] tracking-wide text-green-100">
            Powered by Gemini AI · KrishiHaat 🌱
          </div>
        </section>
      )}
    </>
  );
}
