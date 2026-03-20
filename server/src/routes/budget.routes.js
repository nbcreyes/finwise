import express from 'express';
import { getBudgets, createBudget, updateBudget, deleteBudget } from '../controllers/budget.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(authMiddleware);

router.route('/').get(getBudgets).post(createBudget);
router.route('/:id').patch(updateBudget).delete(deleteBudget);

export default router;