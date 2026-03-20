import express from 'express';
import { getAccounts, createAccount, updateAccount, deleteAccount, updateBalance } from '../controllers/account.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(authMiddleware);

router.route('/').get(getAccounts).post(createAccount);
router.route('/:id').patch(updateAccount).delete(deleteAccount);
router.patch('/:id/balance', updateBalance);

export default router;