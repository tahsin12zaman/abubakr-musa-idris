"use client";

import { FormEvent, useState } from "react";
import { person } from "@/content/person";

type Message = {
  id: number;
  sender: "user" | "bot";
  text: string;
};

const initialMessages: Message[] = [
  {
    id: 1,
    sender: "bot",
    text: "Assalamu Alaikum! I’m Sheikh Chatbot. I’m happy to be of assistance.",
  },
];

function createReply(message: string): string {
  const query = message.toLowerCase().trim();

  if (
    query.includes("who are you") ||
    query.includes("what are you") ||
    query.includes("your name")
  ) {
    return "I’m Sheikh Chatbot, the assistant for this website. I’m happy to be of assistance.";
  }

  if (
    query.includes("who is he") ||
    query.includes("teacher") ||
    query.includes("about him") ||
    query.includes(person.name.toLowerCase())
  ) {
    return person.introduction;
  }

  if (
    query.includes("book") ||
    query.includes("trial") ||
    query.includes("class")
  ) {
    return "You can arrange a trial class from the Book a trial page.";
  }

  if (
    query.includes("recitation") ||
    query.includes("audio") ||
    query.includes("listen")
  ) {
    return "You can listen to the available recordings on the Recitations page.";
  }

  if (
    query === "hi" ||
    query === "hello" ||
    query.includes("assalamu alaikum") ||
    query.includes("salam")
  ) {
    return "Wa Alaikum Assalam! How may I be of assistance?";
  }

  return "I don’t have information about that yet. I can currently help with information about the teacher, trial classes and recitations.";
}

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>(initialMessages);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const message = input.trim();

    if (!message) {
      return;
    }

    const userMessage: Message = {
      id: Date.now(),
      sender: "user",
      text: message,
    };

    const botMessage: Message = {
      id: Date.now() + 1,
      sender: "bot",
      text: createReply(message),
    };

    setMessages((current) => [...current, userMessage, botMessage]);
    setInput("");
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {isOpen && (
        <section className="mb-4 flex h-[500px] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-white/10 bg-neutral-900 text-white shadow-2xl">
          <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div>
              <h2 className="font-semibold">Sheikh Chatbot</h2>

              <p className="text-xs text-emerald-400">
                Website assistant
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="flex h-9 w-9 items-center justify-center rounded-full text-xl text-neutral-400 transition hover:bg-white/10 hover:text-white"
            >
              ×
            </button>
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
                {message.text}
              </div>
            ))}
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
                aria-label="Send message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-400 font-semibold text-neutral-950 transition hover:bg-emerald-300"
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