import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCopy, faArrowUp, faCheck } from "@fortawesome/free-solid-svg-icons";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function MainScreen({ activeChat, setChats, onOpenSidebar }) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const sendMessage = async () => {
    if (!input.trim() || loading || !activeChat) return;

    const currentInput = input;
    setInput("");
    setLoading(true);

    const userMsg = {
      role: "user",
      text: currentInput,
    };

    // 1. Add user message
    setChats((prev) =>
      prev.map((chat) => {
        if (chat.id !== activeChat.id) return chat;

        const isFirstMessage = chat.messages.length === 0;

        return {
          ...chat,
          title: isFirstMessage ? currentInput.trim().slice(0, 35) : chat.title,
          messages: [...chat.messages, userMsg],
        };
      }),
    );
    try {
      const baseMessages = [
        ...activeChat.messages.map((m) => ({
          role: m.role === "ai" ? "assistant" : "user",
          content: m.text,
        })),
        {
          role: "user",
          content: currentInput,
        },
      ];

      // =========================
      // 1. CALL 3 MODELS
      // =========================
      const apiKey = import.meta.env.VITE_API_KEY;
      const [gptRes, geminiRes, llamaRes] = await Promise.all([
        fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "openai/gpt-4o-mini",
            messages: baseMessages,
          }),
        }).then((r) => r.json()),

        fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "google/gemini-2.0-flash-001",
            messages: baseMessages,
          }),
        }).then((r) => r.json()),

        fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "meta-llama/llama-3.1-8b-instruct",
            messages: baseMessages,
          }),
        }).then((r) => r.json()),
      ]);

      const gpt = gptRes?.choices?.[0]?.message?.content || "";
      const gemini = geminiRes?.choices?.[0]?.message?.content || "";
      const llama = llamaRes?.choices?.[0]?.message?.content || "";

      // =========================
      // 2. JUDGE MODEL (FINAL ANSWER)
      // =========================

      const judgePrompt = `
You are an expert AI system that merges multiple AI model responses into a single high-quality answer.

You will be given 3 responses from different AI models:

Response 1:
${gpt}

Response 2:
${gemini}

Response 3:
${llama}

Your task is to create ONE final answer by intelligently combining the best parts of all responses.

STRICT RULES:
- Do NOT mention or refer to AI models in any way
- Do NOT say "GPT", "Gemini", or "Llama"
- Remove repetition, but KEEP all useful and important details
- Preserve depth, explanations, and reasoning
- If any response is weak or incorrect, improve or replace it using better logic
- Merge overlapping ideas smoothly without losing meaning
- Ensure the answer is complete and well-explained (do NOT shorten unnecessarily)
- Prefer clarity, accuracy, and usefulness over brevity

OUTPUT STYLE:
- Well-structured paragraphs
- Clear flow of explanation
- Natural human-like writing
- Informative and detailed
- Not too short, not overly long
`;

      const judgeRes = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "openai/gpt-4o-mini",
            messages: [
              {
                role: "user",
                content: judgePrompt,
              },
            ],
          }),
        },
      );

      const judgeData = await judgeRes.json();

      const finalText =
        judgeData?.choices?.[0]?.message?.content ||
        "No final response generated";

      // =========================
      // 3. ADD FINAL AI RESPONSE
      // =========================

      const aiMsg = {
        role: "ai",
        text: finalText,
      };

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === activeChat.id
            ? {
                ...chat,
                messages: [...chat.messages, aiMsg],
              }
            : chat,
        ),
      );
    } catch (err) {
      const errorMsg = {
        role: "ai",
        text: "Error: Multi-LLM request failed",
      };

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === activeChat.id
            ? {
                ...chat,
                messages: [...chat.messages, errorMsg],
              }
            : chat,
        ),
      );
    }

    setLoading(false);
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <main className="flex flex-col flex-1 overflow-hidden bg-[#09090f]">
      {/* Mobile top bar */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10 bg-[#0f0f18] md:hidden">
        <button
          onClick={onOpenSidebar}
          className="w-8 h-8 flex items-center justify-center rounded-lg bg-purple-400 
           text-white hover:text-white hover:bg-white/10 transition cursor-pointer"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <rect
              x="2"
              y="4"
              width="14"
              height="1.5"
              rx="0.75"
              fill="currentColor"
            />
            <rect
              x="2"
              y="8.25"
              width="14"
              height="1.5"
              rx="0.75"
              fill="currentColor"
            />
            <rect
              x="2"
              y="12.5"
              width="14"
              height="1.5"
              rx="0.75"
              fill="currentColor"
            />
          </svg>
        </button>
        <span
          className="text-white text-sm font-semibold"
          style={{ fontFamily: "'Syne', sans-serif" }}
        >
          {activeChat?.title || "New Chat"}
        </span>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        {!activeChat || activeChat.messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-violet-500/20 flex items-center justify-center text-3xl mb-2">
              M
            </div>
            <h2
              className="text-2xl font-bold text-white"
              style={{ fontFamily: "'Syne', sans-serif" }}
            >
              What's on the agenda today?
            </h2>
            <p
              className="text-xs font-semibold tracking-widest text-white/30 mb-3 uppercase"
              style={{ fontFamily: "'Syne', sans-serif" }}
            >
              Compare responses from 3 leading AI models simultaneously.
            </p>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-4">
            {activeChat.messages.map((msg, i) => {
              const isUser = msg.role === "user";
              const isCopied = copiedId === i;

              return (
                <div
                  key={i}
                  className={`flex flex-col w-full ${isUser ? "items-end" : "items-start"}`}
                >
                  {/* BUBBLE BOX */}
                  <div
                    className={`relative pr-16 rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap 
                      ${isUser ? "bg-purple-500 text-white self-end" : "bg-white/5 text-white/80 w-full"}`}
                  >
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        table({ children }) {
                          return (
                            <div className="overflow-x-auto my-3">
                              <table className="table-auto border-collapse border border-white/20 w-full">
                                {children}
                              </table>
                            </div>
                          );
                        },
                        thead({ children }) {
                          return (
                            <thead className="bg-white/10">{children}</thead>
                          );
                        },
                        th({ children }) {
                          return (
                            <th className="border border-white/20 px-3 py-2 text-left font-semibold">
                              {children}
                            </th>
                          );
                        },
                        td({ children }) {
                          return (
                            <td className="border border-white/20 px-3 py-2">
                              {children}
                            </td>
                          );
                        },
                      }}
                    >
                      {msg.text}
                    </ReactMarkdown>
                    {/* COPY BUTTON INSIDE AI BUBBLE */}
                    {!isUser && (
                      <div className="mt-3 flex">
                        <button
                          onClick={() => handleCopy(msg.text, i)}
                          className="absolute top-2 right-2 text-xs flex items-center gap-1 px-2 py-1 rounded-lg text-white/40 hover:text-white hover:bg-white/10 cursor-pointer transition"
                        >
                          <FontAwesomeIcon icon={isCopied ? faCheck : faCopy} />
                          {isCopied ? "Copied" : "Copy"}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* COPY BUTTON BELOW USER BUBBLE */}
                  {isUser && (
                    <div className="mt-1 flex">
                      <button
                        onClick={() => handleCopy(msg.text, i)}
                        className="text-xs flex items-center gap-1 p-2 rounded-lg text-white hover:bg-white/40 cursor-pointer"
                      >
                        <FontAwesomeIcon icon={isCopied ? faCheck : faCopy} />
                        {isCopied ? "Copied" : "Copy"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center gap-1 px-4 py-3">
                <span className="w-2 h-2 rounded-full bg-white/40 animate-bounce [animation-delay:0ms]"></span>
                <span className="w-2 h-2 rounded-full bg-white/40 animate-bounce [animation-delay:150ms]"></span>
                <span className="w-2 h-2 rounded-full bg-white/40 animate-bounce [animation-delay:300ms]"></span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Input Bar */}
      <div className=" px-6 pt-4 pb-11">
        <div className="max-w-2xl mx-auto">
          <div className="flex justify-between items-center bg-[#12121e] border border-white/10 rounded-2xl px-4 py-2 focus-within:border-violet-400 transition-colors">
            <textarea
              rows={1}
              value={input}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              onChange={(e) => setInput(e.target.value)}
              onInput={(e) => {
                e.target.style.height = "auto";
                e.target.style.height =
                  Math.min(e.target.scrollHeight, 96) + "px";
              }}
              placeholder="Ask Anything"
              className="flex-1 bg-transparent outline-none resize-none text-white/80 text-sm leading-relaxed placeholder:text-white/20 overflow-y-auto max-h-24"
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              className="w-9 h-9 p-2 rounded-full flex items-center justify-center font-extrabold shrink-0 bg-purple-400 text-white hover:bg-purple-500 hover:text-white disabled:opacity-40 transition-all cursor-pointer  disabled:hover:bg-purple-400 disabled:hover:text-white"
            >
              {loading ? "..." : <FontAwesomeIcon icon={faArrowUp} />}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default MainScreen;
