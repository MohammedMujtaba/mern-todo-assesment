import catchAsync from '../../utils/catchAsync.js';
import { registerUser, loginUser, generateToken, TOKEN_MAX_AGE } from './auth.service.js';

const isProduction = process.env.NODE_ENV === 'production';

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
};

const sendAuthResponse = (res, statusCode, user) => {
  res
    .cookie('token', generateToken(user.id), { ...cookieOptions, maxAge: TOKEN_MAX_AGE })
    .status(statusCode)
    .json({ user });
};

export const register = catchAsync(async (req, res) => {
  const user = await registerUser(req.body);
  sendAuthResponse(res, 201, user);
});

export const login = catchAsync(async (req, res) => {
  const user = await loginUser(req.body);
  sendAuthResponse(res, 200, user);
});

export const logout = (req, res) => {
  res.clearCookie('token', cookieOptions).json({ message: 'Logged out' });
};

export const getMe = (req, res) => {
  res.json({ user: req.user });
};
