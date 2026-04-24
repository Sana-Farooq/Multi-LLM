import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCopy, faArrowUp, faCheck } from "@fortawesome/free-solid-svg-icons";

function MainScreen({ activeChat, setChats }) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const sendMessage = async () => {
    if (!input.trim() || loading || !activeChat) return;

    const userMsg = { role: "user", text: input };
    const currentInput = input;
    setInput("");
    setLoading(true);

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === activeChat.id
          ? {
              ...chat,
              title: chat.title || currentInput.trim().slice(0, 35),
              messages: [...chat.messages, userMsg],
            }
          : chat,
      ),
    );

    try {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization:
            "Bearer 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",
          "HTTP-Referer": "http://localhost:5173",
          "X-Title": "My AI App",
        },
        body: JSON.stringify({
          model: "openai/gpt-4o-mini",
          messages: [
            ...activeChat.messages.map((m) => ({
              role: m.role === "ai" ? "assistant" : "user",
              content: m.text,
            })),
            {
              role: "user",
              content: currentInput,
            },
          ],
        }),
      });

      const data = await res.json();
      console.log(data);
      const text =
        data?.choices?.[0]?.message?.content || "No response from AI";
      const aiMsg = { role: "ai", text };

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === activeChat.id
            ? { ...chat, messages: [...chat.messages, aiMsg] }
            : chat,
        ),
      );
    } catch (err) {
      console.log(err);
      const errorMsg = { role: "ai", text: "Error: AI request failed" };
      setChats((prev) =>
        prev.map((chat) =>
          chat.id === activeChat.id
            ? { ...chat, messages: [...chat.messages, errorMsg] }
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
                    className={`relative pr-16 rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap max-w-[70%]
                      ${isUser ? "bg-purple-500 text-white" : "bg-white/5 text-white/80 w-full"}`}
                  >
                    <div
                      dangerouslySetInnerHTML={{
                        __html: msg.text
                          .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                          .replace(/\n/g, "<br/>"),
                      }}
                    />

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
      <div className="border-t border-white/10 bg-[#0f0f18] px-6 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex justify-between items-center bg-[#12121e] border border-white/10 rounded-2xl px-4 py-2 focus-within:border-violet-400 transition-colors">
            <textarea
              rows={1}
              value={input}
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
              className="w-9 h-9 p-2 rounded-full flex items-center justify-center font-extrabold shrink-0 bg-purple-400 text-white hover:bg-purple-500 hover:text-white disabled:opacity-40 transition-all cursor-pointer"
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
