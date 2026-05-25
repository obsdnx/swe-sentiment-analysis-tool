import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import theme from './theme';
import Layout   from './components/Layout';
import Home     from './components/Home';
import Company  from './components/Company';
import Dashboard from './components/Dashboard';
import Login    from './components/Login';
import Register from './components/Register';
import Settings from './components/Settings';

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index           element={<Home />} />
          <Route path="company/:symbol" element={<Company />} />
          <Route path="dashboard"       element={<Dashboard />} />
          <Route path="login"           element={<Login />} />
          <Route path="register"        element={<Register />} />
          <Route path="settings"        element={<Settings />} />
        </Route>
      </Routes>
    </ThemeProvider>
  );
}
