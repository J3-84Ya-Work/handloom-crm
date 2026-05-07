"use client";

import { useState, useRef, useEffect } from "react";
import { Sparkles, X, Send, Mic } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  role: "user" | "ai";
  content: string;
  timestamp: Date;
}

const QUICK_CHIPS = [
  { label: "📊 Revenue this month", query: "What's my revenue this month?" },
  { label: "🔥 Hot leads today", query: "How many hot leads do I have?" },
  { label: "📦 Pending orders", query: "Show me pending orders" },
  { label: "📞 Missed calls", query: "How many missed calls today?" },
];

const MOCK_RESPONSES: Record<string, string> = {
  "How many hot leads do I have?":
    "You currently have **34 hot leads** across all sources:\n• IndiaMart: 18 leads\n• WhatsApp: 11 leads\n• TradeIndia: 5 leads\n\nTop priority: **Ramesh Gupta** (Mink Blanket ×500, no contact in 3 days) and **Sunita Fabrics** (Bedsheet ×300, contacted yesterday).",
  "What's my revenue this month?":
    "This month's revenue is **₹48.2L** — up 18% vs last month.\n• Blankets: ₹18.4L (38%)\n• Towels: ₹14.2L (29%)\n• Bedsheets: ₹9.6L (20%)\n• Others: ₹6L (13%)\n\nTop customer this month: **Mehta Enterprises** with ₹6.2L.",
  "Show me pending orders":
    "You have **4 pending sale orders** worth ₹6.7L total:\n• SO2024003 — Mohammed Irfan Sheikh — ₹2.8L (Confirmed)\n• SO2024004 — Naresh Kumar Bansal — ₹1.68L (Pending payment)\n• SO2024001 — Rajesh Kumar — ₹1.32L (Dispatched)\n• SO2024005 — Sanjay Malhotra — ₹70.5K (Delivered, pending payment)\n\nTotal outstanding: **₹4.62L**.",
  "How many missed calls today?":
    "You have **2 missed calls** today:\n• 9711234569 (Unknown, 9:15 AM)\n• 9633456781 (Unknown, 10:30 AM)\n\nPlease call back immediately — average missed-call-to-lost-lead rate is 60%. Both numbers are not in your CRM yet.",
};

function getMockResponse(query: string): string {
  // Direct match
  if (MOCK_RESPONSES[query]) return MOCK_RESPONSES[query];

  // Fuzzy match keywords
  const q = query.toLowerCase();
  if (q.includes("revenue") || q.includes("sales")) return MOCK_RESPONSES["What's my revenue this month?"];
  if (q.includes("hot lead") || q.includes("lead")) return MOCK_RESPONSES["How many hot leads do I have?"];
  if (q.includes("order") || q.includes("pending")) return MOCK_RESPONSES["Show me pending orders"];
  if (q.includes("call") || q.includes("missed")) return MOCK_RESPONSES["How many missed calls today?"];

  return "I can help you with data about your customers, leads, orders, calls and WhatsApp conversations. Try asking about:\n• Revenue or sales performance\n• Hot leads and pipeline\n• Pending orders\n• Missed calls today";
}

// Simple markdown-like renderer for bold (**text**) and bullet points
function renderContent(text: string) {
  const lines = text.split("\n");
  return lines.map((line, i) => {
    const boldProcessed = line.split(/\*\*(.*?)\*\*/g).map((part, j) =>
      j % 2 === 1 ? <strong key={j} className="font-bold">{part}</strong> : part
    );
    return (
      <span key={i} className={cn("block", i > 0 && "mt-1.5")}>
        {boldProcessed}
      </span>
    );
  });
}

const INITIAL_AI_MESSAGE: ChatMessage = {
  id: "ai-0",
  role: "ai",
  content:
    "Hi! I'm your data assistant. I have access to all your CRM data — customers, leads, orders, calls, and WhatsApp conversations. Ask me anything!",
  timestamp: new Date(),
};

const SAMPLE_CONVERSATION: ChatMessage[] = [
  INITIAL_AI_MESSAGE,
  {
    id: "u-1",
    role: "user",
    content: "How many hot leads do I have?",
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
  },
  {
    id: "ai-1",
    role: "ai",
    content: MOCK_RESPONSES["How many hot leads do I have?"],
    timestamp: new Date(Date.now() - 5 * 60 * 1000 + 1000),
  },
  {
    id: "u-2",
    role: "user",
    content: "What's my revenue this month?",
    timestamp: new Date(Date.now() - 2 * 60 * 1000),
  },
  {
    id: "ai-2",
    role: "ai",
    content: MOCK_RESPONSES["What's my revenue this month?"],
    timestamp: new Date(Date.now() - 2 * 60 * 1000 + 1000),
  },
];

export function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(SAMPLE_CONVERSATION);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isOpen]);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Simulate AI typing delay
    setTimeout(() => {
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: "ai",
        content: getMockResponse(text.trim()),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 800 + Math.random() * 600);
  };

  const handleChip = (query: string) => {
    sendMessage(query);
  };

  return (
    <>
      {/* FLOATING BUTTON */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-50 group">
          <button
            onClick={() => setIsOpen(true)}
            className="relative h-14 w-14 rounded-full bg-indigo-600 shadow-xl flex items-center justify-center hover:bg-indigo-700 transition-all hover:scale-105"
            aria-label="Open AI assistant"
          >
            {/* Pulse ring */}
            <span className="absolute inset-0 rounded-full bg-indigo-400 animate-ping opacity-20" />
            <Sparkles className="h-6 w-6 text-white relative z-10" />
            {/* Tooltip */}
            <span className="absolute right-16 top-1/2 -translate-y-1/2 bg-[#0F1117] text-white text-xs font-semibold px-3 py-1.5 rounded-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              Chat with your data
            </span>
          </button>
        </div>
      )}

      {/* CHAT PANEL */}
      {isOpen && (
        <div
          className="fixed bottom-6 right-6 z-50 w-[380px] h-[520px] bg-white rounded-2xl border border-[#E8EAF2] shadow-2xl flex flex-col overflow-hidden slide-up"
          style={{ boxShadow: "0 20px 60px rgba(99,102,241,0.15), 0 4px 16px rgba(0,0,0,0.08)" }}
        >
          {/* HEADER */}
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#E8EAF2] bg-gradient-to-r from-indigo-600 to-violet-600">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-xl bg-white/20 flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-white leading-tight">AI Data Assistant</p>
                <p className="text-[10px] text-indigo-200">Ask anything about your business</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-semibold text-indigo-200 bg-white/10 px-2 py-0.5 rounded-full">
                Powered by Claude
              </span>
              <button
                onClick={() => setIsOpen(false)}
                className="h-7 w-7 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
              >
                <X className="h-3.5 w-3.5 text-white" />
              </button>
            </div>
          </div>

          {/* MESSAGES */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-[#F5F6FA]">
            {messages.map((msg, idx) => (
              <div key={msg.id}>
                {msg.role === "ai" ? (
                  <div className="flex gap-2.5">
                    <div className="h-6 w-6 rounded-full bg-indigo-100 flex items-center justify-center shrink-0 mt-0.5">
                      <Sparkles className="h-3 w-3 text-indigo-600" />
                    </div>
                    <div>
                      <div className="bg-white border border-[#E8EAF2] rounded-2xl rounded-tl-none px-3.5 py-2.5 max-w-[280px]">
                        <div className="text-xs text-[#0F1117] leading-relaxed">
                          {renderContent(msg.content)}
                        </div>
                      </div>
                      {/* Quick chips only after first message */}
                      {idx === 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {QUICK_CHIPS.map((chip) => (
                            <button
                              key={chip.label}
                              onClick={() => handleChip(chip.query)}
                              className="text-[10px] font-semibold text-indigo-600 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 px-2.5 py-1 rounded-lg transition-colors"
                            >
                              {chip.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-end">
                    <div className="bg-indigo-600 text-white rounded-2xl rounded-tr-none px-3.5 py-2.5 max-w-[280px]">
                      <p className="text-xs leading-relaxed">{msg.content}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Typing indicator */}
            {isTyping && (
              <div className="flex gap-2.5">
                <div className="h-6 w-6 rounded-full bg-indigo-100 flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="h-3 w-3 text-indigo-600" />
                </div>
                <div className="bg-white border border-[#E8EAF2] rounded-2xl rounded-tl-none px-4 py-3">
                  <div className="flex gap-1 items-center">
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* INPUT ROW */}
          <div className="flex items-center gap-2 px-3 py-3 border-t border-[#E8EAF2] bg-white">
            <input
              type="text"
              placeholder="Ask about revenue, leads, orders…"
              className="flex-1 text-xs bg-[#F5F6FA] border border-[#E8EAF2] rounded-xl px-3 py-2.5 text-[#0F1117] placeholder:text-[#8B8FA8] focus:outline-none focus:ring-2 focus:ring-indigo-200 transition-all"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(input);
                }
              }}
            />
            <button
              className="h-8 w-8 rounded-xl flex items-center justify-center text-[#8B8FA8] hover:text-[#6B7280] hover:bg-[#F5F6FA] transition-colors"
            >
              <Mic className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim()}
              className={cn(
                "h-8 w-8 rounded-xl flex items-center justify-center transition-all",
                input.trim()
                  ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                  : "bg-[#F5F6FA] text-[#8B8FA8] cursor-not-allowed"
              )}
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
