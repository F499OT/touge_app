from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.validators import MinValueValidator


# 1. Водій
class Driver(AbstractUser):
    beamng_nickname = models.CharField(max_length=100, unique=True, verbose_name="Ігровий нікнейм")

    class Meta:
        verbose_name = "Гонщик"
        verbose_name_plural = "Гонщики"

    def __str__(self):
        return self.beamng_nickname or self.username


# 2. Траса
class Track(models.Model):
    class DirectionChoices(models.TextChoices):
        UPHILL = 'UH', 'Uphill (Підйом)'
        DOWNHILL = 'DH', 'Downhill (Спуск)'

    name = models.CharField(max_length=150, verbose_name="Назва траси")
    direction = models.CharField(max_length=2, choices=DirectionChoices.choices, default=DirectionChoices.DOWNHILL)
    length_km = models.FloatField(verbose_name="Довжина (км)")

    class Meta:
        verbose_name = "Траса"
        verbose_name_plural = "Траси"
        unique_together = ['name', 'direction']

    def __str__(self):
        return f"{self.name} ({self.get_direction_display()})"


# --- НОВЕ: Категорії автомобілів (Класи продуктивності) ---
class CarClass(models.Model):
    name = models.CharField(max_length=10, unique=True, verbose_name="Назва класу (напр. Class S, Class A)")
    description = models.CharField(max_length=200, blank=True, verbose_name="Опис обмежень класу")

    class Meta:
        verbose_name = "Категорія авто"
        verbose_name_plural = "Категорії авто"

    def __str__(self):
        return self.name


# 3. АВТОМОБІЛІ
class StockCar(models.Model):
    class DrivetrainChoices(models.TextChoices):
        RWD = 'RWD', 'Rear-Wheel Drive'
        FWD = 'FWD', 'Front-Wheel Drive'
        AWD = 'AWD', 'All-Wheel Drive'

    brand = models.CharField(max_length=100, verbose_name="Марка")
    model_name = models.CharField(max_length=100, verbose_name="Модель")
    drivetrain = models.CharField(max_length=3, choices=DrivetrainChoices.choices)

    # --- ОНОВЛЕНО: Прив'язка до категорії ---
    car_class = models.ForeignKey(CarClass, on_delete=models.PROTECT, related_name='cars', verbose_name="Категорія",
                                  null=True, blank=True)

    base_horsepower = models.PositiveIntegerField(verbose_name="Сток: Кінські сили")
    base_weight_kg = models.PositiveIntegerField(verbose_name="Сток: Вага (кг)")

    class Meta:
        verbose_name = "Автомобіль (Сток)"
        verbose_name_plural = "Автомобілі (Сток)"

    def __str__(self):
        return f"[{self.car_class}] {self.brand} {self.model_name} (Сток)"


class ModifiedCar(StockCar):
    new_horsepower = models.PositiveIntegerField(verbose_name="Тюнінг: Кінські сили")
    new_weight_kg = models.PositiveIntegerField(verbose_name="Тюнінг: Вага (кг)")

    # За бажанням, для модифікованого авто клас можна динамічно змінювати в адмінці,
    # але оскільки він наслідує сток, він за замовчуванням має категорію базової моделі.
    engine_modifications = models.TextField(blank=True, verbose_name="Модифікації двигуна")
    suspension_tune = models.TextField(blank=True, verbose_name="Підвіска")

    class Meta:
        verbose_name = "Автомобіль (Модифікований)"
        verbose_name_plural = "Автомобілі (Модифіковані)"

    def __str__(self):
        return f"[{self.car_class}] {self.brand} {self.model_name} [ТЮНІНГ]"


# 4. ЗАЇЗД
class TimeRecord(models.Model):
    class TireChoices(models.TextChoices):
        STREET = 'STR', 'Street (Звичайні)'
        SPORT = 'SPT', 'Sport (Спортивні)'
        SEMI_SLICK = 'SML', 'Semi-Slick (Напівсліки)'
        SLICK = 'SLK', 'Slick (Сліки)'

    class WeatherChoices(models.TextChoices):
        CLEAR = 'CLR', 'Сухо / Ясно'
        RAIN = 'RAN', 'Дощ / Мокро'

    driver = models.ForeignKey(Driver, on_delete=models.CASCADE, related_name='records')
    track = models.ForeignKey(Track, on_delete=models.CASCADE, related_name='records')
    car = models.ForeignKey(StockCar, on_delete=models.CASCADE, related_name='records')

    total_time_ms = models.PositiveIntegerField(validators=[MinValueValidator(1000)], verbose_name="Загальний час (мс)")
    is_lane_cutting = models.BooleanField(default=False, verbose_name="Lane Cut")

    # --- НОВЕ: Прапорець верифікації адміністратором ---
    is_verified = models.BooleanField(default=False, verbose_name="Верифіковано модератором")

    tire_compound = models.CharField(max_length=3, choices=TireChoices.choices, default=TireChoices.SPORT)
    weather = models.CharField(max_length=3, choices=WeatherChoices.choices, default=WeatherChoices.CLEAR)

    assist_abs = models.BooleanField(default=False, verbose_name="ABS")
    assist_esc = models.BooleanField(default=False, verbose_name="ESC/TCS")

    video_proof = models.URLField(max_length=300)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Рекорд часу"
        ordering = ['total_time_ms']
        indexes = [
            # Оновлюємо індекс, додаючи туди фільтрацію по верифікації
            models.Index(fields=['track', 'is_verified', 'is_lane_cutting', 'total_time_ms']),
        ]

    def __str__(self):
        status = "✅ OK" if self.is_verified else "⏳ ПЕРЕВІРКА"
        cut_status = "❌ CUT" if self.is_lane_cutting else "CLEAN"
        return f"[{status}][{cut_status}] {self.driver} - {self.total_time_ms}ms"


# 5. СЕКТОРИ
class SectorTime(models.Model):
    time_record = models.ForeignKey(TimeRecord, on_delete=models.CASCADE, related_name='sectors')
    sector_number = models.PositiveSmallIntegerField(verbose_name="Номер сектора")
    sector_time_ms = models.PositiveIntegerField(verbose_name="Час сектора (мс)")

    class Meta:
        verbose_name = "Час сектора"
        verbose_name_plural = "Часи секторів"
        ordering = ['sector_number']
        unique_together = ['time_record', 'sector_number']

    def __str__(self):
        return f"Сектор {self.sector_number}: {self.sector_time_ms}ms"