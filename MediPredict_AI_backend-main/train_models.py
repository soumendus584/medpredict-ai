"""
train_models.py
================
Trains a Random Forest classifier AND an XGBoost classifier for each of the
four diseases (Diabetes, Heart Disease, Chronic Kidney Disease, Liver Disease).

For every disease this script:
    1. Loads and cleans the dataset (utils/preprocessing.py)
    2. Splits into train/test sets (80/20, stratified)
    3. Scales features with StandardScaler
    4. Trains RandomForestClassifier and XGBClassifier
    5. Evaluates both models: Accuracy, Precision, Recall, F1, ROC-AUC,
       Confusion Matrix, Classification Report, Training Time, Prediction Time
    6. Picks the better model automatically (by Accuracy, tie-break ROC-AUC)
    7. Saves both models + the scaler + a metrics.json summary

Run with:  python train_models.py
"""
import json
import os
import time

import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
    roc_curve,
)
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from xgboost import XGBClassifier

from utils.preprocessing import LOADERS, DISEASE_META

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "models")
os.makedirs(MODELS_DIR, exist_ok=True)

RANDOM_STATE = 42


def train_one_model(name, model, X_train, X_test, y_train, y_test):
    start = time.perf_counter()
    model.fit(X_train, y_train)
    train_time = time.perf_counter() - start

    start = time.perf_counter()
    y_pred = model.predict(X_test)
    y_proba = model.predict_proba(X_test)[:, 1]
    predict_time = time.perf_counter() - start

    metrics = {
        "accuracy": round(accuracy_score(y_test, y_pred), 4),
        "precision": round(precision_score(y_test, y_pred, zero_division=0), 4),
        "recall": round(recall_score(y_test, y_pred, zero_division=0), 4),
        "f1_score": round(f1_score(y_test, y_pred, zero_division=0), 4),
        "roc_auc": round(roc_auc_score(y_test, y_proba), 4),
        "training_time_sec": round(train_time, 4),
        "prediction_time_sec": round(predict_time, 6),
        "confusion_matrix": confusion_matrix(y_test, y_pred).tolist(),
        "classification_report": classification_report(y_test, y_pred, output_dict=True, zero_division=0),
    }

    fpr, tpr, _ = roc_curve(y_test, y_proba)
    # Sub-sample ROC curve points to keep the JSON small but representative
    idx = np.linspace(0, len(fpr) - 1, min(30, len(fpr))).astype(int)
    metrics["roc_curve"] = {"fpr": fpr[idx].tolist(), "tpr": tpr[idx].tolist()}

    if hasattr(model, "feature_importances_"):
        metrics["feature_importance"] = model.feature_importances_.tolist()

    print(f"    {name}: acc={metrics['accuracy']}  f1={metrics['f1_score']}  "
          f"roc_auc={metrics['roc_auc']}  train_time={metrics['training_time_sec']}s")
    return model, metrics


def train_disease(disease_key):
    meta = DISEASE_META[disease_key]
    print(f"\n=== Training models for {meta['name']} ===")

    X, y, feature_names = LOADERS[disease_key]()

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=RANDOM_STATE, stratify=y
    )

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    rf = RandomForestClassifier(
        n_estimators=300, max_depth=8, min_samples_split=4,
        random_state=RANDOM_STATE, n_jobs=-1
    )
    xgb = XGBClassifier(
        n_estimators=300, max_depth=4, learning_rate=0.08,
        subsample=0.9, colsample_bytree=0.9,
        eval_metric="logloss", random_state=RANDOM_STATE, n_jobs=-1
    )

    rf_model, rf_metrics = train_one_model("Random Forest", rf, X_train_scaled, X_test_scaled, y_train, y_test)
    xgb_model, xgb_metrics = train_one_model("XGBoost", xgb, X_train_scaled, X_test_scaled, y_train, y_test)

    # Automatically pick the better model: highest Accuracy, tie-break ROC-AUC
    if (xgb_metrics["accuracy"], xgb_metrics["roc_auc"]) > (rf_metrics["accuracy"], rf_metrics["roc_auc"]):
        best_model_name = "xgboost"
    else:
        best_model_name = "random_forest"

    print(f"    --> Best model for {meta['name']}: {best_model_name}")

    joblib.dump(rf_model, os.path.join(MODELS_DIR, f"{disease_key}_rf.pkl"))
    joblib.dump(xgb_model, os.path.join(MODELS_DIR, f"{disease_key}_xgb.pkl"))
    joblib.dump(scaler, os.path.join(MODELS_DIR, f"{disease_key}_scaler.pkl"))

    # Save a small sample of the (scaled) training data for SHAP background
    joblib.dump(X_train_scaled[:100], os.path.join(MODELS_DIR, f"{disease_key}_bg.pkl"))

    return {
        "disease": disease_key,
        "display_name": meta["name"],
        "feature_names": feature_names,
        "n_samples": int(len(X)),
        "n_train": int(len(X_train)),
        "n_test": int(len(X_test)),
        "random_forest": rf_metrics,
        "xgboost": xgb_metrics,
        "best_model": best_model_name,
    }


def main():
    all_metrics = {}
    for disease_key in LOADERS.keys():
        all_metrics[disease_key] = train_disease(disease_key)

    metrics_path = os.path.join(MODELS_DIR, "metrics.json")
    with open(metrics_path, "w") as f:
        json.dump(all_metrics, f, indent=2)

    print(f"\nAll models trained. Metrics saved to {metrics_path}")


if __name__ == "__main__":
    main()
