import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash, faEllipsisVertical, faPlus } from "@fortawesome/free-solid-svg-icons";
function Sidebar({
  chats,
  activeChatId,
  setActiveChatId,
  setChats,
}) {
  const [openMenuId, setOpenMenuId] = useState(null);

  const createNewChat = () => {
    const newChat = {
      id: Date.now(),
      title: "",
      messages: [],
    };

    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(newChat.id);
  };

  const deleteChat = (id) => {
    setChats((prev) => prev.filter((chat) => chat.id !== id));

    if (activeChatId === id) {
      setActiveChatId(null);
    }
  };

  // 🔥 Smart title formatter
  const formatTitle = (title) => {
    if (!title) return "New Chat";
    return title.length > 28
      ? title.slice(0, 28).trim() + "..."
      : title;
  };

  return (
    <aside
      style={{ fontFamily: "'Syne', sans-serif" }}
      className="w-56 border-r border-white/10 bg-[#0f0f18] flex flex-col overflow-hidden shrink-0 h-screen"
    >
      {/* Header */}
      <div className="px-4 pt-5 pb-3">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-md bg-purple-400 flex items-center justify-center">
            M
          </div>
          <span className="text-white/80 text-sm font-semibold tracking-wide">
            Chats
          </span>
        </div>

        <button
          onClick={createNewChat}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 transition"
        >
          <span className="text-xs text-white/60"><FontAwesomeIcon icon={faPlus} /> New Chat</span>
        </button>
      </div>

      {/* Label */}
      <p className="px-4 text-[10px] font-semibold tracking-widest text-white/20 uppercase mb-2">
        Recent
      </p>

      {/* Chat List (NO SCROLLBAR / NO SCROLL) */}
      <div className="flex-1 overflow-hidden px-2 pb-4 space-y-1">
        {chats.map((chat) => (
          <div
            key={chat.id}
            className={`relative flex items-center justify-between px-3 py-1.5 rounded-lg cursor-pointer transition ${
              activeChatId === chat.id
                ? "bg-purple-400 border border-purple-100"
                : "hover:bg-purple-400"
            }`}
          >
            {/* LEFT SIDE */}
            <div
              onClick={() => setActiveChatId(chat.id)}
              className="flex-1 min-w-0"
            >
              <p className="text-sm font-bold text-white/80 truncate">
                {formatTitle(chat.title)}
              </p>
            </div>

            {/* 3 DOTS */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setOpenMenuId(openMenuId === chat.id ? null : chat.id);
              }}
              className="text-white cursor-pointer"
            >
               <FontAwesomeIcon icon={faEllipsisVertical} />
            </button>

            {/* DROPDOWN */}
            {openMenuId === chat.id && (
              <div className="absolute right-2 top-10 bg-[#1a1a2a] border border-white/10 rounded-md shadow-lg z-50">
                <button
                  onClick={() => deleteChat(chat.id)}
                  className="px-4 py-2 text-xs text-red-400 cursor-pointer hover:bg-white/15  w-full text-left"
                >
                  <FontAwesomeIcon icon={faTrash} /> Delete Chat
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="px-3 py-3 border-t border-white/5">
        <div className="text-xs text-white/50">
          User Profile
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;