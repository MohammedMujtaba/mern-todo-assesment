import jwt from 'jsonwebtoken';
import User from './user.model.js';
import ApiError from '../../utils/ApiError.js';

export const TOKEN_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

export const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: TOKEN_MAX_AGE / 1000 });

const toUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
});

export const registerUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) throw new ApiError(409, 'Email is already registered');

  const user = await User.create({ name, email, password });
  return toUserResponse(user);
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  return toUserResponse(user);
};

export const getUserFromToken = async (token) => {
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new ApiError(401, 'Session expired, please log in again');
  }

  const user = await User.findById(payload.id);
  if (!user) throw new ApiError(401, 'User not found');

  return toUserResponse(user);
};
