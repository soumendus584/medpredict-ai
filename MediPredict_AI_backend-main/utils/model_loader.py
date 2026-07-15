"""
Loads and caches trained models, scalers and SHAP background samples so they
are read from disk only once when the FastAPI server starts.
"""
import json
import os

import joblib

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS_DIR = os.path.join(BASE_DIR, "models")

_cache = {}


def _load_metrics():
    with open(os.path.join(MODELS_DIR, "metrics.json")) as f:
        return json.load(f)


def get_metrics():
    if "metrics" not in _cache:
        _cache["metrics"] = _load_metrics()
    return _cache["metrics"]


def get_disease_bundle(disease_key: str):
    """Returns dict with rf_model, xgb_model, scaler, background, feature_names, best_model."""
    if disease_key in _cache:
        return _cache[disease_key]

    rf_model = joblib.load(os.path.join(MODELS_DIR, f"{disease_key}_rf.pkl"))
    xgb_model = joblib.load(os.path.join(MODELS_DIR, f"{disease_key}_xgb.pkl"))
    scaler = joblib.load(os.path.join(MODELS_DIR, f"{disease_key}_scaler.pkl"))
    background = joblib.load(os.path.join(MODELS_DIR, f"{disease_key}_bg.pkl"))

    metrics = get_metrics()
    disease_metrics = metrics[disease_key]

    bundle = {
        "rf_model": rf_model,
        "xgb_model": xgb_model,
        "scaler": scaler,
        "background": background,
        "feature_names": disease_metrics["feature_names"],
        "best_model": disease_metrics["best_model"],
        "rf_accuracy": disease_metrics["random_forest"]["accuracy"],
        "xgb_accuracy": disease_metrics["xgboost"]["accuracy"],
    }
    _cache[disease_key] = bundle
    return bundle
