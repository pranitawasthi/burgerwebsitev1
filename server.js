import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import http from "http";
import { Server } from "socket.io";

import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import orderRoutes from "./routes/orders.js";

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET","POST","PATCH","DELETE"] }
});

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// Socket.IO connection handling
io.on("connection", (socket) => {
  socket.on("identify", ({ role }) => {
    if (role === "shopOwner") {
      socket.join("shopOwners");
    }
  });
});

// Attach io to app for controllers
app.set("io", io);

app.use("/auth", authRoutes);
app.use("/products", productRoutes);
app.use("/orders", orderRoutes);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}).catch(err => {
  console.error("Failed to connect DB", err);
});
