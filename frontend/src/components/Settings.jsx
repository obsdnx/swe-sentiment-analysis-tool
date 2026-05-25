import React from 'react';
import { Container, Paper, Typography } from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';

export default function Settings() {
  return (
    <Container maxWidth="sm" sx={{ pt: 8, textAlign: 'center' }}>
      <Paper sx={{ p: 5 }}>
        <SettingsIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h5" fontWeight={700} gutterBottom>Settings</Typography>
        <Typography color="text.secondary">User preferences and account management coming soon.</Typography>
      </Paper>
    </Container>
  );
}
