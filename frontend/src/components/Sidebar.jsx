// src/components/Sidebar.jsx
import { useEffect } from "react";
import useChatStore from "../store/useChatStore";
import useAuthStore from "../store/useAuthStore";

export default function Sidebar() {
  const { users, selectedUser, selectUser, fetchUsers, onlineUsers, notifications, messages, loading } = useChatStore();
  const { user: currentUser } = useAuthStore();

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formatTime = (date) => {
    if (!date) return "";
    const messageDate = new Date(date);
    const now = new Date();
    const diff = now - messageDate;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    if (days < 7) return `${days}d`;
    return messageDate.toLocaleDateString();
  };

  const getLastMessage = (userId) => {
    const conversationMessages = messages[userId];
    if (conversationMessages && conversationMessages.length > 0) {
      const lastMessage = conversationMessages[conversationMessages.length - 1];
      if (lastMessage.text) {
        return lastMessage.text.length > 30 
          ? lastMessage.text.substring(0, 30) + "..." 
          : lastMessage.text;
      } else if (lastMessage.image) {
        return "📷 Image";
      }
    }
    return "Click to start chatting";
  };

  const getLastMessageTime = (userId) => {
    const conversationMessages = messages[userId];
    if (conversationMessages && conversationMessages.length > 0) {
      const lastMessage = conversationMessages[conversationMessages.length - 1];
      return lastMessage.createdAt;
    }
    return null;
  };

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col h-full">
      <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Messages</h2>
          <button className="btn btn-ghost btn-circle btn-sm text-blue-600 hover:bg-blue-100">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z" />
            </svg>
          </button>
        </div>
        <div className="relative">
          <input
            type="text"
            placeholder="Search users..."
            className="input input-bordered w-full bg-white border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm"
          />
          <svg
            className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <span className="loading loading-spinner loading-md text-blue-600"></span>
          </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-gray-500">
            <svg className="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <p className="text-sm">No users found</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {users.map((user) => {
              const isSelected = selectedUser?._id === user._id;
              const isOnline = onlineUsers.has(user._id);
              const unreadCount = notifications[user._id] || 0;
              const lastMessageTime = getLastMessageTime(user._id);

              return (
                <div
                  key={user._id}
                  onClick={() => selectUser(user)}
                  className={`flex items-center gap-3 p-4 cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? "bg-blue-50 border-l-4 border-blue-500"
                      : unreadCount > 0
                      ? "bg-blue-50/50 hover:bg-blue-50 border-l-2 border-blue-300"
                      : "hover:bg-gray-50"
                  }`}
                >
                  <div className="relative">
                    <div className="avatar placeholder">
                      <div className="bg-gradient-to-br from-blue-400 to-indigo-500 text-white rounded-full w-12 h-12 flex items-center justify-center shadow-md">
                        <span className="text-sm font-semibold">
                          {user.username?.charAt(0).toUpperCase() || "U"}
                        </span>
                      </div>
                    </div>
                    {isOnline && (
                      <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <p className={`font-semibold text-sm truncate ${isSelected ? "text-blue-900" : "text-gray-900"} ${unreadCount > 0 ? "font-bold" : ""}`}>
                          {user.username}
                        </p>
                        {unreadCount > 0 && (
                          <span className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {unreadCount > 0 && (
                          <span className="bg-blue-500 text-white text-xs font-bold rounded-full px-2 py-0.5 min-w-[20px] text-center">
                            {unreadCount > 9 ? "9+" : unreadCount}
                          </span>
                        )}
                        <span className={`text-xs ${unreadCount > 0 ? "text-blue-600 font-semibold" : "text-gray-500"} ml-2`}>
                          {formatTime(lastMessageTime || user.updatedAt)}
                        </span>
                      </div>
                    </div>
                    <p className={`text-xs truncate ${unreadCount > 0 ? "text-gray-700 font-medium" : "text-gray-500"}`}>
                      {getLastMessage(user._id)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}