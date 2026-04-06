const { Router } = require('express');
const { protect, requireRole } = require('../middleware/auth');
const {
  getStats,
  getMonthlyStats,
  getRecentTransactions,
  getTransactions,
  getInsights,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} = require('../controllers/dashboardController');

const router = Router();

// All dashboard routes require authentication
router.use(protect);

router.get('/stats', getStats);
router.get('/monthly-stats', getMonthlyStats);
router.get('/recent-transactions', getRecentTransactions);
router.get('/transactions', getTransactions);
router.get('/insights', getInsights);

// Admin-only mutation routes
router.post('/transactions', requireRole('admin'), createTransaction);
router.put('/transactions/:id', requireRole('admin'), updateTransaction);
router.delete('/transactions/:id', requireRole('admin'), deleteTransaction);

module.exports = router;
