"""
Data preprocessing utilities for the Multi-Disease Diagnosis System.

Each `load_<disease>` function reads the raw CSV from the datasets folder,
cleans it (missing values, duplicates, categorical encoding) and returns:
    X (DataFrame of features), y (Series of 0/1 target), feature_names (list)
"""
import os
import numpy as np
import pandas as pd

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "datasets")


def _drop_duplicates(df: pd.DataFrame) -> pd.DataFrame:
    return df.drop_duplicates().reset_index(drop=True)


def load_diabetes():
    df = pd.read_csv(os.path.join(DATA_DIR, "diabetes.csv"))
    df = _drop_duplicates(df)

    # Zero is not physiologically possible for these columns -> treat as missing
    zero_as_missing = ["Glucose", "BloodPressure", "SkinThickness", "Insulin", "BMI"]
    for col in zero_as_missing:
        df[col] = df[col].replace(0, np.nan)
        df[col] = df[col].fillna(df[col].median())

    y = df["Outcome"].astype(int)
    X = df.drop(columns=["Outcome"])
    return X, y, list(X.columns)


def load_heart():
    df = pd.read_csv(os.path.join(DATA_DIR, "heart.csv"))
    df.columns = [c.strip() for c in df.columns]
    df = _drop_duplicates(df)
    df = df.fillna(df.median(numeric_only=True))

    y = df["target"].astype(int)
    X = df.drop(columns=["target"])
    return X, y, list(X.columns)


def load_kidney():
    df = pd.read_csv(os.path.join(DATA_DIR, "kidney.csv"))
    df = df.drop(columns=["id"], errors="ignore")

    # Clean up stray whitespace / tabs in string columns (common in this dataset)
    for col in df.columns:
        if df[col].dtype == object:
            df[col] = df[col].astype(str).str.strip().str.replace("\t", "", regex=False)
            df[col] = df[col].replace({"nan": np.nan, "": np.nan, "?": np.nan})

    df = _drop_duplicates(df)

    # Columns that are numeric but were read as strings due to stray characters
    numeric_cols = ["age", "bp", "sg", "al", "su", "bgr", "bu", "sc", "sod",
                     "pot", "hemo", "pcv", "wc", "rc"]
    for col in numeric_cols:
        df[col] = pd.to_numeric(df[col], errors="coerce")
        df[col] = df[col].fillna(df[col].median())

    categorical_cols = ["rbc", "pc", "pcc", "ba", "htn", "dm", "cad", "appet", "pe", "ane"]
    for col in categorical_cols:
        df[col] = df[col].fillna(df[col].mode()[0])
        df[col] = df[col].map(lambda v: 1 if v in ("yes", "present", "abnormal", "good") else 0)

    df["classification"] = df["classification"].str.strip()
    y = df["classification"].map(lambda v: 1 if v == "ckd" else 0)
    X = df.drop(columns=["classification"])
    return X, y, list(X.columns)


def load_liver():
    df = pd.read_csv(os.path.join(DATA_DIR, "liver.csv"))
    df = _drop_duplicates(df)

    df["Albumin_and_Globulin_Ratio"] = df["Albumin_and_Globulin_Ratio"].fillna(
        df["Albumin_and_Globulin_Ratio"].median()
    )
    df["Gender"] = df["Gender"].map({"Male": 1, "Female": 0})

    # Dataset column: 1 = liver disease (positive), 2 = no disease -> convert to 1/0
    y = df["Dataset"].map({1: 1, 2: 0}).astype(int)
    X = df.drop(columns=["Dataset"])
    return X, y, list(X.columns)


LOADERS = {
    "diabetes": load_diabetes,
    "heart": load_heart,
    "kidney": load_kidney,
    "liver": load_liver,
}

# Human-friendly descriptions of each feature, used by the frontend for form
# labels/tooltips and by the SHAP explanation text.
FEATURE_INFO = {
    "diabetes": {
        "Pregnancies": {"label": "Number of Pregnancies", "min": 0, "max": 17, "step": 1},
        "Glucose": {"label": "Glucose Level (mg/dL)", "min": 40, "max": 250, "step": 1},
        "BloodPressure": {"label": "Blood Pressure (mm Hg)", "min": 30, "max": 140, "step": 1},
        "SkinThickness": {"label": "Skin Thickness (mm)", "min": 0, "max": 99, "step": 1},
        "Insulin": {"label": "Insulin Level (mu U/ml)", "min": 0, "max": 850, "step": 1},
        "BMI": {"label": "Body Mass Index", "min": 10, "max": 70, "step": 0.1},
        "DiabetesPedigreeFunction": {"label": "Diabetes Pedigree Function", "min": 0.05, "max": 2.5, "step": 0.01},
        "Age": {"label": "Age (years)", "min": 1, "max": 100, "step": 1},
    },
    "heart": {
        "age": {"label": "Age (years)", "min": 1, "max": 100, "step": 1},
        "sex": {"label": "Sex (1 = Male, 0 = Female)", "min": 0, "max": 1, "step": 1},
        "cp": {"label": "Chest Pain Type (0-3)", "min": 0, "max": 3, "step": 1},
        "trestbps": {"label": "Resting Blood Pressure (mm Hg)", "min": 80, "max": 220, "step": 1},
        "chol": {"label": "Serum Cholesterol (mg/dl)", "min": 100, "max": 600, "step": 1},
        "fbs": {"label": "Fasting Blood Sugar > 120 mg/dl (1=Yes, 0=No)", "min": 0, "max": 1, "step": 1},
        "restecg": {"label": "Resting ECG Result (0-2)", "min": 0, "max": 2, "step": 1},
        "thalach": {"label": "Max Heart Rate Achieved", "min": 60, "max": 220, "step": 1},
        "exang": {"label": "Exercise Induced Angina (1=Yes, 0=No)", "min": 0, "max": 1, "step": 1},
        "oldpeak": {"label": "ST Depression (oldpeak)", "min": 0, "max": 7, "step": 0.1},
        "slope": {"label": "Slope of Peak Exercise ST (0-2)", "min": 0, "max": 2, "step": 1},
        "ca": {"label": "Major Vessels Colored (0-4)", "min": 0, "max": 4, "step": 1},
        "thal": {"label": "Thalassemia (0-3)", "min": 0, "max": 3, "step": 1},
    },
    "kidney": {
        "age": {"label": "Age (years)", "min": 1, "max": 100, "step": 1},
        "bp": {"label": "Blood Pressure (mm Hg)", "min": 40, "max": 200, "step": 1},
        "sg": {"label": "Specific Gravity", "min": 1.0, "max": 1.03, "step": 0.001},
        "al": {"label": "Albumin (0-5)", "min": 0, "max": 5, "step": 1},
        "su": {"label": "Sugar (0-5)", "min": 0, "max": 5, "step": 1},
        "rbc": {"label": "Red Blood Cells (1=normal, 0=abnormal)", "min": 0, "max": 1, "step": 1},
        "pc": {"label": "Pus Cell (1=normal, 0=abnormal)", "min": 0, "max": 1, "step": 1},
        "pcc": {"label": "Pus Cell Clumps (1=present, 0=notpresent)", "min": 0, "max": 1, "step": 1},
        "ba": {"label": "Bacteria (1=present, 0=notpresent)", "min": 0, "max": 1, "step": 1},
        "bgr": {"label": "Blood Glucose Random (mg/dl)", "min": 20, "max": 500, "step": 1},
        "bu": {"label": "Blood Urea (mg/dl)", "min": 1, "max": 400, "step": 1},
        "sc": {"label": "Serum Creatinine (mg/dl)", "min": 0.1, "max": 80, "step": 0.1},
        "sod": {"label": "Sodium (mEq/L)", "min": 100, "max": 165, "step": 1},
        "pot": {"label": "Potassium (mEq/L)", "min": 2, "max": 50, "step": 0.1},
        "hemo": {"label": "Hemoglobin (gms)", "min": 3, "max": 18, "step": 0.1},
        "pcv": {"label": "Packed Cell Volume", "min": 10, "max": 55, "step": 1},
        "wc": {"label": "White Blood Cell Count (cells/cumm)", "min": 2000, "max": 26000, "step": 100},
        "rc": {"label": "Red Blood Cell Count (millions/cmm)", "min": 2, "max": 8, "step": 0.1},
        "htn": {"label": "Hypertension (1=Yes, 0=No)", "min": 0, "max": 1, "step": 1},
        "dm": {"label": "Diabetes Mellitus (1=Yes, 0=No)", "min": 0, "max": 1, "step": 1},
        "cad": {"label": "Coronary Artery Disease (1=Yes, 0=No)", "min": 0, "max": 1, "step": 1},
        "appet": {"label": "Appetite (1=good, 0=poor)", "min": 0, "max": 1, "step": 1},
        "pe": {"label": "Pedal Edema (1=Yes, 0=No)", "min": 0, "max": 1, "step": 1},
        "ane": {"label": "Anemia (1=Yes, 0=No)", "min": 0, "max": 1, "step": 1},
    },
    "liver": {
        "Age": {"label": "Age (years)", "min": 1, "max": 100, "step": 1},
        "Gender": {"label": "Gender (1 = Male, 0 = Female)", "min": 0, "max": 1, "step": 1},
        "Total_Bilirubin": {"label": "Total Bilirubin (mg/dL)", "min": 0.1, "max": 75, "step": 0.1},
        "Direct_Bilirubin": {"label": "Direct Bilirubin (mg/dL)", "min": 0.1, "max": 20, "step": 0.1},
        "Alkaline_Phosphotase": {"label": "Alkaline Phosphotase (IU/L)", "min": 60, "max": 2200, "step": 1},
        "Alamine_Aminotransferase": {"label": "Alamine Aminotransferase - ALT (IU/L)", "min": 1, "max": 2000, "step": 1},
        "Aspartate_Aminotransferase": {"label": "Aspartate Aminotransferase - AST (IU/L)", "min": 1, "max": 5000, "step": 1},
        "Total_Protiens": {"label": "Total Proteins (g/dL)", "min": 2, "max": 10, "step": 0.1},
        "Albumin": {"label": "Albumin (g/dL)", "min": 0.5, "max": 6, "step": 0.1},
        "Albumin_and_Globulin_Ratio": {"label": "Albumin and Globulin Ratio", "min": 0.1, "max": 3, "step": 0.01},
    },
}

DISEASE_META = {
    "diabetes": {"name": "Diabetes", "target_note": "Outcome (1 = Diabetic, 0 = Not Diabetic)"},
    "heart": {"name": "Heart Disease", "target_note": "target (1 = Disease Present, 0 = No Disease)"},
    "kidney": {"name": "Chronic Kidney Disease", "target_note": "classification (1 = CKD, 0 = Not CKD)"},
    "liver": {"name": "Liver Disease", "target_note": "Dataset (1 = Liver Patient, 0 = Healthy)"},
}
