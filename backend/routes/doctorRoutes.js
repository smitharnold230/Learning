const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const authMiddleware = require('../middleware/authMiddleware');

// All doctor routes are now protected
router.use(authMiddleware);

router.get('/', doctorController.getDoctors);
router.post('/', doctorController.createDoctor);
router.get('/specialties', doctorController.getSpecialties);
router.get('/:id', doctorController.getDoctorById);
router.put('/:id', doctorController.updateDoctor);
router.delete('/:id', doctorController.deleteDoctor);

module.exports = router;
