// src/pages/Chat.jsx
import { useEffect } from "react";
import Sidebar from "../components/Sidebar";
import ChatBox from "../components/ChatBox";
import Navbar from "../components/Navbar";
import useChatStore from "../store/useChatStore";
import useAuthStore from "../store/useAuthStore";

export default function Chat() {
  const { user } = useAuthStore();
  const { initSocket, disconnect, requestNotificationPermission } = useChatStore();

  useEffect(() => {
    if (user?._id) {
      // Request notification permission
      requestNotificationPermission();
      
      // Initialize socket connection
      initSocket(user._id);

      // Cleanup on unmount
      return () => {
        disconnect();
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id]);

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <ChatBox />
      </div>
    </div>
  );
}