from django.contrib import admin
from .models import Budget


@admin.register(Budget)
class BudgetAdmin(admin.ModelAdmin):
    list_display = ('id', 'month', 'amount', 'created_at', 'updated_at')
    search_fields = ('month',)
    ordering = ('-month',)
    