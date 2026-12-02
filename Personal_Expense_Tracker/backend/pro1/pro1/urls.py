from django.contrib import admin
from django.urls import path
from app1.views import budget_api, transaction_api

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/budget/', budget_api, name='budget_api'),
    path('api/transactions/', transaction_api, name='transaction_api'),
]
