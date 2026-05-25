import React, { useEffect, useState } from 'react';
import {
  Container, Typography, Grid, Paper, Box, Skeleton,
  Table, TableBody, TableCell, TableHead, TableRow, Chip,
} from '@mui/material';
import ArrowDropUpIcon   from '@mui/icons-material/ArrowDropUp';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { useNavigate } from 'react-router-dom';
import { fetchCompanies } from '../api/client';
import Sparkline from './Sparkline';

export default function Dashboard() {
  const [companies, setCompanies] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCompanies().then(setCompanies).finally(() => setLoading(false));
  }, []);

  const sorted  = [...companies].filter(c => c.change_pct != null);
  const gainers = [...sorted].sort((a, b) => b.change_pct - a.change_pct).slice(0, 3);
  const losers  = [...sorted].sort((a, b) => a.change_pct - b.change_pct).slice(0, 3);

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={800} gutterBottom>Dashboard</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>Portfolio overview and market movers.</Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}><MoverPanel title="Top Gainers" items={gainers} loading={loading} navigate={navigate} positive /></Grid>
        <Grid item xs={12} md={6}><MoverPanel title="Top Losers"  items={losers}  loading={loading} navigate={navigate} /></Grid>
      </Grid>

      <Paper>
        <Typography variant="h6" fontWeight={700} sx={{ p: 2 }}>All Companies</Typography>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ '& th': { color: 'text.secondary', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.06em', borderColor: '#1e293b' } }}>
              <TableCell>SYMBOL</TableCell>
              <TableCell>NAME</TableCell>
              <TableCell>SECTOR</TableCell>
              <TableCell align="right">PRICE</TableCell>
              <TableCell align="right">CHANGE</TableCell>
              <TableCell>TREND (20D)</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 6 }).map((__, j) => (
                      <TableCell key={j} sx={{ borderColor: '#1e293b' }}><Skeleton /></TableCell>
                    ))}
                  </TableRow>
                ))
              : companies.map((co) => {
                  const up = (co.change_pct ?? 0) >= 0;
                  return (
                    <TableRow
                      key={co.symbol} hover
                      onClick={() => navigate(`/company/${co.symbol}`)}
                      sx={{ cursor: 'pointer', '& td': { borderColor: '#1e293b' } }}
                    >
                      <TableCell><Typography variant="body2" fontWeight={700} fontFamily="monospace">{co.symbol}</Typography></TableCell>
                      <TableCell><Typography variant="body2">{co.name}</Typography></TableCell>
                      <TableCell>
                        <Chip label={co.sector} size="small" sx={{ bgcolor: '#1e293b', color: 'text.secondary', fontSize: '0.65rem' }} />
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" fontWeight={600}>
                          {co.price != null ? `$${co.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '—'}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        {co.change_pct != null && (
                          <Box sx={{ display: 'inline-flex', alignItems: 'center', color: up ? '#10b981' : '#f43f5e' }}>
                            {up ? <ArrowDropUpIcon sx={{ fontSize: 16 }} /> : <ArrowDropDownIcon sx={{ fontSize: 16 }} />}
                            <Typography variant="body2" fontWeight={600}>{Math.abs(co.change_pct).toFixed(2)}%</Typography>
                          </Box>
                        )}
                      </TableCell>
                      <TableCell><Sparkline data={co.sparkline} positive={up} width={80} height={28} /></TableCell>
                    </TableRow>
                  );
                })}
          </TableBody>
        </Table>
      </Paper>
    </Container>
  );
}

function MoverPanel({ title, items, loading, navigate, positive = false }) {
  const color = positive ? '#10b981' : '#f43f5e';
  return (
    <Paper sx={{ p: 2.5 }}>
      <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2, color }}>{title}</Typography>
      {loading
        ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} height={52} sx={{ mb: 0.5 }} />)
        : items.map((co) => (
            <Box
              key={co.symbol}
              onClick={() => navigate(`/company/${co.symbol}`)}
              sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1, px: 1.5, mb: 0.5, borderRadius: '8px', cursor: 'pointer', '&:hover': { bgcolor: '#1e293b' } }}
            >
              <Box>
                <Typography variant="body2" fontWeight={700}>{co.symbol}</Typography>
                <Typography variant="caption" color="text.secondary">{co.name}</Typography>
              </Box>
              <Box sx={{ textAlign: 'right' }}>
                <Typography variant="body2" fontWeight={600}>${co.price?.toFixed(2) ?? '—'}</Typography>
                <Typography variant="caption" sx={{ color }}>
                  {co.change_pct != null ? `${co.change_pct >= 0 ? '+' : ''}${co.change_pct.toFixed(2)}%` : '—'}
                </Typography>
              </Box>
            </Box>
          ))}
    </Paper>
  );
}
