"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Send, Bot, User, Sparkles } from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const suggestions = [
  "Show me available mango batches",
  "I need 10 kg vegetables in Dhaka",
  "Which crops are available for the next harvest?",
];

export default function AiAssistantPage() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! 👋 I am your KrishiHaat Harvest Assistant. Tell me which crops you need, your preferred district, or how much quantity you want. I'll help you find available harvest batches!",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sendMessage = async (text) => {
    const message = text.trim();

    if (!message || loading) return;

    setMessages((previous) => [
      ...previous,
      { role: "user", content: message },
    ]);

    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ message }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.answer,
        },
      ]);
    } catch (err) {
      setError(
        err.message ||
          "Unable to connect to the assistant. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  return (
    <main className="min-h-screen bg-[#FAF8F3] px-4 py-8 text-gray-800">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-green-700"
        >
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <div className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-lg">
          {/* Header */}
          <div className="flex items-center gap-4 bg-green-800 px-5 py-6 text-white sm:px-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
              <Bot size={28} />
            </div>

            <div>
              <h1 className="text-xl font-bold sm:text-2xl">
                Harvest Assistant
              </h1>
              <p className="mt-1 text-sm text-green-100">
                Your AI-powered farm produce assistant
              </p>
            </div>

            <Sparkles className="ml-auto hidden sm:block" size={26} />
          </div>

          {/* Chat messages */}
          <div className="h-[480px] space-y-5 overflow-y-auto p-4 sm:p-7">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                {message.role === "assistant" && (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-800">
                    <Bot size={19} />
                  </div>
                )}

                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-7 ${
                    message.role === "user"
                      ? "rounded-br-sm bg-green-800 text-white"
                      : "rounded-bl-sm bg-gray-100 text-gray-800"
                  }`}
                >
                  {message.content}
                </div>

                {message.role === "user" && (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-200 text-gray-700">
                    <User size={19} />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 text-green-800">
                  <Bot size={19} />
                </div>

                <div className="rounded-2xl bg-gray-100 px-4 py-3 text-sm text-gray-500">
                  Assistant is thinking...
                </div>
              </div>
            )}

            {error && (
              <p className="ml-12 text-sm text-red-600">{error}</p>
            )}
          </div>

          {/* Suggested questions */}
          <div className="border-t border-gray-100 px-4 py-4 sm:px-7">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
              Try asking
            </p>

            <div className="flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  disabled={loading}
                  onClick={() => sendMessage(suggestion)}
                  className="rounded-full border border-green-200 px-3 py-2 text-xs text-green-800 transition hover:bg-green-50 disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          {/* Message input */}
          <form
            onSubmit={handleSubmit}
            className="flex gap-3 border-t border-gray-100 bg-gray-50 p-4 sm:p-6"
          >
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about crops, quantity, district or price..."
              maxLength={1000}
              disabled={loading}
              className="min-w-0 flex-1 rounded-full border border-gray-200 bg-white px-5 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-800 text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Send message"
            >
              <Send size={19} />
            </button>
          </form>
        </div>

        <p className="mt-4 text-center text-xs text-gray-500">
          Powered by Gemini AI · KrishiHaat Harvest Assistant
        </p>
      </div>
    </main>
  );
}