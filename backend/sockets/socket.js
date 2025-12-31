const { Server } = require("socket.io");

let io;
const users = new Map();

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    socket.on("setup", (userId) => {
      users.set(userId, socket.id);
      socket.broadcast.emit("user-online", userId);
    });

    socket.on("send-message", (data) => {
      const receiverSocket = users.get(data.receiver);
      if (receiverSocket) {
        io.to(receiverSocket).emit("receive-message", {
          _id: data._id,
          sender: data.sender,
          receiver: data.receiver,
          text: data.text,
          image: data.image,
          createdAt: data.createdAt,
        });
      }
    });

    socket.on("disconnect", () => {
      for (const [key, value] of users.entries()) {
        if (value === socket.id) {
          users.delete(key);
          socket.broadcast.emit("user-offline", key);
        }
      }
    });
  });
};

module.exports = { initSocket };
