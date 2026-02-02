const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const appointmentController = require('../controllers/appointmentController');

// All routes require authentication
router.use(auth);

// General appointment routes
router.get('/appointments', appointmentController.getAllAppointments);
router.get('/appointments/upcoming', appointmentController.getUpcomingAppointments);
router.put('/appointments/:id', appointmentController.updateAppointment);
router.delete('/appointments/:id', appointmentController.cancelAppointment);

// Doctor-specific appointment routes
router.post('/doctors/:doctorId/appointments', appointmentController.createAppointment);
router.get('/doctors/:doctorId/appointments', appointmentController.getAppointmentsByDoctor);

module.exports = router;
