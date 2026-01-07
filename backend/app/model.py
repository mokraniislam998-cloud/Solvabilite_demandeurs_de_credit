import os
import joblib
import pandas as pd
from typing import Tuple

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # backend/
MODEL_PATH = os.path.join(BASE_DIR, "models", "model.joblib")

FEATURES = [
    "Reason", "Marital_status", "Title", "Spouse_title",
    "Guarantee", "Insurance", "Housing", "Housing_type", "Job",
    "Children", "Bank_seniority", "Wages", "Spouse_Wages",
    "Family_count", "Income_per_head", "Rent", "Age",
    "Current_loans", "Loan_Length"
]

class ModelService:
    def __init__(self):
        self.pipe = None

    def load(self):
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(
                f"Modèle introuvable: {MODEL_PATH}. Lance d'abord: python train.py"
            )
        self.pipe = joblib.load(MODEL_PATH)

    def predict(self, payload: dict) -> Tuple[float, int]:
        if self.pipe is None:
            raise RuntimeError("Modèle non chargé")

        row = {k: payload.get(k, None) for k in FEATURES}
        X = pd.DataFrame([row], columns=FEATURES)

        proba = float(self.pipe.predict_proba(X)[:, 1][0])
        pred = int(proba >= 0.5)
        return proba, pred


# 👇 AJOUT IMPORTANT
def risk_level_from_proba(proba: float) -> str:
    risk = 1.0 - proba
    if risk < 0.25:
        return "FAIBLE"
    if risk < 0.5:
        return "MOYEN"
    return "ELEVEE"
