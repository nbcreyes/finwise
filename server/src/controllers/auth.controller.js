import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';
import { config } from '../config/env.js';

const signToken = (id) =>
  jwt.sign({ id }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });

export const register = catchAsync(async (req, res, next) => {
  try {
    const { name, email, password, currency } = req.body;

    console.log('Register attempt:', { name, email, currency });

    if (!name || !email || !password) {
      return next(new AppError('Name, email and password are required.', 400));
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return next(new AppError('Email is already registered.', 400));
    }

    const user = await User.create({ name, email, password, currency });
    console.log('User created:', user._id);

    const token = signToken(user._id);
    res.status(201).json({ status: 'success', token, data: { user } });
  } catch (err) {
    console.error('Register error:', err);
    return next(new AppError(err.message, 500));
  }
});

export const login = catchAsync(async (req, res, next) => {
  try {
    const { email, password } = req.body;

    console.log('Login attempt:', { email });

    if (!email || !password) {
      return next(new AppError('Please provide email and password.', 400));
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.correctPassword(password))) {
      return next(new AppError('Incorrect email or password.', 401));
    }

    const token = signToken(user._id);
    res.status(200).json({ status: 'success', token, data: { user } });
  } catch (err) {
    console.error('Login error:', err);
    return next(new AppError(err.message, 500));
  }
});

export const getMe = catchAsync(async (req, res, next) => {
  try {
    res.status(200).json({ status: 'success', data: { user: req.user } });
  } catch (err) {
    console.error('GetMe error:', err);
    return next(new AppError(err.message, 500));
  }
});

export const updatePreferences = catchAsync(async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        preferences: req.body.preferences,
        thresholds: req.body.thresholds,
        currency: req.body.currency,
      },
      { new: true, runValidators: true }
    );
    res.status(200).json({ status: 'success', data: { user } });
  } catch (err) {
    console.error('UpdatePreferences error:', err);
    return next(new AppError(err.message, 500));
  }
});

export const changePassword = catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user || !(await user.correctPassword(currentPassword))) {
    return next(new AppError('Current password is incorrect.', 401));
  }

  if (!newPassword || newPassword.length < 8) {
    return next(new AppError('New password must be at least 8 characters.', 400));
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({ status: 'success', message: 'Password changed successfully.' });
});