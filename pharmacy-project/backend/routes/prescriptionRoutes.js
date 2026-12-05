const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { uploadPrescription, getPrescriptions, updatePrescriptionStatus, getMyPrescriptions } = require('../controllers/prescriptionController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, 'uploads/');
    },
    filename(req, file, cb) {
        cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
    }
});

function checkFileType(file, cb) {
    const filetypes = /jpg|jpeg|png|pdf/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);

    if (extname && mimetype) {
        return cb(null, true);
    } else {
        cb('Images and PDFs only!');
    }
}

const upload = multer({
    storage,
    fileFilter: function (req, file, cb) {
        checkFileType(file, cb);
    }
});

router.route('/')
    .post(protect, upload.single('image'), uploadPrescription)
    .get(protect, authorizeRoles('Pharmacist', 'Admin'), getPrescriptions);

router.get('/my', protect, getMyPrescriptions);

router.put('/:id/status', protect, authorizeRoles('Pharmacist', 'Admin'), updatePrescriptionStatus);

module.exports = router;
