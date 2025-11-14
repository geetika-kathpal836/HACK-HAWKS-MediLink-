import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from xgboost import XGBRegressor
import joblib

df = pd.read_csv("queue_data_v2.csv")

df = df.drop(columns=["patient_id", "doctor_name"])

features = ["queue_length", "avg_consult_time", "doctor_speed",
            "appointment_type", "severity", "arrival_minutes"]
X = df[features]
y = df["wait_time"]

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

model = XGBRegressor(
    n_estimators=200,
    learning_rate=0.1,
    max_depth=5,
    subsample=0.8,
    colsample_bytree=0.8,
    random_state=42
)
model.fit(X_train, y_train)

preds = model.predict(X_test)
mae = mean_absolute_error(y_test, preds)
rmse = mean_squared_error(y_test, preds) ** 0.5
r2 = r2_score(y_test, preds)

print(f"Model Trained Successfully!")
print(f"MAE: {mae:.2f} minutes")
print(f"RMSE: {rmse:.2f} minutes")
print(f"R²: {r2:.3f}")

joblib.dump(model, "queue_model.pkl")
joblib.dump(features, "model_features.pkl")
print("Model saved as queue_model.pkl")
