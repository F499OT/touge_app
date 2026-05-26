from rest_framework import serializers
from .models import Driver, Track, StockCar, ModifiedCar, TimeRecord, SectorTime, CarClass

class DriverSerializer(serializers.ModelSerializer):
    class Meta:
        model = Driver
        fields = ['id', 'username', 'beamng_nickname', 'password', 'is_staff']


class TrackSerializer(serializers.ModelSerializer):
    direction_display = serializers.CharField(source='get_direction_display', read_only=True)

    class Meta:
        model = Track
        fields = ['id', 'name', 'direction', 'direction_display', 'length_km']


# --- НОВЕ: Серіалізатор для категорій ---
class CarClassSerializer(serializers.ModelSerializer):
    class Meta:
        model = CarClass
        fields = ['id', 'name', 'description']


class StockCarSerializer(serializers.ModelSerializer):
    # Відображаємо категорію як текстовий об'єкт (read-only для зручності фронтенду)
    car_class_details = CarClassSerializer(source='car_class', read_only=True)

    class Meta:
        model = StockCar
        fields = ['id', 'brand', 'model_name', 'drivetrain', 'car_class', 'car_class_details', 'base_horsepower', 'base_weight_kg']


class ModifiedCarSerializer(serializers.ModelSerializer):
    car_class_details = CarClassSerializer(source='car_class', read_only=True)

    class Meta:
        model = ModifiedCar
        fields = [
            'id', 'brand', 'model_name', 'drivetrain', 'car_class', 'car_class_details',
            'base_horsepower', 'base_weight_kg',
            'new_horsepower', 'new_weight_kg',
            'engine_modifications', 'suspension_tune'
        ]


class SectorTimeSerializer(serializers.ModelSerializer):
    class Meta:
        model = SectorTime
        fields = ['sector_number', 'sector_time_ms']


class TimeRecordSerializer(serializers.ModelSerializer):
    driver_details = DriverSerializer(source='driver', read_only=True)
    track_details = TrackSerializer(source='track', read_only=True)
    sectors = SectorTimeSerializer(many=True, read_only=True)
    car_details = serializers.SerializerMethodField()

    class Meta:
        model = TimeRecord
        fields = [
            'id', 'driver', 'driver_details', 'track', 'track_details',
            'car', 'car_details', 'total_time_ms', 'is_lane_cutting',
            'is_verified',  # <-- Додано в JSON
            'tire_compound', 'weather', 'assist_abs', 'assist_esc',
            'video_proof', 'sectors', 'created_at'
        ]

    def get_car_details(self, obj):
        if hasattr(obj.car, 'modifiedcar'):
            return ModifiedCarSerializer(obj.car.modifiedcar).data
        return StockCarSerializer(obj.car).data