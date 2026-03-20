import express from 'express';
import { getDashboard, getRates } from '../controllers/dashboard.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(authMiddleware);
router.get('/', getDashboard);
router.get('/rates', getRates);

export default router;