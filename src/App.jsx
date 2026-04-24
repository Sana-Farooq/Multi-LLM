import { useState, useEffect } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import MainScreen from "./MainScreen";
import "./App.css";

function App() {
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

  // 🔹 Find active chat
  const activeChat = chats.find((chat) => chat.id === activeChatId);

  return (
    <div className="flex h-screen bg-[#09090f] text-white">
      
      {/* Sidebar */}
      <Sidebar
        chats={chats}
        activeChatId={activeChatId}
        setActiveChatId={setActiveChatId}
        setChats={setChats}
      />

      {/* Right side */}
      <div className="flex flex-col flex-1">
        <Navbar />

        <MainScreen
          activeChat={activeChat}
          setChats={setChats}
        />
      </div>

    </div>
  );
}

export default App;