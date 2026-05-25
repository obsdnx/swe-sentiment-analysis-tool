import React from 'react';
import { Box, Typography, Link } from '@mui/material';
import { formatDistanceToNow } from 'date-fns';
import SentimentBadge from './SentimentBadge';

export default function NewsItem({ article }) {
  const { title, url, publisher, published_at, summary, sentiment } = article;

  let timeAgo = '';
  try { timeAgo = formatDistanceToNow(new Date(published_at), { addSuffix: true }); } catch { /* bad date */ }

  const borderColor =
    sentiment?.label === 'positive' ? '#10b981' :
    sentiment?.label === 'negative' ? '#f43f5e' : '#f59e0b';

  return (
    <Box sx={{ px: 2, py: 1.5, borderLeft: `3px solid ${borderColor}`, transition: 'background 0.12s', '&:hover': { bgcolor: '#1e293b' } }}>
      <Link
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        underline="none"
        sx={{ color: 'text.primary', '&:hover': { color: 'primary.main' } }}
      >
        <Typography
          variant="body2"
          fontWeight={500}
          sx={{ mb: 0.5, lineHeight: 1.45, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
        >
          {title}
        </Typography>
      </Link>

      {summary && (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', mb: 0.75 }}
        >
          {summary}
        </Typography>
      )}

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
        {sentiment && <SentimentBadge label={sentiment.label} score={sentiment.score} />}
        {publisher && <Typography variant="caption" color="text.secondary" fontWeight={500}>{publisher}</Typography>}
        {timeAgo    && <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto' }}>{timeAgo}</Typography>}
      </Box>
    </Box>
  );
}
