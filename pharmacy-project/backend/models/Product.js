const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true, enum: ['OTC', 'Prescription', 'Supplement', 'Equipment'] },
    requiresPrescription: { type: Boolean, default: false },
    stock: { type: Number, required: true, default: 0 },
    batchNumber: { type: String, required: true },
    expiryDate: { type: Date, required: true },
    imageUrl: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
