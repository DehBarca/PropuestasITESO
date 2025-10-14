import express from "express";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import dotenv from "dotenv";
dotenv.config();

import cors from "cors";
import cookieParser from "cookie-parser";
import { dbConnect } from "./database/index.js";
import apiRoutes from "./app/routes.js";
import viewRoutes from "./app/views.routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const publicPath = join(__dirname, "..", "public");

const PORT = process.env.PORT || 10000;
const SERVER = process.env.SERVER || "0.0.0.0";

const app = express();

// Middlewares
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://127.0.0.1:5500",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());
app.use(express.static(publicPath));

// Routes
app.use("/api", apiRoutes);
app.use(viewRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).sendFile(join(publicPath, "views", "404.html"));
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal Server Error" });
});

// Conectar a la base de datos y arrancar el servidor
dbConnect()
  .then(() => {
    app.listen(PORT, SERVER, () => {
      console.log(`🚀 Server running at http://${SERVER}:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  });

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("⚠️  SIGTERM received, shutting down gracefully...");
  process.exit(0);
});

process.on("SIGINT", async () => {
  console.log("\n⚠️  SIGINT received, shutting down gracefully...");
  process.exit(0);
});
