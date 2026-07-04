const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const prescriptionController = require("../controllers/prescriptionController");

console.log("authMiddleware =", typeof authMiddleware);
console.log("roleMiddleware =", typeof roleMiddleware);
console.log("getPrescriptions =", typeof prescriptionController.getPrescriptions);
console.log("showAddPrescription =", typeof prescriptionController.showAddPrescription);
console.log("createPrescription =", typeof prescriptionController.createPrescription);

router.get(
    "/",
    authMiddleware,
    roleMiddleware("admin", "doctor"),
    prescriptionController.getPrescriptions
);

router.get(
    "/add",
    authMiddleware,
    roleMiddleware("admin", "doctor"),
    prescriptionController.showAddPrescription
);

router.post(
    "/add",
    authMiddleware,
    roleMiddleware("admin", "doctor"),
    prescriptionController.createPrescription
);

router.get(
    "/edit/:id",
    authMiddleware,
    roleMiddleware("admin", "doctor"),
    prescriptionController.showEditPrescription
);

router.post(
    "/update/:id",
    authMiddleware,
    roleMiddleware("admin", "doctor"),
    prescriptionController.updatePrescription
);

router.get(
    "/delete/:id",
    authMiddleware,
    roleMiddleware("admin", "doctor"),
    prescriptionController.deletePrescription
);

module.exports = router;