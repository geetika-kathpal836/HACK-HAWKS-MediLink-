import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import train_test_split, RandomizedSearchCV, cross_val_score
from sklearn.metrics import mean_absolute_error, mean_squared_error, make_scorer
from xgboost import XGBRegressor
import time
import random

RND = 42
np.random.seed(RND)
random.seed(RND)

df = pd.read_csv("queue_data_v2.csv")
df = df.drop(columns=["patient_id", "doctor_name"], errors='ignore')

features = ["queue_length", "avg_consult_time", "doctor_speed",
            "appointment_type", "severity", "arrival_minutes"]
X = df[features]
y = df["wait_time"]

X_train_full, X_test, y_train_full, y_test = train_test_split(
    X, y, test_size=0.15, random_state=RND
)

X_train, X_val, y_train, y_val = train_test_split(
    X_train_full, y_train_full, test_size=0.15, random_state=RND
)

def mae_scorer(y_true, y_pred):
    return mean_absolute_error(y_true, y_pred)

mae_sklearn = make_scorer(mae_scorer, greater_is_better=False)  # negative for sklearn


xgb = XGBRegressor(objective='reg:squarederror', random_state=RND, n_jobs=-1)

param_dist = {
    "n_estimators": [100, 200, 400, 600],
    "max_depth": [3, 4, 5, 6, 8],
    "learning_rate": [0.01, 0.03, 0.05, 0.08, 0.1, 0.2],
    "subsample": [0.6, 0.7, 0.8, 0.9, 1.0],
    "colsample_bytree": [0.5, 0.6, 0.7, 0.8, 1.0],
    "reg_alpha": [0, 0.1, 0.5, 1.0],
    "reg_lambda": [1.0, 1.5, 2.0, 3.0],
    "min_child_weight": [1, 3, 5]
}

n_iter_search = 30  
rs = RandomizedSearchCV(
    estimator=xgb,
    param_distributions=param_dist,
    n_iter=n_iter_search,
    scoring='neg_mean_absolute_error',
    cv=3,
    verbose=2,
    random_state=RND,
    n_jobs=-1
)


# fit_params = {
#     "eval_set": [(X_val, y_val)],
#     "early_stopping_rounds": 25,
#     "verbose": False
# }

print("START RandomizedSearchCV:", time.asctime())
rs.fit(X_train, y_train)
print("END RandomizedSearchCV:", time.asctime())

print("Best params:", rs.best_params_)
print("Best CV (neg MAE):", rs.best_score_)

best_model = rs.best_estimator_

preds_test = best_model.predict(X_test)
mae_test = mean_absolute_error(y_test, preds_test)
rmse_test = mean_squared_error(y_test, preds_test) ** 0.5

print(f"Final test MAE: {mae_test:.3f} minutes")
print(f"Final test RMSE: {rmse_test:.3f} minutes")

cv_scores = cross_val_score(best_model, X, y, cv=5, scoring='neg_mean_absolute_error', n_jobs=-1)
cv_mae = -np.mean(cv_scores)
print(f"5-fold CV MAE (final model): {cv_mae:.3f} minutes")

joblib.dump(best_model, "queue_model.pkl")
joblib.dump(features, "model_features.pkl")
print("Saved tuned model to queue_model.pkl")
