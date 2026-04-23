const express = require("express");
const {
  upload,
  uploadAndCompress,
  downloadCompressed,
} = require("../controllers/compressionController");

const router = express.Router();

router.post("/upload", upload.single("file"), uploadAndCompress);
router.get("/download/:filename", downloadCompressed);

module.exports = router;
