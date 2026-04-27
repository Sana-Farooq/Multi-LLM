import { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTrash,
  faEllipsisVertical,
  faPlus,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";

function Sidebar({
  chats,
  activeChatId,
  setActiveChatId,
  setChats,
  isOpen,
  onClose,
  onDeleteRequest,
}) {
  const [openMenuId, setOpenMenuId] = useState(null);

  useEffect(() => {
    const handler = () => setOpenMenuId(null);
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);
  const createNewChat = () => {
    const newChat = { id: Date.now(), title: "", messages: [] };
    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    onClose(); // close drawer on mobile after creating
  };

  // const deleteChat = (id) => {
  //   setChats((prev) => prev.filter((chat) => chat.id !== id));
  //   if (activeChatId === id) setActiveChatId(null);
  // };

  const formatTitle = (title) => {
    if (!title) return "New Chat";
    return title.length > 28 ? title.slice(0, 28).trim() + "..." : title;
  };

  return (
    <>
      {/* Overlay — mobile only, shown when sidebar is open */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        style={{ fontFamily: "'Syne', sans-serif" }}
        className={`
          fixed top-0 left-0 h-screen z-40 
          w-56 bg-[#0f0f18] flex flex-col overflow-hidden shrink-0
          transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          md:relative md:translate-x-0 md:z-auto
        `}
      >
        {/* Header */}
        <div className="px-4 pt-5 pb-3">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-md bg-purple-400 flex items-center justify-center">
                M
              </div>
              <span className="text-white/80 text-sm font-semibold tracking-wide">
                Chats
              </span>
            </div>
            {/* Close button — mobile only */}
            <button
              onClick={onClose}
              className="md:hidden text-white/50 hover:text-white transition p-1 cursor-pointer"
            >
              <FontAwesomeIcon icon={faXmark} />
            </button>
          </div>

          <button
            onClick={createNewChat}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 transition"
          >
            <FontAwesomeIcon icon={faPlus} className="text-xs text-white/60" />
            <span className="text-xs text-white/60">New Chat</span>
          </button>
        </div>

        <p className="px-4 text-[10px] font-semibold tracking-widest text-white/20 uppercase mb-2">
          Recent
        </p>

        <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-1">
          {chats.length === 0 && (
            <p className="text-xs text-white/30 text-center mt-4">
              No chats yet
            </p>
          )}
          {chats.map((chat) => (
            <div
              key={chat.id}
              className={`relative flex items-center justify-between px-3 py-1.5 rounded-lg cursor-pointer transition ${
                activeChatId === chat.id
                  ? "bg-purple-400 border border-purple-100"
                  : "hover:bg-purple-400"
              }`}
            >
              <div
                onClick={() => {
                  setActiveChatId(chat.id);
                  onClose(); // close drawer on mobile after selecting
                }}
                className="flex-1 min-w-0"
              >
                <p className="text-sm font-bold text-white/80 truncate">
                  {formatTitle(chat.title)}
                </p>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenMenuId(openMenuId === chat.id ? null : chat.id);
                }}
                className="text-white cursor-pointer"
              >
                <FontAwesomeIcon icon={faEllipsisVertical} />
              </button>

              {openMenuId === chat.id && (
                <div className="absolute right-2 top-10 bg-[#1a1a2a] border border-white/10 rounded-md shadow-lg z-50">
                  <button
                    onClick={() => {
                      setOpenMenuId(null);
                      onDeleteRequest(chat.id);
                    }}
                    className="px-4 py-2 text-xs text-red-400 cursor-pointer hover:bg-white/15 w-full text-left"
                  >
                    <FontAwesomeIcon icon={faTrash} /> Delete Chat
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
