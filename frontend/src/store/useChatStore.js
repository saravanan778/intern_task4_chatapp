import { create } from "zustand";
import { io } from "socket.io-client";
import api from "../api/axios";

const useChatStore = create((set, get) => ({
  socket: null,
  users: [],
  selectedUser: null,
  messages: {},
  onlineUsers: new Set(),
  notifications: {},
  loading: false,
  error: null,

  // Initialize socket connection
  initSocket: (userId) => {
    // Don't initialize if socket already exists
    if (get().socket) {
      return;
    }

    const socket = io("http://localhost:5000", {
      transports: ["websocket"],
    });

    socket.on("connect", () => {
      socket.emit("setup", userId);
      set({ socket });
    });

    socket.on("user-online", (userId) => {
      set((state) => ({
        onlineUsers: new Set([...state.onlineUsers, userId]),
      }));
    });

    socket.on("user-offline", (userId) => {
      set((state) => {
        const newOnlineUsers = new Set(state.onlineUsers);
        newOnlineUsers.delete(userId);
        return { onlineUsers: newOnlineUsers };
      });
    });

    socket.on("receive-message", (data) => {
      const { sender, receiver, text, image, _id, createdAt } = data;
      const currentUserId = userId;
      // Handle both string IDs and object IDs
      const senderId = typeof sender === 'object' ? sender._id || sender : sender;
      const receiverId = typeof receiver === 'object' ? receiver._id || receiver : receiver;
      const otherUserId = senderId === currentUserId ? receiverId : senderId;

      // Add message to messages state
      set((state) => {
        const conversationId = otherUserId;
        const existingMessages = state.messages[conversationId] || [];
        const newMessages = {
          ...state.messages,
          [conversationId]: [...existingMessages, { _id, sender: senderId, receiver: receiverId, text, image, createdAt }],
        };

        // Add notification if not selected
        const newNotifications = { ...state.notifications };
        if (state.selectedUser?._id !== otherUserId) {
          newNotifications[otherUserId] = (newNotifications[otherUserId] || 0) + 1;
        }

        return { messages: newMessages, notifications: newNotifications };
      });

      // Show browser notification if not focused
      if (document.hidden) {
        const otherUser = get().users.find((u) => u._id === otherUserId);
        if (otherUser && "Notification" in window && Notification.permission === "granted") {
          new Notification(`${otherUser.username}`, {
            body: text || "Sent an image",
            icon: otherUser.avatar || "/default-avatar.png",
          });
        }
      }
    });

    return socket;
  },

  // Fetch all users
  fetchUsers: async () => {
    try {
      set({ loading: true, error: null });
      const res = await api.get("/users");
      set({ users: res.data, loading: false });
    } catch (err) {
      const error = err.response?.data?.message || "Failed to fetch users";
      set({ error, loading: false });
    }
  },

  // Select a user and fetch messages
  selectUser: async (user) => {
    set({ selectedUser: user, notifications: { ...get().notifications, [user._id]: 0 } });
    
    // Fetch messages if not already loaded
    if (!get().messages[user._id]) {
      try {
        const res = await api.get(`/messages/${user._id}`);
        set((state) => ({
          messages: {
            ...state.messages,
            [user._id]: res.data,
          },
        }));
      } catch (err) {
        console.error("Failed to fetch messages:", err);
      }
    }
  },

  // Send a message
  sendMessage: async (text, image = null) => {
    const { selectedUser, socket } = get();
    if (!selectedUser || !socket) return;

    try {
      const res = await api.post("/messages", {
        receiver: selectedUser._id,
        text,
        image,
      });

      const messageData = res.data;
      const senderId = typeof messageData.sender === 'object' ? messageData.sender._id || messageData.sender : messageData.sender;
      const receiverId = typeof messageData.receiver === 'object' ? messageData.receiver._id || messageData.receiver : messageData.receiver;

      // Add message to local state
      set((state) => {
        const conversationId = selectedUser._id;
        const existingMessages = state.messages[conversationId] || [];
        return {
          messages: {
            ...state.messages,
            [conversationId]: [...existingMessages, { ...messageData, sender: senderId, receiver: receiverId }],
          },
        };
      });

      // Emit socket event
      socket.emit("send-message", {
        receiver: selectedUser._id,
        sender: senderId,
        text: messageData.text,
        image: messageData.image,
        _id: messageData._id,
        createdAt: messageData.createdAt,
      });
    } catch (err) {
      console.error("Failed to send message:", err);
      set({ error: err.response?.data?.message || "Failed to send message" });
    }
  },

  // Request notification permission
  requestNotificationPermission: () => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  },

  // Disconnect socket
  disconnect: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null, onlineUsers: new Set() });
    }
  },
}));

export default useChatStore;

