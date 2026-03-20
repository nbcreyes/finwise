import express from 'express';
import { getRules, createRule, updateRule, deleteRule, toggleRule } from '../controllers/rule.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(authMiddleware);

router.route('/').get(getRules).post(createRule);
router.route('/:id').patch(updateRule).delete(deleteRule);
router.patch('/:id/toggle', toggleRule);

export default router;