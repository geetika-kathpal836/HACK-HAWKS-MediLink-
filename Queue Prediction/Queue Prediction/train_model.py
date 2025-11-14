import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error
import joblib

df = pd.read_csv("queue_data.csv")

drop_cols = ["patient_id", "doctor_name"]
for col in drop_cols:
    if col in df.columns:
        df = df.drop(columns=[col])

features = ["queue_length", "avg_consult_time", "doctor_speed",
            "appointment_type", "severity", "arrival_minutes"]
X = df[features]
y = df["wait_time"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

model = RandomForestRegressor(n_estimators=100, random_state=42, n_jobs=-1)
model.fit(X_train, y_train)

preds = model.predict(X_test)
mae = mean_absolute_error(y_test, preds)

rmse = (mean_squared_error(y_test, preds)) ** 0.5

print(f"Model Evaluation:")
print(f"   MAE  = {mae:.2f} minutes")
print(f"   RMSE = {rmse:.2f} minutes")

joblib.dump(model, "queue_model.pkl")
joblib.dump(features, "model_features.pkl")

print("\nModel and feature list saved successfully!")
print("   -> queue_model.pkl")
print("   -> model_features.pkl")
