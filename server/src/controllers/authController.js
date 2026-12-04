const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { env } = require('../config/env');
const { ROLES } = require('../constants/enums');
const { AppError, asyncHandler } = require('../middleware/errorMiddleware');

function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

function sanitizeUser(userDoc) {
  return {
    _id: userDoc._id,
    name: userDoc.name,
    email: userDoc.email,
    role: userDoc.role,
    studentId: userDoc.studentId || null,
    departmentId: userDoc.departmentId || null,
    hostelOrBlock: userDoc.hostelOrBlock || null,
    createdAt: userDoc.createdAt,
  };
}

const register = asyncHandler(async (req, res) => {
  const { name, email, password, studentId, hostelOrBlock } = req.body;

  if (!name || !email || !password) {
    throw new AppError('Name, email, and password are required', 400);
  }
  if (typeof password !== 'string' || password.length < 6) {
    throw new AppError('Password must be at least 6 characters long', 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail }).lean();
  if (existing) {
    throw new AppError('An account with this email already exists', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    passwordHash,
    role: ROLES.STUDENT,
    studentId: studentId ? String(studentId).trim() : undefined,
    hostelOrBlock: hostelOrBlock ? String(hostelOrBlock).trim() : undefined,
  });

  const token = signToken(user);
  res.status(201).json({
    token,
    user: sanitizeUser(user),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    throw new AppError('Email and password are required', 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isMatch = await bcrypt.compare(String(password), user.passwordHash);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = signToken(user);
  res.status(200).json({
    token,
    user: sanitizeUser(user),
  });
});

const DEMO_ACCOUNTS = {
  [ROLES.STUDENT]: 'student@campus.edu',
  [ROLES.AUTHORITY]: 'authority@campus.edu',
};

const demoLogin = asyncHandler(async (req, res) => {
  const requestedRole = String(req.body?.role || '').toUpperCase();
  const targetEmail = DEMO_ACCOUNTS[requestedRole];

  if (!targetEmail) {
    throw new AppError('Demo role must be STUDENT or AUTHORITY', 400);
  }

  const user = await User.findOne({ email: targetEmail });
  if (!user) {
    throw new AppError(
      'Demo account not found in database. Run `npm run seed` inside server/ first.',
      404
    );
  }

  const token = signToken(user);
  res.status(200).json({
    token,
    user: sanitizeUser(user),
  });
});

const getMe = asyncHandler(async (req, res) => {
  const unreadNotifications = await Notification.countDocuments({
    userId: req.user._id,
    isRead: false,
  });

  res.status(200).json({
    user: sanitizeUser(req.user),
    unreadNotifications,
  });
});

module.exports = {
  register,
  login,
  demoLogin,
  getMe,
};
