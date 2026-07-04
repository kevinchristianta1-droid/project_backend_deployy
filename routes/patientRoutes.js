const express = require('express');
const router = express.Router();

const patientController = require('../controllers/patientController');

router.get('/', patientController.getPatients);

router.get('/add', patientController.showAddPatient);

router.post('/add', patientController.createPatient);

router.get('/edit/:id', patientController.showEditPatient);

router.post('/update/:id', patientController.updatePatient);

router.get('/delete/:id', patientController.deletePatient);

module.exports = router;