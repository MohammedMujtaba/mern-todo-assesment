import { useState } from 'react';
import { Alert, Button, Paper, TextField, Typography } from '@mui/material';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';
import { validateAuthForm } from '../utils/validation';
import { colors } from '../theme';

const initialForm = { name: '', email: '', password: '' };

const AuthPage = () => {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState(initialForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
    if (fieldErrors[name]) setFieldErrors({ ...fieldErrors, [name]: '' });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const errors = validateAuthForm(form, isLogin);
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;

    setIsSubmitting(true);
    try {
      if (isLogin) {
        await login({ email: form.email, password: form.password });
      } else {
        await register(form);
      }
    } catch (err) {
      setError(getErrorMessage(err));
      setIsSubmitting(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setFieldErrors({});
  };

  const getFieldProps = (name) => ({
    name,
    value: form[name],
    onChange: handleChange,
    error: Boolean(fieldErrors[name]),
    helperText: fieldErrors[name],
  });

  return (
    <div className="flex min-h-screen items-center justify-center p-4" style={{ background: colors.beige }}>
      <Paper elevation={0} className="w-full max-w-sm p-8" sx={{ borderRadius: 6 }}>
        <div className="mb-6 flex flex-col items-center gap-2">
          <Logo />
          <Typography color="text.secondary">
            {isLogin ? 'Log in to see your tasks' : 'Create an account to get started'}
          </Typography>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          {error && <Alert severity="error">{error}</Alert>}

          {!isLogin && <TextField label="Name" {...getFieldProps('name')} />}
          <TextField type="email" label="Email" {...getFieldProps('email')} />
          <TextField type="password" label="Password" {...getFieldProps('password')} />

          <Button
            type="submit"
            variant="contained"
            color="secondary"
            size="large"
            disableElevation
            disabled={isSubmitting}
            sx={{ fontWeight: 600 }}
          >
            {isLogin ? 'Log in' : 'Sign up'}
          </Button>
        </form>

        <Typography variant="body2" color="text.secondary" className="mt-5 text-center">
          {isLogin ? "Don't have an account?" : 'Already have an account?'}
          <Button size="small" onClick={toggleMode}>
            {isLogin ? 'Sign up' : 'Log in'}
          </Button>
        </Typography>
      </Paper>
    </div>
  );
};

export default AuthPage;
