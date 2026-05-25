"""
News scraper — primary source: Yahoo Finance RSS (per-ticker, ~15 articles each).
Fallback: yfinance.news property.
Results are cached in-memory for 5 minutes to avoid rate limiting.
"""
import time
import hashlib
from datetime import datetime, timezone

import feedparser
import requests
import yfinance as yf
from bs4 import BeautifulSoup

_CACHE: dict = {}
_CACHE_TTL = 300  # 5 minutes

_HEADERS = {
    'User-Agent': (
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) '
        'AppleWebKit/537.36 (KHTML, like Gecko) '
        'Chrome/124.0.0.0 Safari/537.36'
    ),
}

_ARTICLE_SELECTORS = [
    ('div', {'class': 'caas-body'}),
    ('article', {}),
    ('div', {'class': 'article-body'}),
    ('div', {'class': 'entry-content'}),
    ('div', {'itemprop': 'articleBody'}),
]


def _cache_get(key):
    entry = _CACHE.get(key)
    if entry and time.time() - entry['ts'] < _CACHE_TTL:
        return entry['data']
    return None


def _cache_set(key, data):
    _CACHE[key] = {'data': data, 'ts': time.time()}


def _ts(parsed_time) -> str:
    if parsed_time is None:
        return datetime.now(timezone.utc).isoformat()
    if isinstance(parsed_time, (int, float)):
        return datetime.fromtimestamp(parsed_time, tz=timezone.utc).isoformat()
    try:
        return datetime(*parsed_time[:6], tzinfo=timezone.utc).isoformat()
    except Exception:
        return datetime.now(timezone.utc).isoformat()


class NewsScraper:
    def __init__(self, ticker: str):
        self.ticker = ticker.upper()

    # ------------------------------------------------------------------
    # Source 1: Yahoo Finance RSS — ticker-specific, most reliable
    # ------------------------------------------------------------------

    def _yahoo_rss(self, limit=20) -> list:
        key = f'yrss:{self.ticker}'
        cached = _cache_get(key)
        if cached is not None:
            return cached

        url = (
            f'https://feeds.finance.yahoo.com/rss/2.0/headline'
            f'?s={self.ticker}&region=US&lang=en-US'
        )
        articles = []
        try:
            feed = feedparser.parse(url)
            for entry in feed.entries[:limit]:
                articles.append({
                    'title':        entry.get('title', '').strip(),
                    'url':          entry.get('link', ''),
                    'publisher':    entry.get('source', {}).get('title', 'Yahoo Finance'),
                    'published_at': _ts(entry.get('published_parsed')),
                    'thumbnail':    '',
                    'summary':      BeautifulSoup(
                                        entry.get('summary', ''), 'lxml'
                                    ).get_text()[:400],
                    'source':       'yahoo_rss',
                })
        except Exception as exc:
            print(f'[scraper] Yahoo RSS error {self.ticker}: {exc}')

        _cache_set(key, articles)
        return articles

    # ------------------------------------------------------------------
    # Source 2: yfinance.news — fallback
    # ------------------------------------------------------------------

    def _yfinance_news(self, limit=10) -> list:
        key = f'yfnews:{self.ticker}'
        cached = _cache_get(key)
        if cached is not None:
            return cached

        articles = []
        try:
            raw = yf.Ticker(self.ticker).news or []
            for item in raw[:limit]:
                content = {}
                if isinstance(item.get('content'), list) and item['content']:
                    content = item['content'][0]

                title = content.get('title') or item.get('title', '')
                url   = (
                    content.get('canonicalUrl', {}).get('url', '')
                    or item.get('link', '')
                )
                pub_ts = (
                    content.get('pubDate')
                    or item.get('pubDate')
                    or item.get('providerPublishTime')
                )
                thumb = ''
                if isinstance(item.get('thumbnail'), dict):
                    res = item['thumbnail'].get('resolutions', [])
                    if res:
                        thumb = res[0].get('url', '')

                if title and url:
                    articles.append({
                        'title':        title,
                        'url':          url,
                        'publisher':    content.get('provider', {}).get('displayName', '') or item.get('publisher', ''),
                        'published_at': _ts(pub_ts),
                        'thumbnail':    thumb,
                        'summary':      content.get('summary', ''),
                        'source':       'yfinance',
                    })
        except Exception as exc:
            print(f'[scraper] yfinance news error {self.ticker}: {exc}')

        _cache_set(key, articles)
        return articles

    # ------------------------------------------------------------------
    # Article full-text extraction
    # ------------------------------------------------------------------

    def get_article_content(self, url: str, max_chars=3000) -> str | None:
        try:
            resp = requests.get(url, headers=_HEADERS, timeout=10)
            resp.raise_for_status()
            soup = BeautifulSoup(resp.content, 'lxml')
            for tag, attrs in _ARTICLE_SELECTORS:
                el = soup.find(tag, attrs)
                if el:
                    text = el.get_text(' ', strip=True)
                    if len(text) > 200:
                        return text[:max_chars]
            paras = soup.find_all('p')
            text = ' '.join(p.get_text(strip=True) for p in paras[:15])
            return text[:max_chars] if len(text) > 100 else None
        except Exception as exc:
            print(f'[scraper] content error {url}: {exc}')
            return None

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    def get_news(self, limit=20) -> list:
        """Merge Yahoo RSS + yfinance, deduplicate by URL."""
        articles = self._yahoo_rss(limit) + self._yfinance_news(limit // 2)

        seen: set = set()
        unique = []
        for a in articles:
            key = hashlib.md5(a.get('url', '').encode()).hexdigest()
            if key not in seen and a.get('title'):
                seen.add(key)
                unique.append(a)

        return unique[:limit]
