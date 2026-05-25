import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { Container, Box, Paper, Typography, TextField, Button, Alert, CircularProgress, Link } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { login } from '../api/client';

export default function Login() {
  const navigate = useNavigate();
  const [form,    setForm]    = useState({ username: '', password: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const data = await login(form.username, form.password);
      localStorage.setItem('access_token',  data.access);
      localStorage.setItem('refresh_token', data.refresh);
      navigate('/');
    } catch {
      setError('Invalid username or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="xs" sx={{ pt: 10 }}>
      <Paper sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
          <TrendingUpIcon sx={{ color: 'primary.main', fontSize: 40, mb: 1 }} />
          <Typography variant="h5" fontWeight={700}>Sign in to OMEGA</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            No account?{' '}<Link component={RouterLink} to="/register" color="primary">Sign up</Link>
          </Typography>
        </Box>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {[['Username', 'username', 'text'], ['Password', 'password', 'password']].map(([label, name, type]) => (
            <TextField
              key={name} label={label} name={name} type={type}
              value={form[name]}
              onChange={e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))}
              required fullWidth autoFocus={name === 'username'}
              sx={inputSx}
            />
          ))}
          <Button type="submit" variant="contained" fullWidth size="large" disabled={loading} sx={{ mt: 1 }}>
            {loading ? <CircularProgress size={22} color="inherit" /> : 'Sign In'}
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}

const inputSx = {
  '& .MuiOutlinedInput-root': {
    '& fieldset': { borderColor: '#334155' },
    '&:hover fieldset': { borderColor: '#475569' },
  },
};
