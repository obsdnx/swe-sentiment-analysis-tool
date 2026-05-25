import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Container, Typography, Grid, Paper, Divider,
  Chip, CircularProgress, Alert, Button, LinearProgress,
} from '@mui/material';
import ArrowBackIcon     from '@mui/icons-material/ArrowBack';
import ArrowDropUpIcon   from '@mui/icons-material/ArrowDropUp';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import {
  ResponsiveContainer, AreaChart, Area,
  XAxis, YAxis, Tooltip as ReTip, CartesianGrid,
} from 'recharts';
import { fetchCompany, fetchHistory } from '../api/client';
import NewsItem       from './NewsItem';
import SentimentBadge from './SentimentBadge';

const PERIODS = ['1mo', '3mo', '6mo', '1y'];

export default function Company() {
  const { symbol } = useParams();
  const navigate   = useNavigate();

  const [detail,  setDetail]  = useState(null);
  const [history, setHistory] = useState([]);
  const [period,  setPeriod]  = useState('1mo');
  const [loading, setLoading] = useState(true);
  const [histLoading, setHistLoading] = useState(false);
  const [error,   setError]   = useState('');

  useEffect(() => {
    setLoading(true);
    fetchCompany(symbol)
      .then(setDetail)
      .catch(() => setError('Failed to load company data.'))
      .finally(() => setLoading(false));
  }, [symbol]);

  useEffect(() => {
    setHistLoading(true);
    fetchHistory(symbol, period)
      .then(setHistory)
      .catch(() => {})
      .finally(() => setHistLoading(false));
  }, [symbol, period]);

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 12 }}>
      <CircularProgress />
    </Box>
  );

  if (error) return (
    <Container sx={{ mt: 4 }}><Alert severity="error">{error}</Alert></Container>
  );

  if (!detail) return null;

  const up   = (detail.change_pct ?? 0) >= 0;
  const sent = detail.overall_sentiment;

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mb: 3, color: 'text.secondary' }}>
        Back
      </Button>

      {/* Company header */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 3, flexWrap: 'wrap', mb: 4 }}>
        <Box sx={{ flex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1, flexWrap: 'wrap' }}>
            <Typography variant="h4" fontWeight={800}>{detail.name}</Typography>
            <Chip label={detail.symbol} size="small" sx={{ bgcolor: '#1e293b', fontWeight: 700, fontFamily: 'monospace' }} />
            <Chip label={detail.sector} size="small" sx={{ bgcolor: '#1e293b', color: 'text.secondary' }} />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="h5" fontWeight={700}>
              {detail.price != null ? `$${detail.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '—'}
            </Typography>
            {detail.change_pct != null && (
              <Box sx={{
                display: 'flex', alignItems: 'center', px: 1, borderRadius: '6px',
                bgcolor: up ? 'rgba(16,185,129,0.1)' : 'rgba(244,63,94,0.1)',
                color:   up ? '#10b981' : '#f43f5e',
              }}>
                {up ? <ArrowDropUpIcon /> : <ArrowDropDownIcon />}
                <Typography fontWeight={700}>{Math.abs(detail.change_pct).toFixed(2)}%</Typography>
              </Box>
            )}
            {sent && <SentimentBadge label={sent.label} score={sent.score} size="medium" />}
          </Box>
        </Box>

        {/* Sentiment meter */}
        {sent && (
          <Paper sx={{ p: 2.5, minWidth: 240 }}>
            <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ letterSpacing: '0.08em' }}>
              OVERALL SENTIMENT
            </Typography>
            <Box sx={{ mt: 1.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                <Typography variant="caption" color="text.secondary">Bearish</Typography>
                <Typography variant="body2" fontWeight={700}>{sent.score}/100</Typography>
                <Typography variant="caption" color="text.secondary">Bullish</Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={sent.score}
                sx={{
                  height: 8, borderRadius: 4, bgcolor: '#1e293b',
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 4,
                    bgcolor: sent.score > 60 ? '#10b981' : sent.score < 40 ? '#f43f5e' : '#f59e0b',
                  },
                }}
              />
            </Box>
          </Paper>
        )}
      </Box>

      <Grid container spacing={3}>
        {/* Price chart */}
        <Grid item xs={12} lg={8}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
              <Typography variant="h6" fontWeight={700}>Price History</Typography>
              <Box sx={{ display: 'flex', gap: 0.75 }}>
                {PERIODS.map((p) => (
                  <Chip
                    key={p} label={p} size="small" onClick={() => setPeriod(p)}
                    sx={{
                      cursor: 'pointer',
                      bgcolor: period === p ? 'primary.main' : '#1e293b',
                      color:   period === p ? '#fff' : 'text.secondary',
                      fontWeight: 600,
                    }}
                  />
                ))}
              </Box>
            </Box>
            {histLoading
              ? <Box sx={{ display: 'flex', justifyContent: 'center', height: 300, alignItems: 'center' }}><CircularProgress size={32} /></Box>
              : (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={history}>
                  <defs>
                    <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={v => v.slice(5)} interval="preserveStartEnd" />
                  <YAxis tick={{ fill: '#64748b', fontSize: 11 }} domain={['auto', 'auto']} tickFormatter={v => `$${v}`} width={62} />
                  <ReTip
                    contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8 }}
                    labelStyle={{ color: '#94a3b8' }}
                    itemStyle={{ color: '#3b82f6' }}
                    formatter={v => [`$${v}`, 'Close']}
                  />
                  <Area type="monotone" dataKey="close" stroke="#3b82f6" strokeWidth={2} fill="url(#priceGrad)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </Paper>
        </Grid>

        {/* News feed */}
        <Grid item xs={12} lg={4}>
          <Paper sx={{ overflow: 'hidden' }}>
            <Typography variant="h6" fontWeight={700} sx={{ p: 2, pb: 1.5 }}>Recent News</Typography>
            <Divider sx={{ borderColor: '#1e293b' }} />
            <Box sx={{ maxHeight: 400, overflowY: 'auto' }}>
              {(detail.articles ?? []).length === 0
                ? <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>No articles found.</Typography>
                : detail.articles.map((a, i) => (
                    <React.Fragment key={a.url || i}>
                      {i > 0 && <Divider sx={{ borderColor: '#1e293b' }} />}
                      <NewsItem article={a} />
                    </React.Fragment>
                  ))}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}
