const db = require("../config/firebase");

// ====================
// TAMPILKAN JANJI TEMU (DENGAN FILTER ROLE)
// ====================
exports.getAppointments = async (req, res) => {
    try {
        if (!req.user) {
            return res.redirect("/auth/login");
        }

        let query = db.collection("appointments");

        // Admin melihat semua data
        if (req.user.role === "admin") {
            // Tidak perlu filter
        }
        // Dokter hanya melihat pasien miliknya
        else if (req.user.role === "doctor") {
            query = query.where("doctorEmail", "==", req.user.email);
        }
        // Pasien hanya melihat booking miliknya
        else if (req.user.role === "patient") {
            query = query.where("patientEmail", "==", req.user.email);
        }

        const snapshot = await query.get();
        const appointments = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        res.render("appointments/index", {
            appointments,
            userRole: req.user.role,
            user: req.user
        });

    } catch (error) {
        console.log(error);
        res.send(error.message);
    }
};

// ====================
// FORM TAMBAH JANJI TEMU (ROLE: ADMIN & PATIENT)
// ====================
exports.showAddAppointment = async (req, res) => {
    try {
        const doctors = await db.collection("doctors").get();
        let patients = [];

        // Admin bisa memilih pasien
        if (req.user.role === "admin") {
            const patientSnapshot = await db.collection("patients").get();
            patients = patientSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        }

        res.render("appointments/form", {
            doctors: doctors.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })),
            patients,
            userRole: req.user.role,
            user: req.user
        });

    } catch (error) {
        console.log(error);
        res.send(error.message);
    }
};

// ====================
// SIMPAN JANJI TEMU (ROLE: ADMIN & PATIENT)
// ====================
exports.createAppointment = async (req, res) => {
    try {
        let patientName;
        let patientEmail;

        // Pasien otomatis menggunakan data dari session
        if (req.user.role === "patient") {
            patientName = req.user.name;
            patientEmail = req.user.email;
        } else {
            // Admin bisa memilih pasien
            patientName = req.body.patientName;
            patientEmail = req.body.patientEmail;
        }

        await db.collection("appointments").add({
            doctorName: req.body.doctorName,
            doctorEmail: req.body.doctorEmail,
            patientName: patientName,
            patientEmail: patientEmail,
            appointmentDate: req.body.appointmentDate,
            appointmentTime: req.body.appointmentTime,
            complaint: req.body.complaint,
            status: "Pending",
            createdAt: new Date()
        });

        res.redirect("/appointments");

    } catch (error) {
        console.log(error);
        res.send(error.message);
    }
};

// ====================
// FORM EDIT JANJI TEMU (ROLE: ADMIN & DOCTOR)
// ====================
exports.showEditAppointment = async (req, res) => {
    try {
        const doc = await db.collection("appointments").doc(req.params.id).get();

        if (!doc.exists) {
            return res.send("Data tidak ditemukan");
        }

        const appointment = {
            id: doc.id,
            ...doc.data()
        };

        // Cek akses: Dokter hanya bisa edit janji temu miliknya
        if (req.user.role === "doctor" && appointment.doctorEmail !== req.user.email) {
            return res.status(403).send("Anda hanya bisa mengedit janji temu milik Anda sendiri");
        }

        res.render("appointments/edit", {
            appointment
        });

    } catch (error) {
        res.send(error.message);
    }
};

// ====================
// UPDATE JANJI TEMU (ROLE: ADMIN & DOCTOR)
// ====================
exports.updateAppointment = async (req, res) => {
    try {
        // Ambil data appointment dulu untuk cek akses
        const doc = await db.collection("appointments").doc(req.params.id).get();
        const appointment = doc.data();

        // Dokter hanya bisa update janji temu miliknya
        if (req.user.role === "doctor" && appointment.doctorEmail !== req.user.email) {
            return res.status(403).send("Anda hanya bisa mengupdate janji temu milik Anda sendiri");
        }

        await db.collection("appointments").doc(req.params.id).update({
            appointmentDate: req.body.appointmentDate,
            appointmentTime: req.body.appointmentTime,
            complaint: req.body.complaint,
            status: req.body.status
        });

        res.redirect("/appointments");

    } catch (error) {
        res.send(error.message);
    }
};

// ====================
// HAPUS JANJI TEMU (ROLE: ADMIN & DOCTOR)
// ====================
exports.deleteAppointment = async (req, res) => {
    try {
        // Ambil data appointment dulu untuk cek akses
        const doc = await db.collection("appointments").doc(req.params.id).get();
        const appointment = doc.data();

        // Dokter hanya bisa hapus janji temu miliknya
        if (req.user.role === "doctor" && appointment.doctorEmail !== req.user.email) {
            return res.status(403).send("Anda hanya bisa menghapus janji temu milik Anda sendiri");
        }

        await db.collection("appointments").doc(req.params.id).delete();
        res.redirect("/appointments");

    } catch (error) {
        console.log(error);
        res.send(error.message);
    }
};

// ====================
// APPROVE (ROLE: ADMIN & DOCTOR)
// ====================
exports.approveAppointment = async (req, res) => {
    try {
        // Ambil data appointment dulu untuk cek akses
        const doc = await db.collection("appointments").doc(req.params.id).get();
        const appointment = doc.data();

        // Dokter hanya bisa approve janji temu miliknya
        if (req.user.role === "doctor" && appointment.doctorEmail !== req.user.email) {
            return res.status(403).send("Anda hanya bisa approve janji temu milik Anda sendiri");
        }

        await db.collection("appointments").doc(req.params.id).update({
            status: "Approved"
        });

        res.redirect("/appointments");

    } catch (error) {
        res.send(error.message);
    }
};

// ====================
// CANCEL (ROLE: ADMIN & DOCTOR)
// ====================
exports.cancelAppointment = async (req, res) => {
    try {
        // Ambil data appointment dulu untuk cek akses
        const doc = await db.collection("appointments").doc(req.params.id).get();
        const appointment = doc.data();

        // Dokter hanya bisa cancel janji temu miliknya
        if (req.user.role === "doctor" && appointment.doctorEmail !== req.user.email) {
            return res.status(403).send("Anda hanya bisa cancel janji temu milik Anda sendiri");
        }

        await db.collection("appointments").doc(req.params.id).update({
            status: "Cancelled"
        });

        res.redirect("/appointments");

    } catch (error) {
        res.send(error.message);
    }
};