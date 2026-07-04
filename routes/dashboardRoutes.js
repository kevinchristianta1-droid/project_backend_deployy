const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const db = require("../config/firebase");

// ================= ADMIN =================
router.get("/admin", authMiddleware, async (req, res) => {

    try {

        const doctors = await db.collection("doctors").get();
        const patients = await db.collection("patients").get();
        const appointments = await db.collection("appointments").get();
        const prescriptions = await db.collection("prescriptions").get();

        res.render("dashboard/admin", {

            dashboardTitle: "Admin",

            totalDoctors: doctors.size,
            totalPatients: patients.size,
            totalAppointments: appointments.size,
            totalPrescriptions: prescriptions.size

        });

    } catch (error) {

        console.log(error);
        res.send(error.message);

    }

});

// ================= DOCTOR =================
router.get("/doctor", authMiddleware, async (req, res) => {

    try {

        const appointmentSnapshot = await db
            .collection("appointments")
            .where("doctorEmail", "==", req.user.email)
            .get();

        const appointments = appointmentSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        const recordSnapshot = await db
            .collection("medical_records")
            .where("doctorEmail", "==", req.user.email)
            .get();

        res.render("dashboard/doctor", {

            dashboardTitle: "Dokter",

            doctorName: req.user.name,

            totalAppointments: appointments.length,

            totalRecords: recordSnapshot.size,

            appointments

        });

    } catch (error) {

        console.log(error);
        res.send(error.message);

    }

});

// ================= PATIENT =================
router.get("/patient", authMiddleware, async (req, res) => {

    try {

        const appointmentSnapshot = await db
            .collection("appointments")
            .where("patientEmail", "==", req.user.email)
            .get();

        const prescriptionSnapshot = await db
            .collection("prescriptions")
            .where("patientEmail", "==", req.user.email)
            .get();

        const labSnapshot = await db
            .collection("lab_results")
            .where("patientEmail", "==", req.user.email)
            .get();

        const recordSnapshot = await db
            .collection("medical_records")
            .where("patientEmail", "==", req.user.email)
            .get();

        res.render("dashboard/patient", {

            dashboardTitle: "Pasien",

            patientName: req.user.name,
            patientEmail: req.user.email,

            totalAppointments: appointmentSnapshot.size,
            totalPrescriptions: prescriptionSnapshot.size,
            totalLabs: labSnapshot.size,
            totalRecords: recordSnapshot.size,

            appointments: appointmentSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })),

            prescriptions: prescriptionSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })),

            records: recordSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })),

            labs: labSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }))

        });

    } catch (error) {

        console.log(error);
        res.send(error.message);

    }

});

module.exports = router;