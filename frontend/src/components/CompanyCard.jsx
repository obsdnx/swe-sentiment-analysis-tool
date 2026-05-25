import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Chip, Skeleton } from '@mui/material';
import ArrowDropUpIcon   from '@mui/icons-material/ArrowDropUp';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import Sparkline       from './Sparkline';
import SentimentBadge  from './SentimentBadge';

export function CompanyCardSkeleton() {
  return (
    <Box sx={card}>
      <Skeleton variant="text" width="55%" height={22} />
      <Skeleton variant="text" width="35%" height={16} sx={{ mb: 1 }} />
      <Skeleton variant="rectangular" height={44} sx={{ borderRadius: 1, mb: 1.5 }} />
      <Skeleton variant="text" width="45%" height={28} />
    </Box>
  );
}

export default function CompanyCard({ company }) {
  const navigate = useNavigate();
  const { symbol, name, sector, price, change_pct, sparkline, overall_sentiment } = company;
  const up = (change_pct ?? 0) >= 0;

  return (
    <Box
      onClick={() => navigate(`/company/${symbol}`)}
      sx={{
        ...card,
        cursor: 'pointer',
        transition: 'transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease',
        '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 8px 24px rgba(59,130,246,0.1)', borderColor: '#334155' },
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
        <Box>
          <Typography variant="body2" fontWeight={700} sx={{ letterSpacing: '0.04em' }}>{symbol}</Typography>
          <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block', maxWidth: 140 }}>{name}</Typography>
        </Box>
        <Chip label={sector} size="small" sx={{ fontSize: '0.6rem', bgcolor: '#1e293b', color: 'text.secondary', border: '1px solid #334155', maxWidth: 120 }} />
      </Box>

      {/* Sparkline */}
      <Box sx={{ my: 1 }}>
        <Sparkline data={sparkline} positive={up} width={160} height={44} />
      </Box>

      {/* Price + change */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 'auto' }}>
        <Typography variant="h6" fontWeight={700}>
          {price != null ? `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—'}
        </Typography>

        {change_pct != null && (
          <Box sx={{
            display: 'flex', alignItems: 'center', px: 0.75, borderRadius: '6px',
            bgcolor: up ? 'rgba(16,185,129,0.12)' : 'rgba(244,63,94,0.12)',
            color:   up ? '#10b981' : '#f43f5e',
          }}>
            {up ? <ArrowDropUpIcon sx={{ fontSize: 18 }} /> : <ArrowDropDownIcon sx={{ fontSize: 18 }} />}
            <Typography variant="caption" fontWeight={700}>{Math.abs(change_pct).toFixed(2)}%</Typography>
          </Box>
        )}
      </Box>

      {/* Sentiment badge */}
      {overall_sentiment && (
        <Box sx={{ mt: 1 }}>
          <SentimentBadge label={overall_sentiment.label} score={overall_sentiment.score} />
        </Box>
      )}
    </Box>
  );
}

const card = {
  p: 2,
  bgcolor: '#0f172a',
  border: '1px solid #1e293b',
  borderRadius: '12px',
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
};
