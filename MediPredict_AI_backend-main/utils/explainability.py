"""
SHAP-based explainability helpers.

Given a trained tree model, a background sample and a single (scaled) input
row, computes SHAP values and turns them into:
  - a ranked list of feature contributions (for bar / waterfall charts)
  - a plain-English sentence summarising the top drivers of the prediction
"""
import numpy as np
import shap


def compute_shap_values(model, background, input_row, feature_names, top_n=8):
    """
    model: fitted sklearn/xgboost classifier
    background: np.ndarray, small sample of scaled training data
    input_row: np.ndarray, shape (1, n_features), scaled
    feature_names: list[str]
    """
    # tree_path_dependent perturbation works for both RandomForest and XGBoost
    # without requiring a background dataset, and avoids categorical-split
    # incompatibilities seen with the "interventional" + probability mode.
    explainer = shap.TreeExplainer(model, feature_perturbation="tree_path_dependent")
    shap_values = explainer.shap_values(input_row)

    # TreeExplainer can return a list (per-class) or a single array depending
    # on the model type; normalise to a 1D array for the positive class.
    if isinstance(shap_values, list):
        values = np.array(shap_values[1][0]) if len(shap_values) > 1 else np.array(shap_values[0][0])
    else:
        values = np.array(shap_values[0])
        if values.ndim > 1:
            values = values[:, 1] if values.shape[1] > 1 else values[:, 0]

    base_value = explainer.expected_value
    if isinstance(base_value, (list, np.ndarray)):
        base_value = base_value[1] if len(base_value) > 1 else base_value[0]

    contributions = [
        {
            "feature": feature_names[i],
            "value": float(input_row[0][i]),
            "shap_value": float(values[i]),
            "impact": "increases" if values[i] > 0 else "decreases",
        }
        for i in range(len(feature_names))
    ]
    contributions.sort(key=lambda c: abs(c["shap_value"]), reverse=True)

    top_features = contributions[:top_n]
    explanation_text = generate_explanation_text(top_features)

    return {
        "base_value": float(base_value),
        "contributions": contributions,
        "top_features": top_features,
        "explanation_text": explanation_text,
    }


def generate_explanation_text(top_features, disease_display_name=""):
    increasing = [f["feature"] for f in top_features if f["impact"] == "increases"][:3]
    decreasing = [f["feature"] for f in top_features if f["impact"] == "decreases"][:2]

    parts = []
    if increasing:
        parts.append(f"{', '.join(increasing)} contributed most towards a positive prediction")
    if decreasing:
        parts.append(f"{', '.join(decreasing)} pulled the prediction towards negative")

    if not parts:
        return "No single feature stood out; the prediction is based on a balanced combination of all inputs."

    sentence = " while ".join(parts) + "."
    if disease_display_name:
        sentence = f"For this {disease_display_name} prediction, " + sentence[0].lower() + sentence[1:]
    return sentence
