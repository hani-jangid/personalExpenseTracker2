from django.contrib import admin
from django.urls import path
from app1.views import budget_api

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/budget/', budget_api, name='budget_api'),
]
