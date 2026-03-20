import Notification from '../models/Notification.js';
import catchAsync from '../utils/catchAsync.js';

export const getNotifications = catchAsync(async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50);

  const unreadCount = await Notification.countDocuments({
    user: req.user._id,
    isRead: false,
  });

  res.status(200).json({
    status: 'success',
    data: { notifications, unreadCount },
  });
});

export const markAllRead = catchAsync(async (req, res) => {
  await Notification.updateMany(
    { user: req.user._id, isRead: false },
    { isRead: true }
  );
  res.status(200).json({ status: 'success' });
});

export const markRead = catchAsync(async (req, res) => {
  await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { isRead: true }
  );
  res.status(200).json({ status: 'success' });
});

export const deleteNotification = catchAsync(async (req, res) => {
  await Notification.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  res.status(204).json({ status: 'success', data: null });
});

export const createNotification = async (userId, { type, title, message, severity = 'info', data = null }) => {
  return Notification.create({ user: userId, type, title, message, severity, data });
};