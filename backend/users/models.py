from django.contrib.auth.models import AbstractUser
from django.db import models


class CustomUser(AbstractUser):
    class Meta:
        db_table = 'custom_user'


class UserFollowing(models.Model):
    user           = models.ForeignKey(CustomUser, related_name='following', on_delete=models.CASCADE)
    company_symbol = models.CharField(max_length=20)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['user', 'company_symbol'], name='unique_following')
        ]
