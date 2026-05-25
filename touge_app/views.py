from rest_framework import viewsets
from .models import Track, TimeRecord, CarClass, Driver
from .serializers import TrackSerializer, TimeRecordSerializer, CarClassSerializer, DriverSerializer


class CarClassViewSet(viewsets.ModelViewSet):
    queryset = CarClass.objects.all()
    serializer_class = CarClassSerializer


class DriverViewSet(viewsets.ModelViewSet):
    queryset = Driver.objects.all()
    serializer_class = DriverSerializer


class TrackViewSet(viewsets.ModelViewSet):
    queryset = Track.objects.all()
    serializer_class = TrackSerializer


class TimeRecordViewSet(viewsets.ModelViewSet):
    serializer_class = TimeRecordSerializer

    def get_queryset(self):
        queryset = TimeRecord.objects.select_related(
            'driver', 'track', 'car__car_class'
        ).prefetch_related('sectors')

        # Параметри фільтрації з URL
        track_id = self.request.query_params.get('track_id')
        clean_only = self.request.query_params.get('clean')
        class_id = self.request.query_params.get('class_id')
        modded = self.request.query_params.get('modded')

        # За замовчуванням показуємо лише верифіковані рекорди.
        # Можна передати ?unverified=true, якщо це запит з адмінки/панелі модератора.
        show_unverified = self.request.query_params.get('unverified')

        if not show_unverified == 'true':
            queryset = queryset.filter(is_verified=True)
        if track_id:
            queryset = queryset.filter(track_id=track_id)
        if clean_only == 'true':
            queryset = queryset.filter(is_lane_cutting=False)
        if class_id:
            queryset = queryset.filter(car__car_class_id=class_id)

        # Фільтрація за типом авто (Сток / Тюнінг) через наслідування моделей
        if modded and modded != 'all':
            if modded == 'true':
                queryset = queryset.filter(car__modifiedcar__isnull=False)
            elif modded == 'false':
                queryset = queryset.filter(car__modifiedcar__isnull=True)

        return queryset