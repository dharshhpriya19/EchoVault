const express = require("express");

const multer = require("multer");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  uploadVoice
} = require("../controllers/voiceController");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },

  filename: (req, file, cb) => {
    cb(
      null,
      Date.now() + "-" + file.originalname
    );
  }
});

const upload = multer({ storage });

router.post(
  "/upload",
  protect,
  upload.single("audio"),
  uploadVoice
);

module.exports = router;