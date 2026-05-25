import React, { useEffect, useState } from 'react';
import {
  Box, Container, Grid, Typography, Divider, Alert, Skeleton,
} from '@mui/material';
import CompanyCard, { CompanyCardSkeleton } from './CompanyCard';
import NewsItem from './NewsItem';
import { fetchCompanies, fetchNews } from '../api/client';

export default function Home() {
  const [companies,    setCompanies]    = useState([]);
  const [news,         setNews]         = useState([]);
  const [loadingCards, setLoadingCards] = useState(true);
  const [loadingNews,  setLoadingNews]  = useState(true);
  const [error,        setError]        = useState('');

  useEffect(() => {
    fetchCompanies()
      .then(setCompanies)
      .catch(() => setError('Cannot reach backend — start the Django server on port 8000.'))
      .finally(() => setLoadingCards(false));

    fetchNews('AAPL')
      .then(setNews)
      .catch(() => {})
      .finally(() => setLoadingNews(false));
  }, []);

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={800} gutterBottom>Market Overview</Typography>
        <Typography variant="body2" color="text.secondary">
          Live sentiment analysis across tracked companies — powered by VADER NLP.
        </Typography>
      </Box>

      {error && <Alert severity="warning" sx={{ mb: 3 }}>{error}</Alert>}

      <Grid container spacing={3}>
        {/* Company grid */}
        <Grid item xs={12} md={8}>
          <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: '0.1em' }}>
            Tracked Companies
          </Typography>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            {loadingCards
              ? Array.from({ length: 8 }).map((_, i) => (
                  <Grid item xs={12} sm={6} lg={4} key={i}><CompanyCardSkeleton /></Grid>
                ))
              : companies.map((co) => (
                  <Grid item xs={12} sm={6} lg={4} key={co.symbol}>
                    <CompanyCard company={co} />
                  </Grid>
                ))}
          </Grid>
        </Grid>

        {/* News sidebar */}
        <Grid item xs={12} md={4}>
          <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: '0.1em' }}>
            Latest News
          </Typography>
          <Box sx={{
            mt: 0.5, bgcolor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px',
            overflow: 'hidden', maxHeight: 640, overflowY: 'auto',
          }}>
            {loadingNews
              ? Array.from({ length: 6 }).map((_, i) => (
                  <Box key={i} sx={{ px: 2, py: 1.5 }}>
                    <Skeleton height={18} sx={{ mb: 0.5 }} />
                    <Skeleton height={14} width="65%" />
                  </Box>
                ))
              : news.length === 0
              ? <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>No news available.</Typography>
              : news.map((a, i) => (
                  <React.Fragment key={a.url || i}>
                    {i > 0 && <Divider sx={{ borderColor: '#1e293b' }} />}
                    <NewsItem article={a} />
                  </React.Fragment>
                ))}
          </Box>
        </Grid>
      </Grid>
    </Container>
  );
}
