from django.db import models


class Company(models.Model):
    name = models.CharField(max_length=255)
    sector = models.CharField(max_length=255)
    stock_symbol = models.CharField(max_length=20, unique=True)

    def __str__(self):
        return f'{self.name} ({self.stock_symbol})'

    class Meta:
        verbose_name_plural = 'companies'


class NewsArticle(models.Model):
    title = models.CharField(max_length=512)
    url = models.URLField(max_length=1024)
    publisher = models.CharField(max_length=255, blank=True)
    publication_date = models.DateTimeField(null=True, blank=True)
    summary = models.TextField(blank=True)
    sentiment_label = models.CharField(max_length=10, blank=True)
    sentiment_score = models.FloatField(null=True, blank=True)
    company = models.ForeignKey(Company, related_name='articles', on_delete=models.CASCADE, null=True, blank=True)
    date_added = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title
