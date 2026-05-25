import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { Container, Box, Paper, Typography, TextField, Button, Alert, CircularProgress, Link } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { register } from '../api/client';

const FIELDS = [
  { label: 'First Name', name: 'first_name' },
  { label: 'Last Name',  name: 'last_name' },
  { label: 'Username',   name: 'username' },
  { label: 'Email',      name: 'email',     type: 'email' },
  { label: 'Password',   name: 'password',  type: 'password' },
  { label: 'Confirm Password', name: 'password2', type: 'password' },
];

export default function Register() {
  const navigate = useNavigate();
  const [form,    setForm]    = useState({ first_name: '', last_name: '', username: '', email: '', password: '', password2: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.password2) { setError('Passwords do not match.'); return; }
    setLoading(true);
    try {
      const data = await register(form);
      localStorage.setItem('access_token',  data.tokens.access);
      localStorage.setItem('refresh_token', data.tokens.refresh);
      navigate('/');
    } catch (err) {
      setError(err.response?.data ? JSON.stringify(err.response.data) : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="xs" sx={{ pt: 8, pb: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
          <TrendingUpIcon sx={{ color: 'primary.main', fontSize: 40, mb: 1 }} />
          <Typography variant="h5" fontWeight={700}>Create an account</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Already have one?{' '}<Link component={RouterLink} to="/login" color="primary">Sign in</Link>
          </Typography>
        </Box>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {FIELDS.map(({ label, name, type = 'text' }) => (
            <TextField
              key={name} label={label} name={name} type={type}
              value={form[name]}
              onChange={e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))}
              required fullWidth
              sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#334155' } } }}
            />
          ))}
          <Button type="submit" variant="contained" fullWidth size="large" disabled={loading} sx={{ mt: 1 }}>
            {loading ? <CircularProgress size={22} color="inherit" /> : 'Create Account'}
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}
