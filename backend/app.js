import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import {createServer} from "http";
import { Server } from "socket.io";
import connectDB from "./config/db.js";
import userRoutes from "./routes/UserRoutes.js";
import messageRoutes from "./routes/MessageRoutes.js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

connectDB();

app.get("/", (req, res) => {
  res.send("Hello, World!");
});

// User routes
app.use("/api/users", userRoutes);
// Message routes
app.use("/api/messages", messageRoutes);

// Socket.io setup
const server = createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
});

let onlineUsers = new Map(); // Map<userId, Set<socketId>>

io.on("connection", (socket) => {
  console.log("⚡ User connected:", socket.id);

  // Register a socket for a user (supports multiple sockets per user)
  socket.on("register", (userId) => {
    try {
      const set = onlineUsers.get(userId) || new Set();
      set.add(socket.id);
      onlineUsers.set(userId, set);
      socket.userId = userId; // attach for easier cleanup
      console.log(`✅ Registered user ${userId} -> socket ${socket.id}`);
    } catch (err) {
      console.error('Register error:', err);
    }
  });

  // Send message: deliver to all sockets of the receiver
  socket.on("sendMessage", (data) => {
    const { senderId, receiverId, content } = data;
    const receiverSet = onlineUsers.get(receiverId);

    if (receiverSet && receiverSet.size > 0) {
      for (const sId of receiverSet) {
        io.to(sId).emit("receiveMessage", { senderId, content });
      }
    } else {
      // receiver offline - optionally persist or log
      console.log(`Receiver ${receiverId} is offline. Message not delivered in real-time.`);
    }
  });

  // Cleanup on disconnect
  socket.on("disconnect", () => {
    try {
      const userId = socket.userId;
      if (userId) {
        const set = onlineUsers.get(userId);
        if (set) {
          set.delete(socket.id);
          if (set.size === 0) onlineUsers.delete(userId);
        }
      } else {
        // fallback: search map (slower)
        for (const [uid, set] of onlineUsers.entries()) {
          if (set.has(socket.id)) {
            set.delete(socket.id);
            if (set.size === 0) onlineUsers.delete(uid);
            break;
          }
        }
      }
    } catch (err) {
      console.error('Disconnect cleanup error:', err);
    }
    console.log("❌ User disconnected:", socket.id);
  });
});

export default server;