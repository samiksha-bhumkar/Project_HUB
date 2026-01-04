import express from "express";
import http from "http";
import { Server as SocketIOServer } from "socket.io";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { connectDB } from "./config/db.js";
import { ensureAdminUser } from "./utils/ensureAdmin.js";

import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import userRoutes from "./routes/userRoutes.js";

import Message from "./models/Message.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

const io = new SocketIOServer(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

// Make io available to routes
app.set('io', io);

connectDB()
  .then(() => ensureAdminUser())
  .catch((err) => console.error("Admin bootstrap failed:", err.message));

app.use(express.json());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/users", userRoutes);

// Store online users per room
const onlineUsers = new Map(); // roomId -> Set of {userId, userName}

// SOCKET.IO
io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);
  let currentRoom = null;
  let currentUser = null;

  socket.on("registerUser", ({ userId }) => {
    if (!userId) return;
    socket.join(userId);
    currentUser = { ...(currentUser || {}), userId };
  });

  socket.on("joinRoom", ({ projectId, userName, userId }) => {
    if (currentRoom) {
      socket.leave(currentRoom);
      // Remove from online users
      if (onlineUsers.has(currentRoom)) {
        onlineUsers.get(currentRoom).delete(userId);
        io.to(currentRoom).emit("userLeft", { userId });
      }
    }

    currentRoom = projectId;
    currentUser = { userId, userName };
    socket.join(projectId);

    // Add to online users
    if (!onlineUsers.has(projectId)) {
      onlineUsers.set(projectId, new Map());
    }
    onlineUsers.get(projectId).set(userId, userName);

    // Notify others
    socket.to(projectId).emit("systemMessage", { text: `${userName} joined the chat.` });
    socket.to(projectId).emit("userJoined", { userName, userId });

    // Send current online users to the new user
    const users = Array.from(onlineUsers.get(projectId).entries()).map(([uid, uname]) => ({
      userId: uid,
      userName: uname
    }));
    socket.emit("onlineUsers", users);
  });

  socket.on("leaveRoom", ({ projectId, userId }) => {
    if (!projectId) return;
    socket.leave(projectId);
    if (onlineUsers.has(projectId)) {
      onlineUsers.get(projectId).delete(userId);
      io.to(projectId).emit("userLeft", { userId });
    }
    if (currentRoom === projectId) {
      currentRoom = null;
    }
  });

  socket.on("sendMessage", async ({ projectId, senderId, senderName, text, receiverId }) => {
    if (!projectId || !senderId || !text) return;
    const msg = new Message({
      projectId,
      sender: senderId,
      senderName: senderName || "Unknown",
      receiver: receiverId,
      text,
    });
    await msg.save();

    // Get project title for notification
    const Project = (await import("./models/Project.js")).default;
    const project = await Project.findById(projectId).select("title");
    
    const messageData = {
      _id: msg._id,
      projectId,
      sender: senderId,
      senderName: senderName || "Unknown",
      receiver: receiverId,
      text,
      type: msg.type,
      createdAt: msg.createdAt,
      projectTitle: project?.title || "Project",
    };

    io.to(projectId).emit("newMessage", messageData);

    if (receiverId) {
      io.to(receiverId.toString()).emit("directMessage", messageData);
    }
  });

  socket.on("typing", ({ projectId, userName, userId }) => {
    socket.to(projectId).emit("userTyping", { userName, userId });
  });

  socket.on("disconnect", () => {
    if (currentRoom && currentUser) {
      // Remove from online users
      if (onlineUsers.has(currentRoom)) {
        onlineUsers.get(currentRoom).delete(currentUser.userId);
        io.to(currentRoom).emit("userLeft", { userId: currentUser.userId });
        
        // Clean up empty rooms
        if (onlineUsers.get(currentRoom).size === 0) {
          onlineUsers.delete(currentRoom);
        }
      }
    }
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () =>
  console.log(`🌍 Server running on http://localhost:${PORT}`)
);
