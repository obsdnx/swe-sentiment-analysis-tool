import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  AppBar, Toolbar, Typography, InputBase, Box,
  Button, IconButton, alpha,
} from '@mui/material';
import SearchIcon        from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import TrendingUpIcon    from '@mui/icons-material/TrendingUp';
import omegaLogo         from '../assets/omega-logo.png';
import { searchCompanies } from '../api/client';

export default function Navbar() {
  const navigate = useNavigate();
  const [query,   setQuery]   = useState('');
  const [results, setResults] = useState([]);
  const [open,    setOpen]    = useState(false);

  const handleInput = async (e) => {
    const v = e.target.value;
    setQuery(v);
    if (v.length < 1) { setResults([]); setOpen(false); return; }
    try {
      const data = await searchCompanies(v);
      setResults(data);
      setOpen(data.length > 0);
    } catch { /* network error — silent */ }
  };

  const pick = (symbol) => {
    setQuery(''); setResults([]); setOpen(false);
    navigate(`/company/${symbol}`);
  };

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{ bgcolor: alpha('#070d1b', 0.88), backdropFilter: 'blur(14px)', borderBottom: '1px solid #1e293b' }}
    >
      <Toolbar sx={{ gap: 2, minHeight: '64px !important' }}>
        {/* Logo */}
        <Box component={NavLink} to="/" sx={{ display: 'flex', alignItems: 'center', gap: 1, textDecoration: 'none' }}>
          <img src={omegaLogo} alt="OMEGA" style={{ height: 28 }} />
        </Box>

        {/* Nav links */}
        <Box sx={{ display: 'flex', gap: 0.5, ml: 1 }}>
          {[['Home', '/'], ['Dashboard', '/dashboard']].map(([label, to]) => (
            <Button
              key={to}
              component={NavLink}
              to={to}
              end={to === '/'}
              sx={{
                color: 'text.secondary', fontSize: '0.875rem',
                '&.active':  { color: 'text.primary' },
                '&:hover':   { color: 'text.primary', bgcolor: 'transparent' },
              }}
            >
              {label}
            </Button>
          ))}
        </Box>

        {/* Search */}
        <Box sx={{ flex: 1, maxWidth: 420, mx: 'auto', position: 'relative' }}>
          <Box sx={{
            display: 'flex', alignItems: 'center',
            bgcolor: '#1e293b', borderRadius: '8px', px: 1.5,
            border: '1px solid #334155',
            '&:focus-within': { borderColor: 'primary.main' },
          }}>
            <SearchIcon sx={{ color: 'text.secondary', fontSize: 18, mr: 1 }} />
            <InputBase
              placeholder="Search companies…"
              value={query}
              onChange={handleInput}
              onBlur={() => setTimeout(() => setOpen(false), 160)}
              onFocus={() => results.length > 0 && setOpen(true)}
              sx={{ flex: 1, fontSize: '0.875rem', color: 'text.primary' }}
            />
          </Box>

          {open && (
            <Box sx={{
              position: 'absolute', top: '110%', left: 0, right: 0,
              bgcolor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px',
              zIndex: 1400, boxShadow: '0 8px 32px rgba(0,0,0,0.5)', overflow: 'hidden',
            }}>
              {results.map((r) => (
                <Box
                  key={r.symbol}
                  onClick={() => pick(r.symbol)}
                  sx={{
                    px: 2, py: 1.5, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 1.5,
                    '&:hover': { bgcolor: '#1e293b' },
                  }}
                >
                  <Typography variant="body2" fontWeight={700} sx={{ minWidth: 56, fontFamily: 'monospace' }}>{r.symbol}</Typography>
                  <Typography variant="body2" color="text.secondary">{r.name}</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto' }}>{r.sector}</Typography>
                </Box>
              ))}
            </Box>
          )}
        </Box>

        {/* Right */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 'auto' }}>
          <IconButton size="small" sx={{ color: 'text.secondary' }}>
            <NotificationsNoneIcon />
          </IconButton>
          <Button component={NavLink} to="/login"    variant="outlined" size="small" sx={{ borderColor: '#334155', color: 'text.secondary' }}>Login</Button>
          <Button component={NavLink} to="/register" variant="contained" size="small">Sign Up</Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
