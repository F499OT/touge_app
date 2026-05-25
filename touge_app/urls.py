# touge_app/urls.py

from django.urls import path, include
from rest_framework.routers import DefaultRouter
# Імпортуємо правильні назви класів з твого views.py
from .views import TrackViewSet, TimeRecordViewSet, CarClassViewSet, DriverViewSet

router = DefaultRouter()

# Реєструємо ендпоінти
router.register(r'tracks', TrackViewSet, basename='track')
router.register(r'records', TimeRecordViewSet, basename='record')
router.register(r'classes', CarClassViewSet, basename='carclass')
router.register(r'drivers', DriverViewSet, basename='driver')

urlpatterns = [
    path('', include(router.urls)),
]