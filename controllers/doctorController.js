const db = require('../config/firebase');

// ====================
// TAMPILKAN DOKTER (SEMUA ROLE BISA LIHAT)
// ====================
exports.getDoctors = async (req, res) => {
    try {
        const snapshot = await db.collection('doctors').get();
        const doctors = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        res.render('doctors/index', {
            doctors,
            userRole: req.user.role,
            user: req.user
        });

    } catch (error) {
        console.error('Error getDoctors:', error);
        res.send(error.message);
    }
};

// ====================
// FORM TAMBAH DOKTER (ONLY ADMIN)
// ====================
exports.showAddDoctor = (req, res) => {
    // Pastikan hanya admin yang bisa mengakses (sudah di middleware)
    res.render('doctors/form', {
        doctor: null,
        userRole: req.user.role,
        user: req.user
    });
};

// ====================
// SIMPAN DOKTER (ONLY ADMIN)
// ====================
exports.createDoctor = async (req, res) => {
    try {
        // Validasi input
        const { name, email, specialist, phone, schedule } = req.body;
        
        if (!name || !email) {
            return res.send('Nama dan Email harus diisi');
        }

        // Cek apakah email sudah terdaftar
        const existingDoctor = await db.collection('doctors')
            .where('email', '==', email)
            .get();

        if (!existingDoctor.empty) {
            return res.send('Email sudah terdaftar sebagai dokter');
        }

        await db.collection("doctors").add({
            name: name,
            email: email,
            specialist: specialist || '',
            phone: phone || '',
            schedule: schedule || '',
            createdAt: new Date()
        });

        res.redirect("/doctors");

    } catch (error) {
        console.error('Error createDoctor:', error);
        res.send(error.message);
    }
};

// ====================
// FORM EDIT DOKTER (ONLY ADMIN)
// ====================
exports.showEditDoctor = async (req, res) => {
    try {
        const doc = await db.collection('doctors')
            .doc(req.params.id)
            .get();

        if (!doc.exists) {
            return res.send('Dokter tidak ditemukan');
        }

        res.render('doctors/form', {
            doctor: {
                id: doc.id,
                ...doc.data()
            },
            userRole: req.user.role,
            user: req.user
        });

    } catch (error) {
        console.error('Error showEditDoctor:', error);
        res.send(error.message);
    }
};

// ====================
// UPDATE DOKTER (ONLY ADMIN)
// ====================
exports.updateDoctor = async (req, res) => {
    try {
        const { name, email, specialist, phone, schedule } = req.body;

        if (!name || !email) {
            return res.send('Nama dan Email harus diisi');
        }

        // Cek apakah email sudah digunakan oleh dokter lain
        const existingDoctor = await db.collection('doctors')
            .where('email', '==', email)
            .get();

        if (!existingDoctor.empty) {
            const doc = existingDoctor.docs[0];
            if (doc.id !== req.params.id) {
                return res.send('Email sudah digunakan oleh dokter lain');
            }
        }

        await db.collection("doctors")
            .doc(req.params.id)
            .update({
                name: name,
                email: email,
                specialist: specialist || '',
                phone: phone || '',
                schedule: schedule || ''
            });

        res.redirect("/doctors");

    } catch (error) {
        console.error('Error updateDoctor:', error);
        res.send(error.message);
    }
};

// ====================
// HAPUS DOKTER (ONLY ADMIN)
// ====================
exports.deleteDoctor = async (req, res) => {
    try {
        // Cek apakah dokter memiliki appointment
        const appointments = await db.collection('appointments')
            .where('doctorEmail', '==', (await db.collection('doctors').doc(req.params.id).get()).data()?.email)
            .get();

        if (!appointments.empty) {
            return res.send('Dokter ini memiliki janji temu, tidak bisa dihapus');
        }

        await db.collection('doctors')
            .doc(req.params.id)
            .delete();

        res.redirect('/doctors');

    } catch (error) {
        console.error('Error deleteDoctor:', error);
        res.send(error.message);
    }
};