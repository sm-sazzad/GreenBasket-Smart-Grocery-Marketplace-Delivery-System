"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Sparkles, X, Send, Loader2, Bot } from "lucide-react";
import { API_URL } from "@/lib/api";

type ProductCard = {
  _id: string;
  name: string;
  image?: string;
  price: number;
  discountPrice?: number | null;
  discountPercent?: number;
  unit: string;
};

type Message = {
  role: "user" | "ai";
  text: string;
  products?: ProductCard[];
};

const QUICK_PROMPTS = [
  "Weekly grocery list under ৳1000",
  "Fresh vegetables available?",
  "Highest discount products?",
];

// AI উত্তরের **স্টার** চিহ্ন পরিষ্কার করার সহজ ফাংশন
function cleanText(text: string) {
  return text.replace(/\*\*/g, "").replace(/^\* /gm, "- ");
}

export default function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "ai",
      text: "Hi! I'm GreenBasket AI. Ask me about products, discounts, meal ideas, or weekly shopping lists!",
    },
  ]);

  // নতুন মেসেজ এলে অটোমেটিক নিচে স্ক্রল করার জন্য
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading, open]);

  // ব্যাকএন্ডের POST /ai/chat এ মেসেজ পাঠানো
  const sendMessage = async (text: string) => {
    const question = text.trim();
    if (!question || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "AI could not reply.");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: data.reply || "Sorry, I couldn't generate a reply.",
          products: Array.isArray(data.products) ? data.products : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "Something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-5 sm:right-5">
      {/* Chat Box */}
      {open && (
        <div className="mb-3 flex h-[70vh] max-h-120 w-[calc(100vw-2rem)] max-w-92.5 flex-col overflow-hidden rounded-3xl border border-[#003B2F]/15 bg-[#FAF7F0] shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-[#003B2F] px-5 py-4 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#A6E22E] text-[#003B2F]">
                <Bot className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-extrabold">GreenBasket AI</p>
                <p className="text-[11px] text-[#A6E22E]">
                  Grocery Shopping Assistant
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI"
              className="cursor-pointer rounded-full p-1.5 text-white/75 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[#003B2F] text-white"
                      : "border border-[#003B2F]/10 bg-white text-[#003B2F]"
                  }`}
                >
                  {msg.role === "ai" ? cleanText(msg.text) : msg.text}
                </div>

                {/* Product Cards (image + price + link) */}
                {msg.products && msg.products.length > 0 && (
                  <div className="mt-2 grid w-[92%] gap-2">
                    {msg.products.map((p) => (
                      <Link
                        key={p._id}
                        href={`/products/${p._id}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 rounded-2xl border border-[#003B2F]/10 bg-white p-2 hover:border-[#2FA84F]"
                      >
                        {p.image && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={p.image}
                            alt={p.name}
                            className="h-11 w-11 shrink-0 rounded-xl object-cover"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-extrabold">
                            {p.name}
                          </p>
                          <p className="text-[11px] font-bold text-[#2FA84F]">
                            ৳{p.discountPrice ?? p.price} / {p.unit}
                            {p.discountPercent ? (
                              <span className="ml-1.5 rounded-full bg-[#A6E22E] px-1.5 py-0.5 text-[10px] text-[#003B2F]">
                                -{p.discountPercent}%
                              </span>
                            ) : null}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 rounded-2xl border border-[#003B2F]/10 bg-white px-4 py-2.5 text-xs font-semibold text-[#003B2F]/70 w-fit">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#2FA84F]" />
                Thinking...
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Quick Prompt Buttons */}
          {messages.length === 1 && (
            <div className="flex flex-wrap gap-1.5 px-4 pb-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="cursor-pointer rounded-full border border-[#003B2F]/15 bg-white px-3 py-1 text-[11px] font-bold text-[#003B2F]/80 hover:border-[#2FA84F]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-[#003B2F]/10 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about groceries..."
              className="h-10 flex-1 rounded-full border border-[#003B2F]/15 bg-[#FAF7F0] px-4 text-sm outline-none focus:border-[#2FA84F]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#A6E22E] text-[#003B2F] hover:bg-[#95cf24] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button with subtle premium live indicator */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close AI Assistant" : "Open AI Assistant"}
        className="relative ml-auto flex h-12 w-12 cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#A6E22E]/40 bg-[#003B2F] px-0 font-bold text-[#A6E22E] shadow-[0_12px_32px_rgba(0,59,47,0.35),0_0_20px_rgba(166,226,46,0.2)] transition duration-300 hover:scale-105 hover:border-[#A6E22E] sm:h-14 sm:w-auto sm:px-5"
      >
        <Sparkles className="h-5 w-5" />
        <span className="hidden text-sm sm:inline">
          {open ? "Close AI" : "Ask AI"}
        </span>
        {!open && (
          <span className="absolute right-1.5 top-1.5 flex h-2.5 w-2.5 sm:relative sm:right-auto sm:top-auto">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#A6E22E] opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#A6E22E]" />
          </span>
        )}
      </button>
    </div>
  );
}
