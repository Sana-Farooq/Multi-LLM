import { useState, useEffect } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import MainScreen from "./MainScreen";
import DeleteConfirmModal from "./DeleteConfirmModel";
import "./App.css";

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
   const [deleteTargetId, setDeleteTargetId] = useState(null);
  // 🔹 Load chats from localStorage
  const [chats, setChats] = useState(() => {
    const saved = localStorage.getItem("chats");
    return saved ? JSON.parse(saved) : [];
  });

  // 🔹 Load active chat
  const [activeChatId, setActiveChatId] = useState(() => {
    const saved = localStorage.getItem("activeChatId");
    return saved ? JSON.parse(saved) : null;
  });

  // 🔹 Save chats whenever they change
  useEffect(() => {
    localStorage.setItem("chats", JSON.stringify(chats));
  }, [chats]);

  // 🔹 Save active chat id
  useEffect(() => {
    localStorage.setItem("activeChatId", JSON.stringify(activeChatId));
  }, [activeChatId]);

  // 🔹 Auto-create a chat on first load if none exists
  useEffect(() => {
    if (chats.length === 0) {
      const initialChat = { id: Date.now(), title: "", messages: [] };
      setChats([initialChat]);
      setActiveChatId(initialChat.id);
    } else if (!activeChatId) {
      // chats exist but none is selected (e.g. after page refresh)
      setActiveChatId(chats[0].id);
    }
  }, []);
  // 🔹 Find active chat
  const activeChat = chats.find((chat) => chat.id === activeChatId);

  const handleDeleteConfirm = () => {
    setChats((prev) => prev.filter((chat) => chat.id !== deleteTargetId));
    if (activeChatId === deleteTargetId) setActiveChatId(null);
    setDeleteTargetId(null);
  };

  return (
    <div className="flex h-screen bg-[#09090f] text-white">
      {/* Sidebar */}
      <Sidebar
        chats={chats}
        activeChatId={activeChatId}
        setActiveChatId={setActiveChatId}
        setChats={setChats}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
         onDeleteRequest={(id) => setDeleteTargetId(id)}
      />

      {/* Right side */}
      <div className="flex flex-col flex-1">
        <Navbar />

        <MainScreen
          activeChat={activeChat}
          setChats={setChats}
          onOpenSidebar={() => setSidebarOpen(true)}
        />
      </div>
       {/* Confirmation modal — renders over everything */}
      {deleteTargetId && (
        <DeleteConfirmModal
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTargetId(null)}
        />
      )}    

    </div>
  );
}

export default App;
