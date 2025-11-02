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
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});
io.on("connection", (socket) => {
  console.log("New client connected:", socket.id);

  socket.on("SendMessage" , (data) => {
    socket.broadcast.emit("ReceiveMessage" , data);
  });
  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });

});

export default server;