import ApiError from '../utils/ApiError.js';
import catchAsync from '../utils/catchAsync.js';
import { getUserFromToken } from '../modules/auth/auth.service.js';

export const authenticate = catchAsync(async (req, res, next) => {
  const { token } = req.cookies;

  if (!token) throw new ApiError(401, 'Please log in to continue');

  req.user = await getUserFromToken(token);
  next();
});
