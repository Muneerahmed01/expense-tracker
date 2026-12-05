const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');
const Prescription = require('./models/Prescription');

const seedData = async () => {
    try {
        await connectDB();

        await User.deleteMany();
        await Product.deleteMany();
        await Order.deleteMany();
        await Prescription.deleteMany();

        const users = [
            { name: 'Admin User', email: 'admin@example.com', password: 'password123', role: 'Admin', phone: '1112223333' },
            { name: 'Pharmacist User', email: 'pharmacist@example.com', password: 'password123', role: 'Pharmacist', phone: '4445556666' },
            { name: 'Rider User', email: 'rider@example.com', password: 'password123', role: 'Rider', phone: '7778889999' },
            { name: 'Customer User', email: 'customer@example.com', password: 'password123', role: 'Customer', phone: '0001112222' }
        ];

        await User.create(users);

        const products = [
            { name: 'Paracetamol 500mg', description: 'Pain reliever and fever reducer', price: 5.99, category: 'OTC', requiresPrescription: false, stock: 100, batchNumber: 'B001', expiryDate: new Date('2025-12-31') },
            { name: 'Amoxicillin 250mg', description: 'Antibiotic used to treat bacterial infections', price: 12.50, category: 'Prescription', requiresPrescription: true, stock: 50, batchNumber: 'B002', expiryDate: new Date('2025-06-30') },
            { name: 'Vitamin C 1000mg', description: 'Immunity booster supplement', price: 8.99, category: 'Supplement', requiresPrescription: false, stock: 200, batchNumber: 'B003', expiryDate: new Date('2026-01-15') },
            { name: 'Ibuprofen 400mg', description: 'Anti-inflammatory and pain relief', price: 6.50, category: 'OTC', requiresPrescription: false, stock: 150, batchNumber: 'B004', expiryDate: new Date('2025-08-20') },
            { name: 'Lisinopril 10mg', description: 'ACE inhibitor for high blood pressure', price: 15.00, category: 'Prescription', requiresPrescription: true, stock: 75, batchNumber: 'B005', expiryDate: new Date('2024-11-30') },
            { name: 'Digital Thermometer', description: 'Accurate body temperature reading', price: 10.00, category: 'Equipment', requiresPrescription: false, stock: 30, batchNumber: 'E001', expiryDate: new Date('2030-01-01') },
            { name: 'Cough Syrup 100ml', description: 'Relief for dry coughs', price: 4.50, category: 'OTC', requiresPrescription: false, stock: 120, batchNumber: 'B006', expiryDate: new Date('2025-02-28') },
            { name: 'Omeprazole 20mg', description: 'Treats acid reflux and ulcers', price: 18.00, category: 'Prescription', requiresPrescription: true, stock: 60, batchNumber: 'B007', expiryDate: new Date('2025-07-15') },
            { name: 'Whey Protein 1kg', description: 'Muscle building supplement', price: 35.00, category: 'Supplement', requiresPrescription: false, stock: 20, batchNumber: 'S001', expiryDate: new Date('2024-10-10') },
            { name: 'Metformin 500mg', description: 'Type 2 diabetes medication', price: 9.00, category: 'Prescription', requiresPrescription: true, stock: 100, batchNumber: 'B008', expiryDate: new Date('2026-03-20') },
        ];

        await Product.create(products);

        console.log('Data Imported!');
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

seedData();
