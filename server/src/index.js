const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const fs = require("fs");
const compressionRoutes = require("./routes/compressionRoutes");
const { ensureDir } = require("./utils/fileUtils");

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

const uploadDir = path.join(__dirname, "..", "temp", "uploads");
const outputDir = path.join(__dirname, "..", "temp", "outputs");
ensureDir(uploadDir);
ensureDir(outputDir);

app.use(
  cors({
    origin: "https://classy-raindrop-e3b33a.netlify.app",
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"]
  })
);
app.use(express.json());

app.use("/", compressionRoutes);

app.get("/", (_req, res) => {
  res.json({ message: "Image/Audio compression API is running." });
});

app.use((err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    error: err.message || "Something went wrong.",
  });
});

app.listen(PORT, () => {
  fs.mkdirSync(uploadDir, { recursive: true });
  fs.mkdirSync(outputDir, { recursive: true });
  console.log(`Server running on http://localhost:${PORT}`);
});
