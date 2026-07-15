import time

import numpy as np
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Dict

from utils.preprocessing import LOADERS, FEATURE_INFO, DISEASE_META
from utils.model_loader import get_disease_bundle
from utils.explainability import compute_shap_values, generate_explanation_text
from utils.recommendations import get_recommendation

router = APIRouter()


class PredictRequest(BaseModel):
    features: Dict[str, float]


def _prepare_input(disease_key: str, features: Dict[str, float], feature_names):
    missing = [f for f in feature_names if f not in features]
    if missing:
        raise HTTPException(status_code=422, detail=f"Missing input fields: {missing}")
    ordered = np.array([[float(features[f]) for f in feature_names]])
    return ordered


@router.get("/api/disease-fields/{disease_key}")
def get_disease_fields(disease_key: str):
    if disease_key not in LOADERS:
        raise HTTPException(status_code=404, detail="Unknown disease")
    bundle = get_disease_bundle(disease_key)
    fields = []
    for f in bundle["feature_names"]:
        info = FEATURE_INFO.get(disease_key, {}).get(f, {"label": f, "min": 0, "max": 100, "step": 1})
        fields.append({"name": f, **info})
    return {
        "disease": disease_key,
        "display_name": DISEASE_META[disease_key]["name"],
        "fields": fields,
    }


@router.post("/api/predict/{disease_key}")
def predict_disease(disease_key: str, request: PredictRequest):
    if disease_key not in LOADERS:
        raise HTTPException(status_code=404, detail="Unknown disease")

    bundle = get_disease_bundle(disease_key)
    feature_names = bundle["feature_names"]
    raw_input = _prepare_input(disease_key, request.features, feature_names)
    scaled_input = bundle["scaler"].transform(raw_input)

    start = time.perf_counter()
    rf_pred = int(bundle["rf_model"].predict(scaled_input)[0])
    rf_proba = float(bundle["rf_model"].predict_proba(scaled_input)[0][1])
    xgb_pred = int(bundle["xgb_model"].predict(scaled_input)[0])
    xgb_proba = float(bundle["xgb_model"].predict_proba(scaled_input)[0][1])
    inference_time = round(time.perf_counter() - start, 6)

    best_model = bundle["best_model"]
    if best_model == "random_forest":
        final_pred, final_proba = rf_pred, rf_proba
    else:
        final_pred, final_proba = xgb_pred, xgb_proba

    confidence = round((final_proba if final_pred == 1 else (1 - final_proba)) * 100, 2)

    result = {
        "disease": disease_key,
        "display_name": DISEASE_META[disease_key]["name"],
        "prediction": final_pred,
        "prediction_label": "Positive" if final_pred == 1 else "Negative",
        "probability_percent": round(final_proba * 100, 2),
        "confidence_score": confidence,
        "random_forest": {
            "prediction": rf_pred,
            "prediction_label": "Positive" if rf_pred == 1 else "Negative",
            "probability_percent": round(rf_proba * 100, 2),
            "accuracy": round(bundle["rf_accuracy"] * 100, 2),
        },
        "xgboost": {
            "prediction": xgb_pred,
            "prediction_label": "Positive" if xgb_pred == 1 else "Negative",
            "probability_percent": round(xgb_proba * 100, 2),
            "accuracy": round(bundle["xgb_accuracy"] * 100, 2),
        },
        "best_model": best_model,
        "inference_time_sec": inference_time,
        "recommendation": get_recommendation(disease_key, final_pred),
        "disclaimer": "This is an AI-generated prediction for academic/demonstration purposes only "
                       "and is NOT a substitute for professional medical diagnosis.",
        "inputs": request.features,
    }
    return result


@router.post("/api/shap/{disease_key}")
def shap_explanation(disease_key: str, request: PredictRequest):
    if disease_key not in LOADERS:
        raise HTTPException(status_code=404, detail="Unknown disease")

    bundle = get_disease_bundle(disease_key)
    feature_names = bundle["feature_names"]
    raw_input = _prepare_input(disease_key, request.features, feature_names)
    scaled_input = bundle["scaler"].transform(raw_input)

    model = bundle["rf_model"] if bundle["best_model"] == "random_forest" else bundle["xgb_model"]

    try:
        shap_result = compute_shap_values(model, bundle["background"], scaled_input, feature_names)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"SHAP computation failed: {str(e)}")

    shap_result["explanation_text"] = generate_explanation_text(
        shap_result["top_features"], DISEASE_META[disease_key]["name"]
    )
    shap_result["model_used"] = bundle["best_model"]
    shap_result["disease"] = disease_key
    return shap_result


@router.get("/api/feature-importance/{disease_key}")
def feature_importance(disease_key: str):
    if disease_key not in LOADERS:
        raise HTTPException(status_code=404, detail="Unknown disease")
    from utils.model_loader import get_metrics
    metrics = get_metrics()[disease_key]
    return {
        "disease": disease_key,
        "feature_names": metrics["feature_names"],
        "random_forest_importance": metrics["random_forest"].get("feature_importance", []),
        "xgboost_importance": metrics["xgboost"].get("feature_importance", []),
    }
