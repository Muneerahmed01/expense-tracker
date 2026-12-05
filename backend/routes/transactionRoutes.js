// ============================================================
//  routes/transactionRoutes.js
//  Task 7: API Routes Definition
// ============================================================

const express = require('express');
const router  = express.Router();

const {
  getTransactions,
  getTransactionById,
  addTransaction,
  updateTransaction,
  deleteTransaction
} = require('../controllers/transactionController');

// ----------------------------------------
//  Method   Route                  Purpose
//  GET      /api/transactions      Get all transactions
//  POST     /api/transactions      Add new transaction
//  GET      /api/transactions/:id  Get single transaction
//  PUT      /api/transactions/:id  Update transaction
//  DELETE   /api/transactions/:id  Delete transaction
// ----------------------------------------

router.get('/',    getTransactions);
router.post('/',   addTransaction);
router.get('/:id',    getTransactionById);
router.put('/:id',    updateTransaction);
router.delete('/:id', deleteTransaction);

module.exports = router;
