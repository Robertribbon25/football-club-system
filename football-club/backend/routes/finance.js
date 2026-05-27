const express = require('express');
const router = express.Router();
const { getFinances, createFinance, updateFinance, deleteFinance, getFinanceSummary } = require('../controllers/financeController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin', 'accountant'));
router.get('/summary', getFinanceSummary);
router.get('/', getFinances);
router.post('/', createFinance);
router.put('/:id', updateFinance);
router.delete('/:id', deleteFinance);

module.exports = router;
