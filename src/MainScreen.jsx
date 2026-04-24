import { useState } from "react";

function MainScreen({ activeChat, setChats }) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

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
          "HTTP-Referer": "http://localhost:5173", // optional but recommended
          "X-Title": "My AI App", // optional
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

      const text =
        data?.choices?.[0]?.message?.content || "No response from AI";

      const aiMsg = { role: "ai", text };

      // ✅ Add AI response to active chat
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
      console.log(err);

      const errorMsg = {
        role: "ai",
        text: "Error: AI request failed",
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

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      alert("Copied!");
    } catch (err) {
      console.log("Copy failed", err);
    }
  };

  return (
    <main className="flex flex-col flex-1 overflow-hidden bg-[#09090f]">
      {/* ── Messages Area ── */}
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
              What’s on the agenda today?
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
            {activeChat.messages.map((msg, i) => (
              <div
                key={i}
                className={`relative group p-3 rounded-xl text-lg whitespace-pre-wrap leading-relaxed ${
                  msg.role === "user"
                    ? "bg-purple-400 text-white ml-auto"
                    : "bg-white/5 text-white/80"
                }`}
              >
                {/* COPY BUTTON */}
                <button
                  onClick={() => copyText(msg.text)}
                  className="absolute top-4 right-2 z-10 text-xs px-2 py-1 rounded-md bg-black/30 text-white hover:bg-black/50 transition cursor-pointer"
                >
                  Copy
                </button>

                {/* MESSAGE TEXT */}
                <div
                  className="pr-10"
                  dangerouslySetInnerHTML={{
                    __html: msg.text
                      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                      .replace(/\n/g, "<br/>"),
                  }}
                />
              </div>
            ))}

            {loading && (
              <div className="text-white/40 text-sm">AI is thinking...</div>
            )}
          </div>
        )}
      </div>

      {/* ── Input Bar ── */}
      <div className="border-t border-white/10 bg-[#0f0f18] px-6 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex justify-between items-center bg-[#12121e] border border-white/10 rounded-2xl px-4 py-2 focus-within:border-violet-400 transition-colors">
            <textarea
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Anything"
              className="flex-1 bg-transparent outline-none resize-none text-white/80 text-sm leading-relaxed placeholder:text-white/20"
            />

            <button
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              className="w-9 h-9 p-2 rounded-xl flex items-center justify-center font-extrabold shrink-0 bg-purple-400 text-black text-3xl hover:bg-purple-500 hover:text-white disabled:opacity-40 transition-all cursor-pointer"
            >
              {loading ? "..." : "↑"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default MainScreen;
