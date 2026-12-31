const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const validateAuthForm = ({ name, email, password }, isLogin) => {
  const errors = {};

  if (!isLogin) {
    if (!name.trim()) errors.name = 'Name is required';
    else if (name.trim().length > 50) errors.name = 'Name must be at most 50 characters';
  }

  if (!email.trim()) errors.email = 'Email is required';
  else if (!EMAIL_REGEX.test(email.trim())) errors.email = 'Please enter a valid email';

  if (!password) errors.password = 'Password is required';
  else if (!isLogin && password.length < 6) errors.password = 'Password must be at least 6 characters';

  return errors;
};

export const validateTaskTitle = (title) => {
  if (!title.trim()) return 'Please enter a task';
  if (title.trim().length > 200) return 'Task must be at most 200 characters';
  return '';
};
