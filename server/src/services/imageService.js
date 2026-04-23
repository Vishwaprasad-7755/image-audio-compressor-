const sharp = require("sharp");
const path = require("path");
const { qualityMap, createOutputFilename } = require("../utils/fileUtils");

async function compressImage({ file, qualityLevel = "medium", resizeWidth, outputDir }) {
  const quality = qualityMap[qualityLevel] || qualityMap.medium;
  const outputExtension = "jpg";
  const outputFilename = createOutputFilename(file.originalname, "compressed", outputExtension);
  const outputPath = path.join(outputDir, outputFilename);

  let transformer = sharp(file.path).rotate();

  const parsedWidth = Number(resizeWidth);
  if (parsedWidth > 0) {
    transformer = transformer.resize({
      width: parsedWidth,
      withoutEnlargement: true,
    });
  }

  await transformer.jpeg({ quality, mozjpeg: true }).toFile(outputPath);

  return {
    outputFilename,
    outputPath,
  };
}

module.exports = { compressImage };
