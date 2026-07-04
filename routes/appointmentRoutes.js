const express = require("express");
const router = express.Router();

const appointmentController = require("../controllers/appointmentController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware, appointmentController.getAppointments);
router.get("/add", authMiddleware, appointmentController.showAddAppointment);
router.post("/add", authMiddleware, appointmentController.createAppointment);
router.get("/edit/:id", authMiddleware, appointmentController.showEditAppointment);
router.post("/update/:id", authMiddleware, appointmentController.updateAppointment);
router.get("/delete/:id", authMiddleware, appointmentController.deleteAppointment);
router.get("/approve/:id", authMiddleware, appointmentController.approveAppointment);
router.get("/cancel/:id", authMiddleware, appointmentController.cancelAppointment);

module.exports = router;