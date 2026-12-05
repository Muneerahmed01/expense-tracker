const express = require('express');
const router = express.Router();
const { createOrder, getOrderById, updateOrderStatus, getMyOrders, getOrders, getRiderOrders } = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.route('/')
    .post(protect, createOrder)
    .get(protect, authorizeRoles('Admin', 'Pharmacist'), getOrders);

router.get('/myorders', protect, getMyOrders);
router.get('/rider', protect, authorizeRoles('Rider'), getRiderOrders);

router.route('/:id')
    .get(protect, getOrderById);

router.put('/:id/status', protect, authorizeRoles('Admin', 'Rider', 'Pharmacist'), updateOrderStatus);

module.exports = router;
