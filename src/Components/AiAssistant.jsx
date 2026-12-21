import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FiMessageCircle, FiSend, FiX } from "react-icons/fi";
import api from "../Services/api";
import { useAuth } from "../Contexts/AuthContext";

const GREETING = {
  sender: "ai",
  text: "Hi! I'm Bolt, FitForce's supplement assistant. Ask me about protein, creatine, pre-workout, or which product fits your goal.",
};

const SUGGESTIONS = ["Which whey is best for beginners?", "How should I take creatine?", "Pre-workout vs. coffee?"];

const AiAssistant = () => {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([GREETING]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Checkout has its own focused layout; keep the assistant out of the way there.
  if (pathname.startsWith("/checkout") || pathname.startsWith("/ordersuccess")) return null;

  // Product pages have a sticky buy bar on phones; sit above it.
  const lift = pathname.startsWith("/products/") ? "bottom-20 sm:bottom-5" : "bottom-5";

  const sendMessage = async (text = question) => {
    const userQuestion = text.trim();
    if (!userQuestion || loading) return;

    setMessages((prev) => [...prev, { sender: "user", text: userQuestion }]);
    setQuestion("");
    setLoading(true);

    try {
      const res = await api.post("/Ai/ask", { question: userQuestion });
      setMessages((prev) => [...prev, { sender: "ai", text: res.data.answer }]);
    } catch (err) {
      const text =
        err?.response?.status === 429
          ? "You're asking quickly! Please wait a minute and try again."
          : "Sorry, I couldn't reach the assistant right now. Please try again shortly.";
      setMessages((prev) => [...prev, { sender: "ai", text }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close assistant" : "Ask Bolt, the supplement assistant"}
        className={`fixed right-4 z-40 flex h-12 items-center gap-2 rounded-full bg-ink pl-4 pr-5 text-sm font-semibold text-white shadow-[0_8px_30px_-6px_rgba(0,0,0,0.45)] transition hover:bg-neutral-800 sm:right-5 ${lift}`}
      >
        {isOpen ? <FiX className="h-5 w-5 text-brand" /> : <FiMessageCircle className="h-5 w-5 text-brand" />}
        <span className="hidden sm:inline">{isOpen ? "Close" : "Ask Bolt"}</span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Bolt supplement assistant"
          className={`fixed right-3 z-40 flex h-[min(600px,72vh)] w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-2xl sm:right-5 sm:w-[380px] ${
            pathname.startsWith("/products/") ? "bottom-36 sm:bottom-20" : "bottom-20"
          }`}
        >
          <header className="flex items-center justify-between bg-ink px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-white">Bolt · Supplement assistant</p>
              <p className="text-xs text-neutral-400">AI answers, not medical advice</p>
            </div>
            <button type="button" onClick={() => setIsOpen(false)} className="rounded p-1 text-neutral-400 hover:text-white" aria-label="Close">
              <FiX className="h-5 w-5" />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-surface p-4">
            {messages.map((msg, index) => (
              <div key={index} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-lg px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.sender === "user" ? "bg-brand text-ink" : "border border-neutral-200 bg-white text-neutral-800"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex">
                <div className="flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-3.5 py-3">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            )}

            {user && messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => sendMessage(s)} className="rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium hover:border-ink">
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {user ? (
            <form
              className="flex items-center gap-2 border-t border-neutral-200 p-3"
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
            >
              <label htmlFor="bolt-input" className="sr-only">Your question</label>
              <input
                id="bolt-input"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask about supplements…"
                autoComplete="off"
                className="field h-10 flex-1"
              />
              <button type="submit" disabled={!question.trim() || loading} className="btn btn-dark h-10 w-10 px-0" aria-label="Send">
                <FiSend className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <div className="border-t border-neutral-200 p-4 text-center">
              <p className="text-sm text-neutral-600">Sign in to chat with Bolt.</p>
              <Link to="/login" state={{ from: pathname }} onClick={() => setIsOpen(false)} className="btn btn-dark btn-sm mt-3 w-full">
                Sign in
              </Link>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default AiAssistant;
