const db = require('../config/firebase');

// ====================
// TAMPILKAN PASIEN (DENGAN FILTER ROLE)
// ====================
exports.getPatients = async (req, res) => {
    try {
        const keyword = (req.query.search || "").toLowerCase();
        const snapshot = await db.collection("patients").get();
        let patients = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        // Filter berdasarkan keyword
        if (keyword) {
            patients = patients.filter(patient => {
                return (
                    patient.name &&
                    patient.name.toLowerCase().includes(keyword)
                );
            });
        }

        // Pasien hanya bisa melihat data dirinya sendiri
        if (req.user.role === "patient") {
            patients = patients.filter(p => p.email === req.user.email);
        }

        res.render("patients/index", {
            patients,
            keyword,
            userRole: req.user.role,
            user: req.user
        });

    } catch (error) {
        console.log(error);
        res.send(error.message);
    }
};

// ====================
// FORM TAMBAH PASIEN (ONLY ADMIN)
// ====================
exports.showAddPatient = (req, res) => {
    res.render('patients/form', {
        patient: null,
        userRole: req.user.role
    });
};

// ====================
// SIMPAN PASIEN (ONLY ADMIN)
// ====================
exports.createPatient = async (req, res) => {
    try {
        await db.collection('patients').add({
            name: req.body.name,
            nik: req.body.nik,
            birthDate: req.body.birthDate,
            address: req.body.address,
            phone: req.body.phone,
            email: req.body.email || '',
            createdAt: new Date()
        });

        res.redirect('/patients');

    } catch (error) {
        res.send(error.message);
    }
};

// ====================
// FORM EDIT PASIEN (ONLY ADMIN)
// ====================
exports.showEditPatient = async (req, res) => {
    const doc = await db.collection('patients')
        .doc(req.params.id)
        .get();

    res.render('patients/form', {
        patient: {
            id: doc.id,
            ...doc.data()
        },
        userRole: req.user.role
    });
};

// ====================
// UPDATE PASIEN (ONLY ADMIN)
// ====================
exports.updatePatient = async (req, res) => {
    await db.collection('patients')
        .doc(req.params.id)
        .update({
            name: req.body.name,
            nik: req.body.nik,
            birthDate: req.body.birthDate,
            address: req.body.address,
            phone: req.body.phone,
            email: req.body.email || ''
        });

    res.redirect('/patients');
};

// ====================
// HAPUS PASIEN (ONLY ADMIN)
// ====================
exports.deletePatient = async (req, res) => {
    await db.collection('patients')
        .doc(req.params.id)
        .delete();

    res.redirect('/patients');
};