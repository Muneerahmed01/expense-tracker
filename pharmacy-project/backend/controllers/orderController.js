const Order = require('../models/Order');
const Product = require('../models/Product');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private (Customer/Pharmacist)
const createOrder = async (req, res) => {
    try {
        const { items, shippingAddress, phone, prescriptionId } = req.body;

        if (items && items.length === 0) {
            return res.status(400).json({ message: 'No order items' });
        } else {
            // Calculate total amount
            let totalAmount = 0;
            for (const item of items) {
                const product = await Product.findById(item.product);
                if(product) {
                    totalAmount += product.price * item.quantity;
                    // reduce stock
                    product.stock -= item.quantity;
                    await product.save();
                }
            }

            const order = new Order({
                customer: req.user._id,
                items,
                shippingAddress,
                phone,
                totalAmount,
                prescription: prescriptionId || null
            });

            const createdOrder = await order.save();
            res.status(201).json(createdOrder);
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate('customer', 'name email').populate('items.product', 'name price');
        if (order) {
            res.json(order);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private (Admin/Rider)
const updateOrderStatus = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (order) {
            order.status = req.body.status || order.status;
            if(req.user.role === 'Rider') {
                order.rider = req.user._id;
            }
            const updatedOrder = await order.save();
            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private (Customer)
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private (Admin/Pharmacist)
const getOrders = async (req, res) => {
    try {
        const orders = await Order.find({}).populate('customer', 'name').sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get orders for rider
// @route   GET /api/orders/rider
// @access  Private (Rider)
const getRiderOrders = async (req, res) => {
    try {
        // Find orders that are Out for Delivery or Processing, or assigned to this rider
        const orders = await Order.find({
            $or: [
                { status: 'Processing' },
                { status: 'Out for Delivery' },
                { rider: req.user._id }
            ]
        }).populate('customer', 'name phone').sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createOrder, getOrderById, updateOrderStatus, getMyOrders, getOrders, getRiderOrders };
