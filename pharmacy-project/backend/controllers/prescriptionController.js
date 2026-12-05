const Prescription = require('../models/Prescription');

// @desc    Upload prescription
// @route   POST /api/prescriptions
// @access  Private (Customer)
const uploadPrescription = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No image file provided' });
        }

        const prescription = new Prescription({
            customer: req.user._id,
            fileUrl: `/uploads/${req.file.filename}`
        });

        const createdPrescription = await prescription.save();
        res.status(201).json(createdPrescription);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all prescriptions (Pharmacist view)
// @route   GET /api/prescriptions
// @access  Private (Pharmacist/Admin)
const getPrescriptions = async (req, res) => {
    try {
        const prescriptions = await Prescription.find({}).populate('customer', 'name email').sort({ createdAt: -1 });
        res.json(prescriptions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update prescription status
// @route   PUT /api/prescriptions/:id/status
// @access  Private (Pharmacist)
const updatePrescriptionStatus = async (req, res) => {
    try {
        const { status, pharmacistNotes } = req.body;
        const prescription = await Prescription.findById(req.params.id);

        if (prescription) {
            prescription.status = status || prescription.status;
            prescription.pharmacistNotes = pharmacistNotes || prescription.pharmacistNotes;
            prescription.reviewedBy = req.user._id;

            const updatedPrescription = await prescription.save();
            res.json(updatedPrescription);
        } else {
            res.status(404).json({ message: 'Prescription not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get my prescriptions
// @route   GET /api/prescriptions/my
// @access  Private (Customer)
const getMyPrescriptions = async (req, res) => {
    try {
        const prescriptions = await Prescription.find({ customer: req.user._id }).sort({ createdAt: -1 });
        res.json(prescriptions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { uploadPrescription, getPrescriptions, updatePrescriptionStatus, getMyPrescriptions };
