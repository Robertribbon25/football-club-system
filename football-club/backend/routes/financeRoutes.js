const express = require('express');
const router = express.Router();
const { getAllFinance, getFinanceById, createFinance, updateFinance, deleteFinance, getFinanceSummary } = require('../controllers/financeController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/summary', authorize('admin', 'accountant'), getFinanceSummary);
router.get('/', authorize('admin', 'accountant'), getAllFinance);
router.post('/', authorize('admin', 'accountant'), createFinance);
router.get('/:id', authorize('admin', 'accountant'), getFinanceById);
router.put('/:id', authorize('admin', 'accountant'), updateFinance);
router.delete('/:id', authorize('admin', 'accountant'), deleteFinance);

module.exports = router;
