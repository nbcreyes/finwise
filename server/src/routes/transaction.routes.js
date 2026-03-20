import express from 'express';
import { getTransactions, createTransaction, updateTransaction, deleteTransaction, getCategories } from '../controllers/transaction.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(authMiddleware);

router.get('/categories', getCategories);
router.route('/').get(getTransactions).post(createTransaction);
router.route('/:id').patch(updateTransaction).delete(deleteTransaction);

export default router;