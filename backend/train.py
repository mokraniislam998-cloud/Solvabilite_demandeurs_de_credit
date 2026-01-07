import os
import joblib
import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.metrics import classification_report, roc_auc_score
from sklearn.linear_model import LogisticRegression

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DATA_PATH = os.path.join(BASE_DIR, "data", "Demande_credit.xlsx")
MODEL_DIR = os.path.join(BASE_DIR, "models")
MODEL_PATH = os.path.join(MODEL_DIR, "model.joblib")

TARGET_COL = "Refunding"

FEATURES = [
    "Reason", "Marital_status", "Title", "Spouse_title",
    "Guarantee", "Insurance", "Housing", "Housing_type", "Job",
    "Children", "Bank_seniority", "Wages", "Spouse_Wages",
    "Family_count", "Income_per_head", "Rent", "Age",
    "Current_loans", "Loan_Length"
]

CATEGORICAL = [
    "Reason", "Marital_status", "Title", "Spouse_title",
    "Guarantee", "Insurance", "Housing", "Housing_type", "Job"
]

NUMERICAL = [
    "Children", "Bank_seniority", "Wages", "Spouse_Wages",
    "Family_count", "Income_per_head", "Rent", "Age",
    "Current_loans", "Loan_Length"
]

def make_binary_target(refunding) -> int:
    """
    Slow -> 0 (risque)
    Normal/Fast -> 1 (peut rembourser)
    """
    if pd.isna(refunding):
        return 0
    r = str(refunding).strip().lower()
    if r == "slow":
        return 0
    if r in ("normal", "fast"):
        return 1
    return 0  # prudence si valeur inconnue

def main():
    if not os.path.exists(DATA_PATH):
        raise FileNotFoundError(f"Fichier introuvable: {DATA_PATH}")

    df = pd.read_excel(DATA_PATH)

    missing = [c for c in FEATURES + [TARGET_COL] if c not in df.columns]
    if missing:
        raise ValueError(f"Colonnes manquantes dans le fichier: {missing}")

    df["can_repay"] = df[TARGET_COL].apply(make_binary_target)

    X = df[FEATURES].copy()
    y = df["can_repay"].astype(int)

    # Nettoyage catégoriel robuste:
    # - garder NaN pour que SimpleImputer les traite
    # - trim sur les strings uniquement
    for c in CATEGORICAL:
        X[c] = X[c].where(X[c].notna(), None)  # NaN -> None
        X[c] = X[c].apply(lambda v: v.strip() if isinstance(v, str) else v)

    categorical_pipeline = Pipeline(steps=[
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("onehot", OneHotEncoder(handle_unknown="ignore")),
    ])

    numerical_pipeline = Pipeline(steps=[
        ("imputer", SimpleImputer(strategy="median")),
    ])

    preprocessor = ColumnTransformer(
        transformers=[
            ("cat", categorical_pipeline, CATEGORICAL),
            ("num", numerical_pipeline, NUMERICAL),
        ],
        remainder="drop"
    )

    model = LogisticRegression(max_iter=2000, class_weight="balanced")

    pipe = Pipeline(steps=[
        ("preprocess", preprocessor),
        ("model", model),
    ])

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    pipe.fit(X_train, y_train)

    y_pred = pipe.predict(X_test)
    y_proba = pipe.predict_proba(X_test)[:, 1]

    print("\n=== Classification report ===")
    report = classification_report(y_test, y_pred, digits=4)
    print(report)

    try:
        auc = roc_auc_score(y_test, y_proba)
        print(f"ROC-AUC: {auc:.4f}")
    except Exception as e:
        print(f"ROC-AUC non calculé: {e}")

    os.makedirs(MODEL_DIR, exist_ok=True)
    joblib.dump(pipe, MODEL_PATH)
    print(f"\n✅ Modèle sauvegardé: {MODEL_PATH}")

if __name__ == "__main__":
    main()
