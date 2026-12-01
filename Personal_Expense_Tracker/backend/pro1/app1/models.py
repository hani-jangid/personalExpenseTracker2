
from django.db import models


class Budget(models.Model):
    month = models.CharField(max_length=7, unique=True)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.month} - Rs. {self.amount}"
