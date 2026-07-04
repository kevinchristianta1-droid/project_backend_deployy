const db = require('../config/firebase');

// Dashboard Admin
exports.adminDashboard = async (req, res) => {
    try {
        const doctors = await db.collection('doctors').get();
        const patients = await db.collection('patients').get();
        const appointments = await db.collection('appointments').get();
        const prescriptions = await db.collection('prescriptions').get();

        res.render('dashboard/admin', {
            totalDoctors: doctors.size,
            totalPatients: patients.size,
            totalAppointments: appointments.size,
            totalPrescriptions: prescriptions.size,
            userRole: req.user.role,
            user: req.user
        });

    } catch (error) {
        console.log(error);
        res.send(error.message);
    }
};

// Dashboard Dokter
exports.doctorDashboard = async (req, res) => {
    try {
        // Dokter hanya melihat appointment miliknya
        const appointments = await db.collection('appointments')
            .where('doctorEmail', '==', req.user.email)
            .get();

        const prescriptions = await db.collection('prescriptions')
            .where('doctorEmail', '==', req.user.email)
            .get();

        res.render('dashboard/doctor', {
            totalAppointments: appointments.size,
            totalPrescriptions: prescriptions.size,
            userRole: req.user.role,
            user: req.user
        });

    } catch (error) {
        console.log(error);
        res.send(error.message);
    }
};

// Dashboard Pasien
exports.patientDashboard = async (req, res) => {
    try {
        const records = await db.collection('medical_records')
            .where('patientEmail', '==', req.user.email)
            .get();

        const prescriptions = await db.collection('prescriptions')
            .where('patientEmail', '==', req.user.email)
            .get();

        res.render('dashboard/patient', {
            totalRecords: records.size,
            totalPrescriptions: prescriptions.size,
            userRole: req.user.role,
            user: req.user
        });

    } catch (error) {
        console.log(error);
        res.send(error.message);
    }
};