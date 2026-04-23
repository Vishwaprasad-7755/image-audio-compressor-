const ffmpeg = require("fluent-ffmpeg");
const ffmpegPath = require("ffmpeg-static");
const path = require("path");
const { bitrateMap, createOutputFilename } = require("../utils/fileUtils");

ffmpeg.setFfmpegPath(ffmpegPath);

function compressAudio({ file, bitrate = "128kbps", outputFormat = "mp3", outputDir }) {
  const selectedBitrate = bitrateMap[bitrate] || bitrateMap["128kbps"];
  const format = outputFormat.toLowerCase() === "wav" ? "wav" : "mp3";
  const outputFilename = createOutputFilename(file.originalname, "compressed", format);
  const outputPath = path.join(outputDir, outputFilename);

  return new Promise((resolve, reject) => {
    ffmpeg(file.path)
      .audioBitrate(selectedBitrate)
      .format(format)
      .on("end", () => resolve({ outputFilename, outputPath }))
      .on("error", (err) => reject(new Error(`Audio processing failed: ${err.message}`)))
      .save(outputPath);
  });
}

module.exports = { compressAudio };
