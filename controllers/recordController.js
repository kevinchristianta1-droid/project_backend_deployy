const db = require("../config/firebase");

// ============================
// TAMPILKAN REKAM MEDIS (DENGAN FILTER ROLE)
// ============================
exports.getRecords = async (req, res) => {
    try {
        let query = db.collection("medical_records");

        // Dokter hanya melihat rekam medis yang dibuatnya
        if (req.user.role === "doctor") {
            query = query.where("doctorEmail", "==", req.user.email);
        }
        // Pasien hanya melihat rekam medis miliknya
        else if (req.user.role === "patient") {
            query = query.where("patientEmail", "==", req.user.email);
        }

        const snapshot = await query.get();
        const records = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        res.render("records/index", {
            records,
            userRole: req.user.role,
            user: req.user
        });

    } catch (err) {
        console.log(err);
        res.send(err.message);
    }
};

// ============================
// FORM TAMBAH REKAM MEDIS (ROLE: ADMIN & DOCTOR)
// ============================
exports.showAddRecord = async (req, res) => {
    try {
        const patients = await db.collection("patients").get();

        res.render("records/form", {
            record: null,
            patients: patients.docs.map(doc => ({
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

// ============================
// SIMPAN REKAM MEDIS (ROLE: ADMIN & DOCTOR)
// ============================
exports.createRecord = async (req, res) => {
    try {
        await db.collection("medical_records").add({
            patientName: req.body.patientName,
            patientEmail: req.body.patientEmail,
            doctorName: req.user.name,
            doctorEmail: req.user.email,
            diagnosis: req.body.diagnosis,
            treatment: req.body.treatment,
            createdAt: new Date()
        });

        res.redirect("/records");

    } catch (error) {
        console.log(error);
        res.send(error.message);
    }
};

// ============================
// FORM EDIT REKAM MEDIS (ROLE: ADMIN & DOCTOR)
// ============================
exports.showEditRecord = async (req, res) => {
    try {
        const doc = await db.collection("medical_records")
            .doc(req.params.id)
            .get();

        if (!doc.exists) {
            return res.send("Data tidak ditemukan");
        }

        const record = {
            id: doc.id,
            ...doc.data()
        };

        // Dokter hanya bisa edit rekam medis yang dibuatnya
        if (req.user.role === "doctor" && record.doctorEmail !== req.user.email) {
            return res.status(403).send("Anda hanya bisa mengedit rekam medis yang Anda buat");
        }

        const patients = await db.collection("patients").get();

        res.render("records/form", {
            record,
            patients: patients.docs.map(doc => ({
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

// ============================
// UPDATE REKAM MEDIS (ROLE: ADMIN & DOCTOR)
// ============================
exports.updateRecord = async (req, res) => {
    try {
        // Ambil data dulu untuk cek akses
        const doc = await db.collection("medical_records")
            .doc(req.params.id)
            .get();
        const record = doc.data();

        // Dokter hanya bisa update rekam medis yang dibuatnya
        if (req.user.role === "doctor" && record.doctorEmail !== req.user.email) {
            return res.status(403).send("Anda hanya bisa mengupdate rekam medis yang Anda buat");
        }

        await db.collection("medical_records")
            .doc(req.params.id)
            .update({
                patientName: req.body.patientName,
                patientEmail: req.body.patientEmail,
                doctorName: req.user.name,
                doctorEmail: req.user.email,
                diagnosis: req.body.diagnosis,
                treatment: req.body.treatment
            });

        res.redirect("/records");

    } catch (error) {
        console.log(error);
        res.send(error.message);
    }
};

// ============================
// HAPUS REKAM MEDIS (ROLE: ADMIN & DOCTOR)
// ============================
exports.deleteRecord = async (req, res) => {
    try {
        // Ambil data dulu untuk cek akses
        const doc = await db.collection("medical_records")
            .doc(req.params.id)
            .get();
        const record = doc.data();

        // Dokter hanya bisa hapus rekam medis yang dibuatnya
        if (req.user.role === "doctor" && record.doctorEmail !== req.user.email) {
            return res.status(403).send("Anda hanya bisa menghapus rekam medis yang Anda buat");
        }

        await db.collection("medical_records")
            .doc(req.params.id)
            .delete();

        res.redirect("/records");

    } catch (error) {
        console.log(error);
        res.send(error.message);
    }
};

// ============================
// PERIKSA DARI APPOINTMENT (ROLE: ADMIN & DOCTOR)
// ============================
exports.showCreateRecord = async (req, res) => {
    try {
        const appointment = await db.collection("appointments")
            .doc(req.params.id)
            .get();

        if (!appointment.exists) {
            return res.send("Appointment tidak ditemukan");
        }

        const data = appointment.data();

        // Dokter hanya bisa membuat rekam medis dari appointment miliknya
        if (req.user.role === "doctor" && data.doctorEmail !== req.user.email) {
            return res.status(403).send("Anda hanya bisa membuat rekam medis dari appointment Anda sendiri");
        }

        res.render("records/form", {
            record: null,
            patients: [{
                name: data.patientName,
                email: data.patientEmail
            }],
            userRole: req.user.role
        });

    } catch (error) {
        console.log(error);
        res.send(error.message);
    }
};