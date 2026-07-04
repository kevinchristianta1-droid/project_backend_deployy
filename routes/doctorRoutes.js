const express = require('express');
const router = express.Router();

const doctorController = require('../controllers/doctorController');

router.get('/', doctorController.getDoctors);

router.get('/add', doctorController.showAddDoctor);

router.post('/add', doctorController.createDoctor);

router.get('/edit/:id', doctorController.showEditDoctor);

router.post('/update/:id', doctorController.updateDoctor);

router.get('/delete/:id', doctorController.deleteDoctor);

module.exports = router;