from django.contrib import admin
from django.urls import path
from app1.views import (
    budget_api,
    transaction_api,
    register_api,
    login_api,
    logout_api,
    csrf_api,
    category_api,
    profile_api,
    admin_register_api,
    admin_login_api,
    admin_dashboard_api,
    admin_users_api,
    admin_toggle_user_api
)


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/budget/', budget_api, name='budget_api'),
    path('api/transactions/', transaction_api, name='transaction_api'),
    path('api/register/', register_api, name='register_api'),
    path('api/login/', login_api, name='login_api'),
    path('api/logout/', logout_api, name='logout_api'),
    path('api/csrf/', csrf_api, name='csrf_api'),
    path('api/categories/', category_api, name='category_api'),
    path('api/profile/', profile_api, name='profile_api'),
    path('api/admin/register/', admin_register_api, name='admin_register_api'),
    path('api/admin/login/', admin_login_api, name='admin_login_api'),
    path('api/admin/dashboard/', admin_dashboard_api, name='admin_dashboard_api'),
    path('api/admin/users/', admin_users_api, name='admin_users_api'),
    path('api/admin/toggle-user/', admin_toggle_user_api, name='admin_toggle_user_api'),
]
