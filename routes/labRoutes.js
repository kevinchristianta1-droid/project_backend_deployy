const express = require("express");
const router = express.Router();
const multer = require("multer");

const labController = require("../controllers/labController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const upload = multer({
    dest: "uploads/"
});

// Lihat hasil lab
router.get(
    "/",
    authMiddleware,
    labController.getLabs
);

// Form upload hasil lab
router.get(
    "/upload",
    authMiddleware,
    roleMiddleware("admin", "doctor"),
    labController.showUpload
);

// Simpan hasil lab
router.post(
    "/upload",
    authMiddleware,
    roleMiddleware("admin", "doctor"),
    upload.single("labFile"),
    labController.uploadLab
);

module.exports = router;