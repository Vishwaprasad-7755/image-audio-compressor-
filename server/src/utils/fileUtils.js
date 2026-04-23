const fs = require("fs");
const path = require("path");

const IMAGE_MIMES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const AUDIO_MIMES = ["audio/mpeg", "audio/wav", "audio/x-wav", "audio/mp3"];

const qualityMap = {
  low: 40,
  medium: 65,
  high: 85,
};

const bitrateMap = {
  "64kbps": "64k",
  "128kbps": "128k",
  "320kbps": "320k",
};

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function getFileType(mimeType = "") {
  if (IMAGE_MIMES.includes(mimeType)) return "image";
  if (AUDIO_MIMES.includes(mimeType)) return "audio";
  return "unsupported";
}

function createOutputFilename(originalName, suffix, extension) {
  const base = path.parse(originalName).name.replace(/\s+/g, "-");
  return `${base}-${Date.now()}-${suffix}.${extension}`;
}

function safeDelete(filePath) {
  if (!filePath) return;
  fs.promises.unlink(filePath).catch(() => {});
}

function bytesToMB(bytes) {
  return Number((bytes / (1024 * 1024)).toFixed(3));
}

module.exports = {
  IMAGE_MIMES,
  AUDIO_MIMES,
  qualityMap,
  bitrateMap,
  ensureDir,
  getFileType,
  createOutputFilename,
  safeDelete,
  bytesToMB,
};
