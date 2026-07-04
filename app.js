const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');
require('dotenv').config();

// Import middleware (sesuai dengan nama file yang Anda buat)
const auth = require('./middleware/authMiddleware');
const role = require('./middleware/roleMiddleware');

// Import controllers
const authController = require('./controllers/authController');
const appointmentController = require('./controllers/appointmentController');
const doctorController = require('./controllers/doctorController');
const patientController = require('./controllers/patientController');
const recordController = require('./controllers/recordController');
const prescriptionController = require('./controllers/prescriptionController');
const labController = require('./controllers/labController');
const dashboardController = require('./controllers/dashboardController');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ====================
// ROUTE AUTH (TANPA MIDDLEWARE)
// ====================
app.get('/auth/login', authController.showLogin);
app.post('/auth/login', authController.login);
app.get('/auth/register', authController.showRegister);
app.post('/auth/register', authController.register);
app.get('/auth/logout', authController.logout);

// ====================
// ROUTE DASHBOARD (SEMUA ROLE, DENGAN MIDDLEWARE AUTH)
// ====================
app.get('/dashboard/admin', auth, role('admin'), dashboardController.adminDashboard);
app.get('/dashboard/doctor', auth, role('doctor'), dashboardController.doctorDashboard);
app.get('/dashboard/patient', auth, role('patient'), dashboardController.patientDashboard);

// ====================
// ROUTE APPOINTMENTS
// ====================
app.get('/appointments', auth, appointmentController.getAppointments);
app.get('/appointments/add', auth, role('admin', 'patient'), appointmentController.showAddAppointment);
app.post('/appointments/add', auth, role('admin', 'patient'), appointmentController.createAppointment);
app.get('/appointments/edit/:id', auth, role('admin', 'doctor'), appointmentController.showEditAppointment);
app.post('/appointments/edit/:id', auth, role('admin', 'doctor'), appointmentController.updateAppointment);
app.get('/appointments/delete/:id', auth, role('admin', 'doctor'), appointmentController.deleteAppointment);
app.get('/appointments/approve/:id', auth, role('admin', 'doctor'), appointmentController.approveAppointment);
app.get('/appointments/cancel/:id', auth, role('admin', 'doctor'), appointmentController.cancelAppointment);

// ====================
// ROUTE DOCTORS (ADMIN FULL ACCESS, LAINNYA VIEW)
// ====================
// Semua role bisa melihat daftar dokter
app.get('/doctors', auth, doctorController.getDoctors);

// Admin saja yang bisa manage dokter
app.get('/doctors/add', auth, role('admin'), doctorController.showAddDoctor);
app.post('/doctors/add', auth, role('admin'), doctorController.createDoctor);
app.get('/doctors/edit/:id', auth, role('admin'), doctorController.showEditDoctor);
app.post('/doctors/edit/:id', auth, role('admin'), doctorController.updateDoctor);
app.get('/doctors/delete/:id', auth, role('admin'), doctorController.deleteDoctor);

// ====================
// ROUTE PATIENTS
// ====================
app.get('/patients', auth, patientController.getPatients);
app.get('/patients/add', auth, role('admin'), patientController.showAddPatient);
app.post('/patients/add', auth, role('admin'), patientController.createPatient);
app.get('/patients/edit/:id', auth, role('admin'), patientController.showEditPatient);
app.post('/patients/edit/:id', auth, role('admin'), patientController.updatePatient);
app.get('/patients/delete/:id', auth, role('admin'), patientController.deletePatient);

// ====================
// ROUTE MEDICAL RECORDS
// ====================
app.get('/records', auth, recordController.getRecords);
app.get('/records/add', auth, role('admin', 'doctor'), recordController.showAddRecord);
app.post('/records/add', auth, role('admin', 'doctor'), recordController.createRecord);
app.get('/records/edit/:id', auth, role('admin', 'doctor'), recordController.showEditRecord);
app.post('/records/edit/:id', auth, role('admin', 'doctor'), recordController.updateRecord);
app.get('/records/delete/:id', auth, role('admin', 'doctor'), recordController.deleteRecord);
app.get('/records/create-from-appointment/:id', auth, role('admin', 'doctor'), recordController.showCreateRecord);

// ====================
// ROUTE PRESCRIPTIONS
// ====================
app.get('/prescriptions', auth, prescriptionController.getPrescriptions);
app.get('/prescriptions/add', auth, role('admin', 'doctor'), prescriptionController.showAddPrescription);
app.post('/prescriptions/add', auth, role('admin', 'doctor'), prescriptionController.createPrescription);
app.get('/prescriptions/edit/:id', auth, role('admin', 'doctor'), prescriptionController.showEditPrescription);
app.post('/prescriptions/edit/:id', auth, role('admin', 'doctor'), prescriptionController.updatePrescription);
app.get('/prescriptions/delete/:id', auth, role('admin', 'doctor'), prescriptionController.deletePrescription);

// ====================
// ROUTE LAB RESULTS
// ====================
app.get('/labs', auth, labController.getLabs);
app.get('/labs/upload', auth, role('admin', 'doctor'), labController.showUpload);
app.post('/labs/upload', auth, role('admin', 'doctor'), labController.uploadLab);
app.get('/labs/delete/:id', auth, role('admin', 'doctor'), labController.deleteLab);

// ====================
// ROOT REDIRECT
// ====================
app.get('/', (req, res) => {
    res.redirect('/auth/login');
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});