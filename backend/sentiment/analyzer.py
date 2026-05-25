from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

_vader = SentimentIntensityAnalyzer()


def analyze(text: str) -> dict:
    if not text or not text.strip():
        return {'compound': 0.0, 'label': 'neutral', 'score': 50}

    vs = _vader.polarity_scores(text)
    compound = vs['compound']
    label = 'positive' if compound >= 0.05 else 'negative' if compound <= -0.05 else 'neutral'

    return {
        'compound': round(compound, 4),
        'positive': round(vs['pos'], 4),
        'negative': round(vs['neg'], 4),
        'neutral':  round(vs['neu'], 4),
        'label': label,
        'score': int(round((compound + 1) / 2 * 100)),
    }


def aggregate(sentiments: list) -> dict:
    if not sentiments:
        return {'compound': 0.0, 'label': 'neutral', 'score': 50}
    avg = sum(s['compound'] for s in sentiments) / len(sentiments)
    avg = round(avg, 4)
    label = 'positive' if avg >= 0.05 else 'negative' if avg <= -0.05 else 'neutral'
    return {'compound': avg, 'label': label, 'score': int(round((avg + 1) / 2 * 100))}
