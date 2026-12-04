from django.contrib import admin
from django.urls import path
from app1.views import budget_api, transaction_api, register_api, login_api, logout_api, csrf_api, category_api

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/budget/', budget_api, name='budget_api'),
    path('api/transactions/', transaction_api, name='transaction_api'),
    path('api/register/', register_api, name='register_api'),
    path('api/login/', login_api, name='login_api'),
    path('api/logout/', logout_api, name='logout_api'),
    path('api/csrf/', csrf_api, name='csrf_api'),
    path('api/categories/', category_api, name='category_api'),
]
