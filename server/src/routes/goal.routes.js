import express from 'express';
import { getGoals, createGoal, updateGoal, deleteGoal, contributeToGoal } from '../controllers/goal.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(authMiddleware);

router.route('/').get(getGoals).post(createGoal);
router.route('/:id').patch(updateGoal).delete(deleteGoal);
router.post('/:id/contribute', contributeToGoal);

export default router;