import React from 'react';
import { Chip, Tooltip } from '@mui/material';
import TrendingUpIcon    from '@mui/icons-material/TrendingUp';
import TrendingDownIcon  from '@mui/icons-material/TrendingDown';
import TrendingFlatIcon  from '@mui/icons-material/TrendingFlat';

const CFG = {
  positive: { color: '#10b981', bg: 'rgba(16,185,129,0.12)', Icon: TrendingUpIcon,   label: 'Positive' },
  neutral:  { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', Icon: TrendingFlatIcon,  label: 'Neutral'  },
  negative: { color: '#f43f5e', bg: 'rgba(244,63,94,0.12)',  Icon: TrendingDownIcon,  label: 'Negative' },
};

export default function SentimentBadge({ label = 'neutral', score, size = 'small' }) {
  const { color, bg, Icon, label: display } = CFG[label] ?? CFG.neutral;
  const tip = score != null ? `Sentiment score: ${score}/100` : display;

  return (
    <Tooltip title={tip} arrow>
      <Chip
        size={size}
        icon={<Icon style={{ color, fontSize: 13 }} />}
        label={display}
        sx={{ bgcolor: bg, color, border: `1px solid ${color}33`, fontWeight: 700, fontSize: '0.68rem' }}
      />
    </Tooltip>
  );
}
