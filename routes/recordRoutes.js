const express = require("express");
const router = express.Router();

const recordController = require("../controllers/recordController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// Semua yang login boleh melihat rekam medis
router.get("/", authMiddleware, recordController.getRecords);

// Hanya admin dan dokter yang boleh menambah
router.get("/add", authMiddleware, roleMiddleware("admin", "doctor"), recordController.showAddRecord);

router.post("/add", authMiddleware, roleMiddleware("admin", "doctor"), recordController.createRecord);

// Hanya admin dan dokter yang boleh edit
router.get("/edit/:id", authMiddleware, roleMiddleware("admin", "doctor"), recordController.showEditRecord);

router.post("/update/:id", authMiddleware, roleMiddleware("admin", "doctor"), recordController.updateRecord);

// Hanya admin dan dokter yang boleh hapus
router.get("/delete/:id", authMiddleware, roleMiddleware("admin", "doctor"), recordController.deleteRecord);

// Hanya dokter yang boleh membuat rekam medis dari janji temu
router.get("/create/:id", authMiddleware, roleMiddleware("doctor"), recordController.showCreateRecord);

module.exports = router;