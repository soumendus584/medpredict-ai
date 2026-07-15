import os

import numpy as np
import pandas as pd
from fastapi import APIRouter, HTTPException

from utils.preprocessing import LOADERS, DISEASE_META, DATA_DIR
from utils.model_loader import get_metrics

router = APIRouter()

DATASET_FILES = {
    "diabetes": {"file": "diabetes.csv", "rows": 768, "source": "Pima Indians Diabetes Dataset (UCI / Kaggle)"},
    "heart": {"file": "heart.csv", "rows": 303, "source": "UCI Heart Disease Dataset (Cleveland)"},
    "kidney": {"file": "kidney.csv", "rows": 400, "source": "Chronic Kidney Disease Dataset (UCI)"},
    "liver": {"file": "liver.csv", "rows": 583, "source": "Indian Liver Patient Dataset - ILPD (UCI)"},
}


@router.get("/api/model-performance")
def model_performance_all():
    return get_metrics()


@router.get("/api/model-performance/{disease_key}")
def model_performance_one(disease_key: str):
    metrics = get_metrics()
    if disease_key not in metrics:
        raise HTTPException(status_code=404, detail="Unknown disease")
    return metrics[disease_key]


@router.get("/api/datasets")
def list_datasets():
    result = []
    for key, info in DATASET_FILES.items():
        result.append({
            "key": key,
            "display_name": DISEASE_META[key]["name"],
            "target_column": DISEASE_META[key]["target_note"],
            "rows": info["rows"],
            "source": info["source"],
        })
    return {"datasets": result}


def _clean_for_json(df: pd.DataFrame) -> pd.DataFrame:
    return df.replace({np.nan: None})


@router.get("/api/dataset-analysis/{disease_key}")
def dataset_analysis(disease_key: str):
    if disease_key not in LOADERS:
        raise HTTPException(status_code=404, detail="Unknown disease")

    raw_path = os.path.join(DATA_DIR, DATASET_FILES[disease_key]["file"])
    raw_df = pd.read_csv(raw_path)

    X, y, feature_names = LOADERS[disease_key]()

    # Dataset preview (first 8 rows of raw data)
    preview = _clean_for_json(raw_df.head(8)).to_dict(orient="records")

    # Missing values (on raw data, before cleaning)
    missing_values = raw_df.isna().sum().to_dict()
    # Also count common missing markers like '?' for kidney dataset
    for col in raw_df.select_dtypes(include="object").columns:
        missing_values[col] = missing_values.get(col, 0) + int((raw_df[col].astype(str).str.strip() == "?").sum())

    # Summary statistics (on cleaned numeric features)
    numeric_X = X.select_dtypes(include=[np.number])
    summary_stats = numeric_X.describe().round(3).to_dict()

    # Target distribution
    target_distribution = y.value_counts().to_dict()

    # Correlation heatmap (numeric features + target)
    corr_df = numeric_X.copy()
    corr_df["target"] = y.values
    correlation = corr_df.corr().round(3).replace({np.nan: 0}).to_dict()

    # Histogram data (binned) for up to 6 key numeric features
    histograms = {}
    for col in list(numeric_X.columns)[:8]:
        counts, bin_edges = np.histogram(numeric_X[col].dropna(), bins=10)
        histograms[col] = {
            "counts": counts.tolist(),
            "bin_edges": [round(float(b), 2) for b in bin_edges],
        }

    # Boxplot data (min, q1, median, q3, max) for up to 8 numeric features
    boxplots = {}
    for col in list(numeric_X.columns)[:8]:
        series = numeric_X[col].dropna()
        boxplots[col] = {
            "min": round(float(series.min()), 2),
            "q1": round(float(series.quantile(0.25)), 2),
            "median": round(float(series.median()), 2),
            "q3": round(float(series.quantile(0.75)), 2),
            "max": round(float(series.max()), 2),
        }

    return {
        "disease": disease_key,
        "display_name": DISEASE_META[disease_key]["name"],
        "shape": {"rows": int(raw_df.shape[0]), "columns": int(raw_df.shape[1])},
        "preview": preview,
        "missing_values": missing_values,
        "summary_statistics": summary_stats,
        "target_distribution": {str(k): int(v) for k, v in target_distribution.items()},
        "correlation": correlation,
        "histograms": histograms,
        "boxplots": boxplots,
        "feature_names": feature_names,
    }
