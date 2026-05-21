from django.core.management.base import BaseCommand
from touge_app.models import Driver, Track, CarClass, StockCar, ModifiedCar, TimeRecord, SectorTime
import random


class Command(BaseCommand):
    help = "Наповнює базу даних MySQL масштабними тестовими даними для BeamNG Touge"

    def handle(self, *args, **options):
        self.stdout.write(self.style.WARNING("=== ЗАПУСК НАДМАСШТАБНОГО ІМПОРТУ ДАНИХ ==="))

        # Очищення бази перед заливкою
        SectorTime.objects.all().delete()
        TimeRecord.objects.all().delete()
        ModifiedCar.objects.all().delete()
        StockCar.objects.all().delete()
        Track.objects.all().delete()
        Driver.objects.all().delete()
        CarClass.objects.all().delete()

        # 1. КАТЕГОРІЇ (4 класи)
        classes_dict = {
            "Class C": CarClass.objects.create(name="Class C", description="До 200 к.с. (AE86, Miata, Civic EFs)"),
            "Class B": CarClass.objects.create(name="Class B",
                                               description="200-350 к.с. (BRZ, S2000, Integra DC2, Silvia S13/S14)"),
            "Class A": CarClass.objects.create(name="Class A",
                                               description="350-500 к.с. (Silvia S15 Spec-R, Impreza STI, Lancer Evo, RX-7 FD, Supra MK4)"),
            "Class S": CarClass.objects.create(name="Class S",
                                               description="500+ к.с. / Unlimited (GT-R R35, RE Amemiya RX7, Корчі)"),
        }
        self.stdout.write(self.style.SUCCESS("✅ Категорії створено (4)"))

        # 2. ТРАСИ (24 конфігурації)
        mountain_passes = [
            ("Akina (Haruna)", 4.8), ("Myogi", 3.2), ("Akagi", 5.9), ("Happogahara", 6.1),
            ("Irohazaka", 5.1), ("Tsukuba Fruit Line", 4.5), ("Usui Pass", 7.0), ("Sadamine", 4.2),
            ("Tsuchisaka", 5.0), ("Nagao", 6.3), ("Shomaru", 3.8), ("Mazda Turnpike", 12.5)
        ]

        tracks_pool = []
        for name, length in mountain_passes:
            tracks_pool.append(Track.objects.create(name=name, direction="DH", length_km=length))
            tracks_pool.append(Track.objects.create(name=name, direction="UH", length_km=length))
        self.stdout.write(self.style.SUCCESS(f"✅ Траси створено ({len(tracks_pool)} конфігурацій)"))

        # 3. ВОДІЇ (26 унікальних гонщиків)
        real_and_sim_drivers = [
            "Takumi_86", "Keisuke_FD", "Ryosuke_FC", "Mako_Sileighty", "Shingo_EG6", "Nakazato_R32",
            "Sudo_Evo3", "Kyoichi_E4", "Kogashiwa_MR2", "Kai_S2000", "God_Foot_R34", "God_Arm_S2000",
            "Bun_Impreza", "Himeji_Celica", "Sakamoto_Cappuccino", "Nobuhiko_Altezza", "Wataru_86Turbo",
            "TougeKing_Keiichi", "Drift_Spirits", "BeamNG_Master", "SimRacing_UKR", "Lviv_Touge_Racer",
            "NightKids_Leader", "Akagi_RedSuns_01", "Emperor_LaneCut", "Fujiwara_Zone"
        ]

        drivers_pool = []
        for i, nick in enumerate(real_and_sim_drivers):
            driver = Driver(username=f"racer_{i}", beamng_nickname=nick, email=f"{nick.lower()}@touge.com")
            driver.set_password("touge2026")
            driver.save()
            drivers_pool.append(driver)
        self.stdout.write(self.style.SUCCESS(f"✅ Водіїв створено ({len(drivers_pool)})"))

        # 4. РЕАЛЬНІ АВТОМОБІЛІ (20 моделей)
        real_cars_data = [
            ("Toyota", "Sprinter Trueno AE86", "RWD", "Class C", 130, 960),
            ("Mazda", "MX-5 Miata NA", "RWD", "Class C", 115, 950),
            ("Honda", "Civic SiR-II (EG6)", "FWD", "Class C", 170, 1050),
            ("Toyota", "MR2 AW11", "RWD", "Class C", 145, 1050),
            ("Suzuki", "Cappuccino EA11R", "RWD", "Class C", 64, 700),

            ("Nissan", "Silvia S13 K's", "RWD", "Class B", 205, 1150),
            ("Honda", "S2000 AP1", "RWD", "Class B", 240, 1240),
            ("Honda", "Integra Type R (DC2)", "FWD", "Class B", 200, 1080),
            ("Toyota", "GR86 ZN8", "RWD", "Class B", 235, 1270),
            ("Subaru", "BRZ ZC6", "RWD", "Class B", 200, 1220),
            ("Mazda", "RX-7 FC3S Savanna", "RWD", "Class B", 205, 1200),

            ("Nissan", "Skyline GT-R R32", "AWD", "Class A", 280, 1430),
            ("Mitsubishi", "Lancer Evolution VI T.M.E.", "AWD", "Class A", 280, 1360),
            ("Subaru", "Impreza WRX STI (GC8)", "AWD", "Class A", 280, 1260),
            ("Mazda", "RX-7 FD3S Type R", "RWD", "Class A", 265, 1280),
            ("Toyota", "Supra MK4 (JZA80)", "RWD", "Class A", 320, 1510),
            ("Nissan", "Silvia S15 Spec-R", "RWD", "Class A", 250, 1240),
            ("BMW", "M3 E46", "RWD", "Class A", 343, 1570),

            ("Nissan", "Skyline GT-R R34 V-Spec II", "AWD", "Class S", 330, 1560),
            ("Porsche", "911 GT3 RS (997)", "RWD", "Class S", 450, 1370),
        ]

        stock_cars_pool = []
        for brand, model, drive, cls_name, hp, weight in real_cars_data:
            car = StockCar.objects.create(
                brand=brand, model_name=model, drivetrain=drive,
                car_class=classes_dict[cls_name], base_horsepower=hp, base_weight_kg=weight
            )
            stock_cars_pool.append(car)
        self.stdout.write(self.style.SUCCESS(f"✅ Стокових авто створено ({len(stock_cars_pool)})"))
        # 5. ТЮНІНГОВАНІ АВТОМОБІЛІ (Враховуючи специфіку наслідування Django)
        tuning_specs = [
            ("Toyota", "Sprinter Trueno AE86", 240, 880, "TRD 20V Race Engine (11,000 RPM)",
             "Full Track Suspension, N2 Widebody", "Class B"),
            ("Nissan", "Silvia S15 Spec-R", 420, 1120, "HKS GT2871R Turbo, Stage 2 Block",
             "D-Max Coilovers, Drift Alignment", "Class A"),
            ("Mazda", "RX-7 FD3S Type R", 510, 1100, "RE Amemiya 13B Rotary Bridgeport",
             "RE Amemiya Quantum Suspension", "Class S"),
            ("Subaru", "Impreza WRX STI (GC8)", 450, 1150, "Cusco Rally Spec EJ20, ALS", "Tein Tarmac Rally Coilovers",
             "Class A"),
            ("Mitsubishi", "Lancer Evolution VI T.M.E.", 550, 1200, "4G63T Stroker 2.2L", "Ohlins Flagship Suspension",
             "Class S"),
            ("Honda", "Civic SiR-II (EG6)", 260, 900, "K20A Engine Swap, Toda ITBs", "Spoon Sports Damper Kit",
             "Class B"),
            ("Nissan", "Skyline GT-R R32", 650, 1300, "RB26DETT HKS T51R Spl", "Nismo R-tune setup", "Class S"),
            ("Honda", "S2000 AP1", 360, 1100, "HKS Supercharger Kit", "J's Racing Suspension", "Class A"),
        ]

        modified_cars_pool = []
        for brand, model, new_hp, new_w, eng, susp, target_cls in tuning_specs:
            base_car = StockCar.objects.get(brand=brand, model_name=model)

            # Створюємо модифіковане авто, копіюючи базові поля батька
            # та передаючи явний зв'язок stockcar_ptr_id
            mod_car = ModifiedCar(
                # Базові обов'язкові поля
                brand=base_car.brand,
                model_name=base_car.model_name,
                drivetrain=base_car.drivetrain,
                base_horsepower=base_car.base_horsepower,
                base_weight_kg=base_car.base_weight_kg,

                # Посилання на батьківський запис для створення зв'язку 1-до-1 в MySQL
                stockcar_ptr_id=base_car.id,

                # Нові тюнінг-поля
                new_horsepower=new_hp,
                new_weight_kg=new_w,
                engine_modifications=eng,
                suspension_tune=susp,
                car_class=classes_dict[target_cls]
            )
            mod_car.save()
            modified_cars_pool.append(mod_car)

        self.stdout.write(self.style.SUCCESS(f"✅ Модифікованих корчів створено ({len(modified_cars_pool)})"))

        all_cars = stock_cars_pool + modified_cars_pool

        # 6. ГЕНЕРАЦІЯ ЗАЇЗДІВ (350 штук)
        tires_list = ['STR', 'SPT', 'SML', 'SLK']
        weathers_list = ['CLR', 'RAN']

        self.stdout.write("Генеруємо 350 рекордів часу...")
        created_records_count = 0

        for _ in range(350):
            dr = random.choice(drivers_pool)
            tr = random.choice(tracks_pool)
            cr = random.choice(all_cars)

            base_seconds_per_km = random.uniform(30.0, 50.0)
            total_seconds = tr.length_km * base_seconds_per_km

            if hasattr(cr, 'modifiedcar'):
                total_seconds *= 0.88

            total_time_ms = int(total_seconds * 1000)

            record = TimeRecord.objects.create(
                driver=dr, track=tr, car=cr,
                total_time_ms=total_time_ms,
                is_lane_cutting=random.choices([True, False], weights=[15, 85])[0],
                is_verified=random.choices([True, False], weights=[80, 20])[0],
                tire_compound=random.choice(tires_list),
                weather=random.choices(weathers_list, weights=[75, 25])[0],
                assist_abs=random.choice([True, False]),
                assist_esc=random.choices([True, False], weights=[20, 80])[0],
                video_proof=f"https://youtu.be/touge_proof_{random.randint(1000, 9999)}"
            )

            s1 = int(total_time_ms * random.uniform(0.30, 0.35))
            s2 = int(total_time_ms * random.uniform(0.32, 0.38))
            s3 = total_time_ms - (s1 + s2)

            SectorTime.objects.create(time_record=record, sector_number=1, sector_time_ms=s1)
            SectorTime.objects.create(time_record=record, sector_number=2, sector_time_ms=s2)
            SectorTime.objects.create(time_record=record, sector_number=3, sector_time_ms=s3)

            created_records_count += 1

        self.stdout.write(self.style.SUCCESS(f"🚀 Успішно згенеровано {created_records_count} заїздів із секторами!"))
        self.stdout.write(self.style.SUCCESS("=== МАСШТАБНИЙ ІМПОРТ ЗАВЕРШЕНО ==="))