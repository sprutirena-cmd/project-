import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import cron from "node-cron";
import http from "http";
import { Server } from "socket.io";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import morgan from "morgan";

import settingsRoutes from "./routes/settings.js";
import adminAuthRoutes from "./routes/adminAuth.js";
import ordersRoutes from "./routes/orders.js";
import productsRoutes from "./routes/products.js";
import couponsRoutes from "./routes/coupons.js";
import statsRoutes from "./routes/statsRoutes.js";
import cronRouter from "./cronJobs.js";
import notificationRoutes from "./routes/notificationRoutes.js";

import { updateMonthlyStats } from "./utils/updateMonthlyStats.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

// ====== Socket.IO (CORS must allow the frontend origin) ======
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:5173";

const io = new Server(server, {
  cors: {
    origin: FRONTEND_ORIGIN,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  },
});

// make io available to routes via req.io
app.use((req, res, next) => {
  req.io = io;
  next();
});

// ====== Security & logging ======
app.use(helmet());
if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

// ====== CORS (must be BEFORE routes) ======
app.use(
  cors({
    origin: FRONTEND_ORIGIN,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
    credentials: true,
  })
);

// respond to preflight quickly
app.options("*", cors({
  origin: FRONTEND_ORIGIN,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  credentials: true,
}));

// ====== Body parsers & cookies ======
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ====== Routes ======
app.use("/api/orders", ordersRoutes);
app.use("/api/products", productsRoutes);
app.use("/api/coupons", couponsRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/cron", cronRouter);
app.use("/api/settings", settingsRoutes);
app.use("/api/auth", adminAuthRoutes); // note: you used /api/auth in frontend
app.use("/api/notifications", notificationRoutes);

// ====== Health check ======
app.get("/healthz", (req, res) => res.json({ ok: true, ts: Date.now() }));

// ====== 404 handler ======
app.use((req, res, next) => {
  res.status(404).json({ message: "Route not found" });
});

// ====== Error handler ======
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  const status = err.status || 500;
  res.status(status).json({ message: err.message || "Internal server error" });
});

// ====== MongoDB connect & cron schedule ======
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// Run monthly stats on 1st of month at 00:00
cron.schedule("0 0 1 * *", async () => {
  try {
    console.log("⏳ Running monthly stats update...");
    await updateMonthlyStats();
  } catch (err) {
    console.error("Monthly stats update failed:", err);
  }
});

// ====== Socket.IO connection logs ======
io.on("connection", (socket) => {
  console.log("🟢 Client connected:", socket.id);
  socket.on("disconnect", () => console.log("🔴 Client disconnected:", socket.id));
});

// ====== Start server ======
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));




