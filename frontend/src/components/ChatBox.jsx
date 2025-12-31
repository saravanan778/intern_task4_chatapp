// src/components/ChatBox.jsx
import Message from "./Message";
import { useState, useEffect, useRef } from "react";
import useChatStore from "../store/useChatStore";
import useAuthStore from "../store/useAuthStore";

export default function ChatBox() {
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef(null);
  const { selectedUser, messages, sendMessage, onlineUsers } = useChatStore();
  const { user: currentUser } = useAuthStore();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, selectedUser]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim() || !selectedUser) return;
    await sendMessage(message);
    setMessage("");
  };

  const formatTime = (date) => {
    if (!date) return "";
    const messageDate = new Date(date);
    return messageDate.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatDate = (date) => {
    if (!date) return "";
    const messageDate = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (messageDate.toDateString() === today.toDateString()) {
      return "Today";
    } else if (messageDate.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    } else {
      return messageDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: messageDate.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
      });
    }
  };

  const currentMessages = selectedUser ? messages[selectedUser._id] || [] : [];
  const isOnline = selectedUser && onlineUsers.has(selectedUser._id);

  if (!selectedUser) {
    return (
      <div className="flex-1 flex flex-col bg-gradient-to-br from-gray-50 to-blue-50 items-center justify-center">
        <div className="text-center p-8">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to ChatApp</h2>
          <p className="text-gray-600">Select a user from the sidebar to start chatting</p>
        </div>
      </div>
    );
  }

  // Group messages by date
  const groupedMessages = [];
  let currentDate = null;
  currentMessages.forEach((msg) => {
    const msgDate = new Date(msg.createdAt).toDateString();
    if (msgDate !== currentDate) {
      currentDate = msgDate;
      groupedMessages.push({ type: "date", date: msg.createdAt });
    }
    groupedMessages.push(msg);
  });

  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* Chat header */}
      <div className="border-b border-gray-200 p-4 bg-white shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="avatar placeholder">
                <div className="bg-gradient-to-br from-blue-400 to-indigo-500 text-white rounded-full w-12 h-12 flex items-center justify-center shadow-md">
                  <span className="text-sm font-semibold">
                    {selectedUser.username?.charAt(0).toUpperCase() || "U"}
                  </span>
                </div>
              </div>
              {isOnline && (
                <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
              )}
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{selectedUser.username}</h3>
              <p className="text-xs text-gray-500 flex items-center gap-1">
                {isOnline ? (
                  <>
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    Online
                  </>
                ) : (
                  "Offline"
                )}
              </p>
            </div>
          </div>
          <button className="btn btn-ghost btn-circle btn-sm text-gray-600 hover:bg-gray-100">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-gradient-to-b from-gray-50 to-white">
        {currentMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <svg className="w-16 h-16 mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <p className="text-sm">No messages yet. Start the conversation!</p>
          </div>
        ) : (
          groupedMessages.map((item, index) => {
            if (item.type === "date") {
              return (
                <div key={`date-${index}`} className="flex items-center justify-center my-4">
                  <span className="bg-gray-200 text-gray-600 text-xs font-medium px-3 py-1 rounded-full">
                    {formatDate(item.date)}
                  </span>
                </div>
              );
            }
            const senderId = typeof item.sender === 'object' ? item.sender._id || item.sender : item.sender;
            const isOwn = senderId === currentUser?._id;
            return (
              <Message
                key={item._id}
                text={item.text}
                image={item.image}
                isOwn={isOwn}
                time={formatTime(item.createdAt)}
              />
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message input */}
      <div className="p-4 border-t border-gray-200 bg-white">
        <form onSubmit={handleSend} className="flex gap-3">
          <input
            type="text"
            placeholder="Type a message..."
            className="input input-bordered flex-1 bg-gray-50 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-gray-900 placeholder-gray-400"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={!selectedUser}
          />
          <button
            type="submit"
            className="btn bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50"
            disabled={!message.trim() || !selectedUser}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}