import numpy as np
import pandas as pd
from datetime import datetime
import random

DOCTORS = [
    (1, "Dr. Mehta"),
    (2, "Dr. Kapoor"),
    (3, "Dr. Sharma"),
    (4, "Dr. Iyer"),
    (5, "Dr. Singh"),
    (6, "Dr. Nair"),
    (7, "Dr. Das"),
    (8, "Dr. Khan")
]

def random_time_slot():
    hour = random.randint(8, 17)  # 8 AM to 5 PM
    minute = random.choice([0, 15, 30, 45])
    return hour * 60 + minute

def gen_row(patient_id):
    doctor_id, doctor_name = random.choice(DOCTORS)
    arrival_minutes = random_time_slot()
    appointment_type = np.random.choice([0, 1, 2], p=[0.75, 0.2, 0.05])
    avg_consult_time = np.random.normal(12, 3)
    doctor_speed = np.clip(np.random.normal(1.0, 0.15), 0.6, 1.5)
    queue_length = np.random.poisson(2)
    severity = int(np.clip(np.random.normal(1 + appointment_type * 2, 0.8), 1, 5))

    type_factor = 0.3 if appointment_type == 2 else (0.8 if appointment_type == 1 else 1.0)
    wait_time = (queue_length * avg_consult_time / doctor_speed) * type_factor
    wait_time += np.random.normal(0, 4)  # random noise
    wait_time = max(0, wait_time)

    return {
        "patient_id": f"P{patient_id:06d}",
        "doctor_id": doctor_id,
        "doctor_name": doctor_name,
        "arrival_minutes": arrival_minutes,
        "appointment_type": appointment_type,
        "avg_consult_time": round(avg_consult_time, 2),
        "doctor_speed": round(doctor_speed, 2),
        "queue_length": int(queue_length),
        "severity": int(severity),
        "wait_time": round(wait_time, 2)
    }

def generate_csv(n=5000, out="queue_data.csv"):
    rows = [gen_row(i+1) for i in range(n)]
    df = pd.DataFrame(rows)
    df.to_csv(out, index=False)
    print(f"Saved {n} rows with doctor names to {out}")

if __name__ == "__main__":
    generate_csv(5000)
