import numpy as np
import pandas as pd
import random

DOCTORS = [
    (1, "Dr. Mehta"),
    (2, "Dr. Kapoor"),
    (3, "Dr. Sharma"),
    (4, "Dr. Iyer"),
    (5, "Dr. Singh"),
    (6, "Dr. Das"),
    (7, "Dr. Khan"),
    (8, "Dr. Nair")
]

def random_time_slot():
    hour = random.randint(8, 18)
    minute = random.choice([0, 15, 30, 45])
    return hour * 60 + minute

def gen_row(patient_id):
    doctor_id, doctor_name = random.choice(DOCTORS)

    doctor_base_avg = random.uniform(8, 15)
    doctor_speed = np.clip(np.random.normal(1.0, 0.2), 0.6, 1.4)

    arrival_minutes = random_time_slot()
    appointment_type = np.random.choice([0, 1, 2], p=[0.7, 0.2, 0.1])
    severity = int(np.clip(np.random.normal(1 + appointment_type * 1.5, 0.8), 1, 5))
    queue_length = np.random.poisson(3)

    avg_consult_time = np.clip(np.random.normal(doctor_base_avg, 2), 5, 20)

    
    type_factor = 0.5 if appointment_type == 2 else (0.85 if appointment_type == 1 else 1.0)
    wait_time = (queue_length * avg_consult_time / doctor_speed) * type_factor
    noise = np.random.normal(0, 5)
    wait_time = max(0, wait_time + noise)

    return {
        "patient_id": f"P{patient_id:06d}",
        "doctor_id": doctor_id,
        "doctor_name": doctor_name,
        "arrival_minutes": arrival_minutes,
        "appointment_type": appointment_type,
        "avg_consult_time": round(avg_consult_time, 2),
        "doctor_speed": round(doctor_speed, 2),
        "queue_length": queue_length,
        "severity": severity,
        "wait_time": round(wait_time, 2)
    }

def generate_csv(n=10000, out="queue_data_v2.csv"):
    data = [gen_row(i + 1) for i in range(n)]
    df = pd.DataFrame(data)
    df.to_csv(out, index=False)
    print(f"Generated {n} rows -> {out}")

if __name__ == "__main__":
    generate_csv()
