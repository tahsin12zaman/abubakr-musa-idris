"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";

import { useAudio } from "@/components/audio-provider";
import { recitations } from "@/content/recitations";
import type { ChatReply } from "@/lib/chat-types";

type Message = {
  id: number;
  sender: "user" | "bot";
  reply: ChatReply;
};

const initialMessages: Message[] = [
  {
    id: 1,
    sender: "bot",
    reply: {
      text: "Assalamu Alaikum! I’m Sheikh Chatbot. I’m happy to be of assistance.",
    },
  },
];

export function Chatbot() {
  const { currentRecitation, isPlaying, playRecitation } = useAudio();
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const message = input.trim();

    if (!message) {
      return;
    }

    const userMessage: Message = {
      id: Date.now(),
      sender: "user",
      reply: { text: message },
    };

    setMessages((current) => [...current, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const history = messages.slice(-8).map((item) => ({
        role: item.sender === "user" ? "user" : "assistant",
        text: item.reply.text,
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history }),
      });
      const data = await response.json();

      const reply: ChatReply = response.ok
        ? data
        : {
            text:
              data.error ||
              "I’m sorry, but I’m temporarily unable to answer that.",
          };

      setMessages((current) => [
        ...current,
        { id: Date.now() + 1, sender: "bot", reply },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: Date.now() + 1,
          sender: "bot",
          reply: {
            text: "I’m sorry, but I’m temporarily unable to connect.",
          },
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {isOpen && (
        <section
          className={`mb-4 flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-neutral-900 text-white shadow-2xl transition-[width,height] duration-300 ease-out motion-reduce:transition-none ${
            isExpanded
              ? "h-[calc(100dvh-7rem)] w-[calc(100vw-2.5rem)] sm:h-[min(78vh,720px)] sm:w-[min(75vw,1100px)]"
              : "h-[500px] w-[calc(100vw-2.5rem)] max-w-sm"
          }`}
        >
          <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div>
              <h2 className="font-semibold">Sheikh Chatbot</h2>

              <p className="text-xs text-emerald-400">
                Website assistant
              </p>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsExpanded((current) => !current)}
                aria-label={isExpanded ? "Minimize chat" : "Maximize chat"}
                title={isExpanded ? "Minimize" : "Maximize"}
                className="flex h-9 w-9 items-center justify-center rounded-full text-lg text-neutral-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70"
              >
                <span aria-hidden="true">{isExpanded ? "↙" : "↗"}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                title="Close"
                className="flex h-9 w-9 items-center justify-center rounded-full text-xl text-neutral-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70"
              >
                ×
              </button>
            </div>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={
                  message.sender === "user"
                    ? "ml-auto max-w-[85%] whitespace-pre-line rounded-2xl rounded-br-md bg-emerald-400 px-4 py-3 text-sm leading-6 text-neutral-950"
                    : "max-w-[85%] whitespace-pre-line rounded-2xl rounded-bl-md bg-white/10 px-4 py-3 text-sm leading-6 text-neutral-200"
                }
              >
                <p className="whitespace-pre-line">{message.reply.text}</p>

                {message.sender === "bot" && message.reply.link && (
                  <Link
                    href={message.reply.link.href}
                    className="mt-2 inline-flex font-semibold text-emerald-300 underline decoration-emerald-400/40 underline-offset-4 hover:text-emerald-200"
                  >
                    {message.reply.link.label}
                  </Link>
                )}

                {message.sender === "bot" && message.reply.audio && (() => {
                  const recitation = recitations.find(
                    (item) => item.id === message.reply.audio?.recitationId,
                  );

                  if (!recitation) return null;

                  const playing =
                    currentRecitation?.id === recitation.id && isPlaying;

                  return (
                    <button
                      type="button"
                      onClick={() => playRecitation(recitation)}
                      className="mt-3 flex w-full items-center gap-3 rounded-2xl border border-emerald-400/20 bg-neutral-950/70 p-3 text-left transition hover:border-emerald-400/40"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-400 text-neutral-950">
                        {playing ? "Ⅱ" : "▶"}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-white">
                          {message.reply.audio.title}
                        </span>
                        <span className="text-[11px] text-neutral-400">
                          {playing ? "Playing" : "Play complete recitation"}
                        </span>
                      </span>
                    </button>
                  );
                })()}
              </div>
            ))}

            {isLoading && (
              <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-white/10 px-4 py-3 text-sm text-neutral-400">
                Thinking…
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t border-white/10 p-4"
          >
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-neutral-950 p-1.5">
              <input
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Type your message..."
                aria-label="Chat message"
                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-white outline-none placeholder:text-neutral-500"
              />

              <button
                type="submit"
                disabled={isLoading}
                aria-label="Send message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-400 font-semibold text-neutral-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                ↑
              </button>
            </div>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        aria-label={isOpen ? "Close chatbot" : "Open chatbot"}
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-400 text-2xl text-neutral-950 shadow-lg shadow-black/30 transition hover:scale-105 hover:bg-emerald-300"
      >
        {isOpen ? "×" : "💬"}
      </button>
    </div>
  );
}
