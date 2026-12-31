import { useState } from 'react';
import { Alert, Button, Paper, TextField, Typography } from '@mui/material';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';
import { colors } from '../theme';

const initialForm = { name: '', email: '', password: '' };

const AuthPage = () => {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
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
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4" style={{ background: colors.beige }}>
      <Paper elevation={0} className="w-full max-w-sm p-8" sx={{ borderRadius: 6 }}>
        <div className="mb-6 flex flex-col items-center gap-2">
          <Logo />
          <Typography color="text.secondary">
            {isLogin ? 'Log in to see your tasks' : 'Create an account to get started'}
          </Typography>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && <Alert severity="error">{error}</Alert>}

          {!isLogin && (
            <TextField name="name" label="Name" value={form.name} onChange={handleChange} required />
          )}
          <TextField
            type="email"
            name="email"
            label="Email"
            value={form.email}
            onChange={handleChange}
            required
          />
          <TextField
            type="password"
            name="password"
            label="Password"
            value={form.password}
            onChange={handleChange}
            required
            slotProps={{ htmlInput: { minLength: 6 } }}
          />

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
