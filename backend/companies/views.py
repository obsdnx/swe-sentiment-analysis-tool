import time

import yfinance as yf
from rest_framework.response import Response
from rest_framework.views import APIView

from .scraper import NewsScraper
from sentiment import analyzer as sa

TRACKED = {
    'AAPL':  {'name': 'Apple',              'sector': 'Technology'},
    'GOOGL': {'name': 'Google',             'sector': 'Technology'},
    'MSFT':  {'name': 'Microsoft',          'sector': 'Technology'},
    'NVDA':  {'name': 'Nvidia',             'sector': 'Semiconductors'},
    'TSLA':  {'name': 'Tesla',              'sector': 'Electric Vehicles'},
    'AMZN':  {'name': 'Amazon',             'sector': 'E-Commerce'},
    'META':  {'name': 'Meta',               'sector': 'Social Media'},
    'NFLX':  {'name': 'Netflix',            'sector': 'Entertainment'},
    'JPM':   {'name': 'JP Morgan',          'sector': 'Finance'},
    'BRK-B': {'name': 'Berkshire Hathaway', 'sector': 'Finance'},
    'DIS':   {'name': 'Disney',             'sector': 'Entertainment'},
    'PYPL':  {'name': 'PayPal',             'sector': 'Fintech'},
}

_PRICE_CACHE: dict = {}
_PRICE_TTL = 60


def _stock_data(symbol: str) -> dict | None:
    now = time.time()
    hit = _PRICE_CACHE.get(symbol)
    if hit and now - hit['ts'] < _PRICE_TTL:
        return hit['data']
    try:
        hist = yf.Ticker(symbol).history(period='1mo')
        if len(hist) < 2:
            return None
        cur  = float(hist['Close'].iloc[-1])
        prev = float(hist['Close'].iloc[-2])
        pct  = (cur - prev) / prev * 100
        spark = [round(float(v), 2) for v in hist['Close'].tolist()[-20:]]
        data  = {'price': round(cur, 2), 'change_pct': round(pct, 2), 'sparkline': spark}
        _PRICE_CACHE[symbol] = {'data': data, 'ts': now}
        return data
    except Exception as e:
        print(f'[views] price error {symbol}: {e}')
        return None


def _enrich_articles(articles: list) -> list:
    for a in articles:
        text = f"{a.get('title','')} {a.get('summary','')}".strip()
        a['sentiment'] = sa.analyze(text)
    return articles


class CompanyListView(APIView):
    def get(self, request):
        result = []
        for sym, meta in TRACKED.items():
            d = _stock_data(sym)
            result.append({
                'symbol':     sym,
                'name':       meta['name'],
                'sector':     meta['sector'],
                'price':      d['price']      if d else None,
                'change_pct': d['change_pct'] if d else None,
                'sparkline':  d['sparkline']  if d else [],
            })
        return Response(result)


class CompanyDetailView(APIView):
    def get(self, request, symbol: str):
        symbol = symbol.upper()
        meta = TRACKED.get(symbol)
        if not meta:
            return Response({'error': 'Not found'}, status=404)

        d        = _stock_data(symbol)
        articles = _enrich_articles(NewsScraper(symbol).get_news(20))
        overall  = sa.aggregate([a['sentiment'] for a in articles if 'sentiment' in a])

        return Response({
            'symbol':            symbol,
            'name':              meta['name'],
            'sector':            meta['sector'],
            'price':             d['price']      if d else None,
            'change_pct':        d['change_pct'] if d else None,
            'sparkline':         d['sparkline']  if d else [],
            'overall_sentiment': overall,
            'articles':          articles,
        })


class CompanyNewsView(APIView):
    def get(self, request, symbol: str):
        symbol = symbol.upper()
        if symbol not in TRACKED:
            return Response({'error': 'Not found'}, status=404)
        articles = _enrich_articles(NewsScraper(symbol).get_news(25))
        return Response(articles)


class CompanyHistoryView(APIView):
    def get(self, request, symbol: str):
        symbol = symbol.upper()
        period = request.query_params.get('period', '1mo')
        if period not in {'1d','5d','1mo','3mo','6mo','1y','2y','5y'}:
            period = '1mo'
        try:
            hist = yf.Ticker(symbol).history(period=period)
            data = [
                {
                    'date':   str(dt.date()),
                    'open':   round(float(row['Open']),  2),
                    'high':   round(float(row['High']),  2),
                    'low':    round(float(row['Low']),   2),
                    'close':  round(float(row['Close']), 2),
                    'volume': int(row['Volume']),
                }
                for dt, row in hist.iterrows()
            ]
            return Response(data)
        except Exception as e:
            return Response({'error': str(e)}, status=400)


class SearchView(APIView):
    def get(self, request):
        q = request.query_params.get('q', '').lower().strip()
        if not q:
            return Response([])
        return Response([
            {'symbol': s, 'name': m['name'], 'sector': m['sector']}
            for s, m in TRACKED.items()
            if q in s.lower() or q in m['name'].lower() or q in m['sector'].lower()
        ])
