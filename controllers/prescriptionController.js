const db = require("../config/firebase");

// ===============================
// Menampilkan semua resep (DENGAN FILTER ROLE)
// ===============================
exports.getPrescriptions = async (req, res) => {
    try {
        let query = db.collection("prescriptions");

        // Dokter hanya melihat resep yang dibuatnya
        if (req.user.role === "doctor") {
            query = query.where("doctorEmail", "==", req.user.email);
        }
        // Pasien hanya melihat resep miliknya
        else if (req.user.role === "patient") {
            query = query.where("patientEmail", "==", req.user.email);
        }

        const snapshot = await query.get();
        const prescriptions = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        res.render("prescriptions/index", {
            prescriptions,
            userRole: req.user.role,
            user: req.user
        });

    } catch (err) {
        console.log(err);
        res.send(err.message);
    }
};

// ===============================
// Form Tambah Resep (ROLE: ADMIN & DOCTOR)
// ===============================
exports.showAddPrescription = async (req, res) => {
    try {
        const patients = await db.collection("patients").get();
        const doctors = await db.collection("doctors").get();

        res.render("prescriptions/form", {
            prescription: null,
            patients: patients.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })),
            doctors: doctors.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })),
            userRole: req.user.role
        });

    } catch (error) {
        console.log(error);
        res.send(error.message);
    }
};

// ===============================
// Simpan Resep (ROLE: ADMIN & DOCTOR)
// ===============================
exports.createPrescription = async (req, res) => {
    try {
        await db.collection("prescriptions").add({
            patientName: req.body.patientName,
            patientEmail: req.body.patientEmail,
            doctorName: req.user.name,
            doctorEmail: req.user.email,
            medicine: req.body.medicine,
            dosage: req.body.dosage,
            notes: req.body.notes,
            createdAt: new Date()
        });

        res.redirect("/prescriptions");

    } catch (error) {
        console.log(error);
        res.send(error.message);
    }
};

// ===============================
// Form Edit Resep (ROLE: ADMIN & DOCTOR)
// ===============================
exports.showEditPrescription = async (req, res) => {
    try {
        const prescriptionDoc = await db
            .collection("prescriptions")
            .doc(req.params.id)
            .get();

        if (!prescriptionDoc.exists) {
            return res.send("Data tidak ditemukan");
        }

        const prescription = {
            id: prescriptionDoc.id,
            ...prescriptionDoc.data()
        };

        // Dokter hanya bisa edit resep yang dibuatnya
        if (req.user.role === "doctor" && prescription.doctorEmail !== req.user.email) {
            return res.status(403).send("Anda hanya bisa mengedit resep yang Anda buat");
        }

        const patients = await db.collection("patients").get();
        const doctors = await db.collection("doctors").get();

        res.render("prescriptions/form", {
            prescription,
            patients: patients.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })),
            doctors: doctors.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })),
            userRole: req.user.role
        });

    } catch (error) {
        console.log(error);
        res.send(error.message);
    }
};

// ===============================
// Update Resep (ROLE: ADMIN & DOCTOR)
// ===============================
exports.updatePrescription = async (req, res) => {
    try {
        // Ambil data dulu untuk cek akses
        const doc = await db.collection("prescriptions")
            .doc(req.params.id)
            .get();
        const prescription = doc.data();

        // Dokter hanya bisa update resep yang dibuatnya
        if (req.user.role === "doctor" && prescription.doctorEmail !== req.user.email) {
            return res.status(403).send("Anda hanya bisa mengupdate resep yang Anda buat");
        }

        await db.collection("prescriptions")
            .doc(req.params.id)
            .update({
                patientName: req.body.patientName,
                patientEmail: req.body.patientEmail,
                doctorName: req.user.name,
                doctorEmail: req.user.email,
                medicine: req.body.medicine,
                dosage: req.body.dosage,
                notes: req.body.notes
            });

        res.redirect("/prescriptions");

    } catch (error) {
        console.log(error);
        res.send(error.message);
    }
};

// ===============================
// Hapus Resep (ROLE: ADMIN & DOCTOR)
// ===============================
exports.deletePrescription = async (req, res) => {
    try {
        // Ambil data dulu untuk cek akses
        const doc = await db.collection("prescriptions")
            .doc(req.params.id)
            .get();
        const prescription = doc.data();

        // Dokter hanya bisa hapus resep yang dibuatnya
        if (req.user.role === "doctor" && prescription.doctorEmail !== req.user.email) {
            return res.status(403).send("Anda hanya bisa menghapus resep yang Anda buat");
        }

        await db.collection("prescriptions")
            .doc(req.params.id)
            .delete();

        res.redirect("/prescriptions");

    } catch (error) {
        console.log(error);
        res.send(error.message);
    }
};