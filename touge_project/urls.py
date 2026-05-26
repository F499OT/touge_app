# touge_project/urls.py
from django.contrib import admin
from django.urls import path, include, re_path
from django.views.generic import TemplateView

urlpatterns = [
    path('admin/', admin.site.urls),

    # 1. ПІДКЛЮЧАЄМО ТВОЄ API
    # Всі запити на /api/... підуть у файл touge_app/urls.py
    path('api/', include('touge_app.urls')),

    # 2. ПІДКЛЮЧАЄМО ФРОНТЕНД СТОРІНКИ
    path('', TemplateView.as_view(template_name='index.html'), name='home'),
    path('tracks.html', TemplateView.as_view(template_name='tracks.html')),
    path('leaderboard.html', TemplateView.as_view(template_name='leaderboard.html')),
    path('users.html', TemplateView.as_view(template_name='users.html')),
    path('login.html', TemplateView.as_view(template_name='login.html')),
]