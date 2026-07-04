const db = require("../config/firebase");

// ====================
// LIHAT HASIL LAB (DENGAN FILTER ROLE)
// ====================
exports.getLabs = async (req, res) => {
    try {
        if (!req.user) {
            return res.redirect("/auth/login");
        }

        let query = db.collection("lab_results");

        // Dokter hanya melihat hasil lab yang diuploadnya
        if (req.user.role === "doctor") {
            query = query.where("doctorEmail", "==", req.user.email);
        }
        // Pasien hanya melihat hasil lab miliknya
        else if (req.user.role === "patient") {
            query = query.where("patientEmail", "==", req.user.email);
        }

        const snapshot = await query.get();
        const labs = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        res.render("labs/index", {
            labs,
            userRole: req.user.role,
            user: req.user
        });

    } catch (err) {
        console.log(err);
        res.send(err.message);
    }
};

// ====================
// FORM UPLOAD HASIL LAB (ROLE: ADMIN & DOCTOR)
// ====================
exports.showUpload = async (req, res) => {
    try {
        const patients = await db.collection("patients").get();

        res.render("labs/upload", {
            patients: patients.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })),
            userRole: req.user.role
        });

    } catch (err) {
        console.log(err);
        res.send(err.message);
    }
};

// ====================
// UPLOAD HASIL LAB (ROLE: ADMIN & DOCTOR)
// ====================
exports.uploadLab = async (req, res) => {
    try {
        await db.collection("lab_results").add({
            patientName: req.body.patientName,
            patientEmail: req.body.patientEmail,
            doctorName: req.user.name,
            doctorEmail: req.user.email,
            fileName: req.file.filename,
            originalName: req.file.originalname,
            createdAt: new Date()
        });

        res.redirect("/labs");

    } catch (err) {
        console.log(err);
        res.send(err.message);
    }
};

// ====================
// HAPUS HASIL LAB (ROLE: ADMIN & DOCTOR)
// ====================
exports.deleteLab = async (req, res) => {
    try {
        // Ambil data dulu untuk cek akses
        const doc = await db.collection("lab_results")
            .doc(req.params.id)
            .get();
        const lab = doc.data();

        // Dokter hanya bisa hapus lab yang diuploadnya
        if (req.user.role === "doctor" && lab.doctorEmail !== req.user.email) {
            return res.status(403).send("Anda hanya bisa menghapus lab yang Anda upload");
        }

        await db.collection("lab_results")
            .doc(req.params.id)
            .delete();

        res.redirect("/labs");

    } catch (err) {
        console.log(err);
        res.send(err.message);
    }
};