const db = require('../config/firebase');

exports.showStatistics = async (req, res) => {

    try {

        const doctors =
            await db.collection('doctors').get();

        const patients =
            await db.collection('patients').get();

        const appointments =
            await db.collection('appointments').get();

        const prescriptions =
            await db.collection('prescriptions').get();

        res.render('statistics', {

            doctorCount: doctors.size,

            patientCount: patients.size,

            appointmentCount: appointments.size,

            prescriptionCount: prescriptions.size

        });

    } catch (error) {

        console.log(error);

        res.send(error.message);

    }

};