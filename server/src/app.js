import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { config } from './config/env.js';
import connectDB from './config/db.js';
import errorMiddleware from './middleware/error.middleware.js';

import authRoutes from './routes/auth.routes.js';
import accountRoutes from './routes/account.routes.js';
import transactionRoutes from './routes/transaction.routes.js';
import budgetRoutes from './routes/budget.routes.js';
import goalRoutes from './routes/goal.routes.js';
import ruleRoutes from './routes/rule.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import cron from 'node-cron';
import recurringService from './services/recurring.service.js';

connectDB();

cron.schedule('0 0 * * *', () => {
  recurringService.processRecurringTransactions().catch((err) => {
    console.error('[Recurring] Error:', err.message);
  });
});

const app = express();

// Security
app.use(helmet());
app.use(cors({ origin: config.clientUrl, credentials: true }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200, message: 'Too many requests. Please try again later.' }));

// Logging
if (config.nodeEnv === 'development') app.use(morgan('dev'));

// Body parsing
app.use(express.json({ limit: '10kb' }));

// Health check
app.get('/api/health', (req, res) => res.status(200).json({ status: 'ok', env: config.nodeEnv }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/rules', ruleRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notifications', notificationRoutes);

// 404
app.use((req, res) => res.status(404).json({ status: 'fail', message: `Route ${req.originalUrl} not found.` }));

// Global error handler
app.use(errorMiddleware);

app.listen(config.port, () => {
  console.log(`Server running on port ${config.port} in ${config.nodeEnv} mode`);
});

export default app;