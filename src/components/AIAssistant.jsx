import { useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUp,
  GitCompareArrows,
  Search,
  ShoppingBag,
  Sparkles,
} from "lucide-react";

import { useSite } from "../site/SiteContext.jsx";
import lightRobot from "../assets/faqiri-ai-robot-light.webp";
import "./AIAssistant.css";

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const API_URL = `${API_BASE}/api/chat`;
const MAX_HISTORY_LENGTH = 24_000;

function boundedHistory(history, latestText) {
  const allMessages = [...history, { role: "user", content: latestText }].slice(-20);
  const selected = [];
  let totalLength = 0;

  for (const item of [...allMessages].reverse()) {
    if (totalLength + item.content.length > MAX_HISTORY_LENGTH) break;
    selected.unshift({ role: item.role, content: item.content });
    totalLength += item.content.length;
  }
  return selected;
}

export default function AIAssistant() {
  const { lang, dark } = useSite();
  const navigate = useNavigate();
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [failedText, setFailedText] = useState("");
  const conversationRef = useRef(null);
  const isDari = lang === "fa";

  const copy = isDari
    ? {
        greeting: "\u0633\u0644\u0627\u0645! \u0645\u0646 \u062f\u0633\u062a\u06cc\u0627\u0631 \u062e\u0631\u06cc\u062f \u0641\u0642\u06cc\u0631\u06cc \u0647\u0633\u062a\u0645. \u062f\u0631\u0628\u0627\u0631\u0647\u0654 \u0645\u062d\u0635\u0648\u0644\u0627\u062a \u0648 \u062e\u0631\u06cc\u062f \u0686\u0637\u0648\u0631 \u06a9\u0645\u06a9 \u06a9\u0646\u0645\u061f",
        placeholder: "\u067e\u06cc\u0627\u0645 \u062e\u0648\u062f \u0631\u0627 \u0628\u0646\u0648\u06cc\u0633\u06cc\u062f...",
        send: "\u0627\u0631\u0633\u0627\u0644 \u067e\u06cc\u0627\u0645",
        error: "\u067e\u06cc\u0627\u0645 \u0627\u0631\u0633\u0627\u0644 \u0646\u0634\u062f. \u0644\u0637\u0641\u0627\u064b \u062f\u0648\u0628\u0627\u0631\u0647 \u062a\u0644\u0627\u0634 \u06a9\u0646\u06cc\u062f.",
        retry: "\u062f\u0648\u0628\u0627\u0631\u0647 \u062a\u0644\u0627\u0634 \u06a9\u0646\u06cc\u062f",
        loading: "\u062f\u0631 \u062d\u0627\u0644 \u0646\u0648\u0634\u062a\u0646...",
        note: "\u0645\u0646 \u0641\u0642\u0637 \u062f\u0631\u0628\u0627\u0631\u0647\u0654 \u0645\u062d\u0635\u0648\u0644\u0627\u062a \u0648 \u062e\u062f\u0645\u0627\u062a \u0641\u0642\u06cc\u0631\u06cc \u067e\u0627\u0633\u062e \u0645\u06cc\u200c\u062f\u0647\u0645. \u0644\u0637\u0641\u0627\u064b \u0627\u0637\u0644\u0627\u0639\u0627\u062a \u062e\u0635\u0648\u0635\u06cc \u0646\u0641\u0631\u0633\u062a\u06cc\u062f.",
        quickActions: "\u0686\u0637\u0648\u0631 \u06a9\u0645\u06a9 \u06a9\u0646\u0645\u061f",
        search: "\u067e\u06cc\u062f\u0627 \u06a9\u0631\u062f\u0646 \u0645\u062d\u0635\u0648\u0644",
        compare: "\u0645\u0642\u0627\u06cc\u0633\u0647 \u0645\u062d\u0635\u0648\u0644\u0627\u062a",
        orders: "\u0631\u0627\u0647\u0646\u0645\u0627\u06cc\u06cc \u0633\u0641\u0627\u0631\u0634",
      }
    : {
        greeting: "Hello! I’m FAQiRi’s shopping assistant. I can help with products and shopping.",
        placeholder: "Ask about FAQiRi products or shopping...",
        send: "Send message",
        error: "Your message could not be sent. Please try again.",
        retry: "Try again",
        loading: "Thinking...",
        note: "I can only help with FAQiRi products and store services. Please don’t share private information.",
        quickActions: "How can I help?",
        search: "Find products",
        compare: "Compare products",
        orders: "Order help",
      };

  const quickActions = [
    { label: copy.search, icon: Search },
    { label: copy.compare, icon: GitCompareArrows },
    { label: copy.orders, icon: ShoppingBag },
  ];

  useLayoutEffect(() => {
    const conversation = conversationRef.current;
    if (conversation) conversation.scrollTop = conversation.scrollHeight;
  }, [messages, loading, error]);

  async function sendMessage(text, history = messages) {
    if (!text || loading) return;
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: boundedHistory(history, text) }),
        signal: AbortSignal.timeout(30_000),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || typeof result.reply !== "string" || !result.reply.trim()) {
        throw new Error(copy.error);
      }

      setMessages((current) => [
        ...current,
        { role: "user", content: text },
        { role: "assistant", content: result.reply.trim() },
      ]);
      setFailedText("");
      setError("");
    } catch {
      setFailedText(text);
      setError(copy.error);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || loading) return;
    setDraft("");
    sendMessage(text);
  }

  function retryLastMessage() {
    if (!failedText || loading) return;
    sendMessage(failedText);
  }

  return (
    <section
      className={`ai-assistant${dark ? " is-dark" : ""}`}
      lang={isDari ? "fa" : "en"}
      dir={isDari ? "rtl" : "ltr"}
    >
      <div className={`ai-assistant-layout${isDari ? " is-rtl" : ""}`}>
        <section className="ai-assistant-chat" aria-label={isDari ? "گفتگو با FAQiRi" : "Chat with FAQiRi"}>
          <header className="ai-assistant-topbar">
            <span className="ai-assistant-brand" dir="ltr">FAQiRi <span>AI</span></span>
          </header>

          <div className="ai-assistant-conversation" ref={conversationRef} aria-live="polite" aria-busy={loading}>
            <p className="ai-assistant-greeting">
              <Sparkles aria-hidden="true" className="ai-assistant-sparkle" size={17} />
              {copy.greeting}
            </p>
            {messages.length === 0 && (
              <div className="ai-assistant-quick-actions">
                <p>{copy.quickActions}</p>
                {quickActions.map(({ label, icon: Icon }) => (
                  <button key={label} type="button" onClick={() => label === copy.search ? navigate("/shop#products", { state: { fromAssistant: true } }) : setDraft(label)}>
                    <Icon aria-hidden="true" size={17} />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            )}
            {messages.map((item, index) => (
              <p className={`ai-assistant-message is-${item.role}`} key={`${index}-${item.role}`} dir="auto">
                {item.content}
              </p>
            ))}
            {loading && <p className="ai-assistant-status" role="status">{copy.loading}<span aria-hidden="true">…</span></p>}
            {error && (
              <div className="ai-assistant-error" role="alert">
                <span>{error}</span>
                <button type="button" onClick={retryLastMessage} disabled={loading}>{copy.retry}</button>
              </div>
            )}
          </div>

          <form className="ai-assistant-composer" onSubmit={handleSubmit}>
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={copy.placeholder}
              aria-label={copy.placeholder}
              autoComplete="off"
              maxLength={4000}
              dir="auto"
            />
            <button type="submit" aria-label={copy.send} title={copy.send} disabled={loading || !draft.trim()}>
              <ArrowUp aria-hidden="true" size={20} />
            </button>
          </form>
          <p className="ai-assistant-note">{copy.note}</p>
        </section>

        <div className="ai-assistant-robot" aria-hidden="true">
          <img src={lightRobot} alt="" />
        </div>
      </div>
    </section>
  );
}
