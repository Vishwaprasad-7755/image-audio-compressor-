const fs = require("fs");
const path = require("path");
const multer = require("multer");
const mime = require("mime-types");
const {
  getFileType,
  bytesToMB,
  safeDelete,
  ensureDir,
} = require("../utils/fileUtils");
const { compressImage } = require("../services/imageService");
const { compressAudio } = require("../services/audioService");

const uploadDir = path.join(__dirname, "..", "..", "temp", "uploads");
const outputDir = path.join(__dirname, "..", "..", "temp", "outputs");
ensureDir(uploadDir);
ensureDir(outputDir);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const sanitized = file.originalname.replace(/\s+/g, "-");
    cb(null, `${Date.now()}-${sanitized}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: (Number(process.env.MAX_FILE_SIZE_MB) || 25) * 1024 * 1024,
  },
});

async function uploadAndCompress(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded." });
    }

    const fileType = getFileType(req.file.mimetype);
    if (fileType === "unsupported") {
      safeDelete(req.file.path);
      return res.status(400).json({
        error: "Unsupported file format. Please upload a supported image or audio file.",
      });
    }

    const inputSize = req.file.size;
    let result;

    if (fileType === "image") {
      result = await compressImage({
        file: req.file,
        qualityLevel: req.body.imageQuality,
        resizeWidth: req.body.resizeWidth,
        outputDir,
      });
    } else {
      result = await compressAudio({
        file: req.file,
        bitrate: req.body.audioBitrate,
        outputFormat: req.body.outputFormat,
        outputDir,
      });
    }

    const outputStats = await fs.promises.stat(result.outputPath);
    const outputSize = outputStats.size;
    const ratio = inputSize > 0 ? (((inputSize - outputSize) / inputSize) * 100).toFixed(2) : "0.00";

    safeDelete(req.file.path);

    return res.status(200).json({
      success: true,
      type: fileType,
      originalName: req.file.originalname,
      outputFilename: result.outputFilename,
      downloadUrl: `/download/${result.outputFilename}`,
      previewUrl: `/download/${result.outputFilename}?inline=true`,
      stats: {
        originalSizeBytes: inputSize,
        compressedSizeBytes: outputSize,
        originalSizeMB: bytesToMB(inputSize),
        compressedSizeMB: bytesToMB(outputSize),
        compressionRatio: `${ratio}%`,
      },
    });
  } catch (error) {
    if (req.file?.path) safeDelete(req.file.path);
    next(error);
  }
}

async function downloadCompressed(req, res) {
  const filename = req.params.filename;
  const filePath = path.join(outputDir, filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: "File not found or already deleted." });
  }

  const inline = req.query.inline === "true";
  const contentType = mime.lookup(filePath) || "application/octet-stream";
  res.setHeader("Content-Type", contentType);

  if (!inline) {
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  }

  res.on("finish", () => {
    if (!inline) safeDelete(filePath);
  });

  return res.sendFile(filePath);
}

module.exports = {
  upload,
  uploadAndCompress,
  downloadCompressed,
};
