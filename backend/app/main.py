from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .schemas import PredictRequest, PredictResponse
from .model import ModelService, risk_level_from_proba

app = FastAPI(title="Credit Repayment Predictor", version="1.0.0")

# CORS (frontend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # en prod: mets l'URL exacte du front
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model_service = ModelService()

@app.on_event("startup")
def startup():
    model_service.load()

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/predict", response_model=PredictResponse)
def predict(req: PredictRequest):
    payload = req.model_dump()

    # Normalisation simple des strings
    for k, v in payload.items():
        if isinstance(v, str):
            payload[k] = v.strip()

    proba, pred = model_service.predict(payload)

    decision = "PEUT_REMBOURSER" if pred == 1 else "RISQUE"
    risk_level = risk_level_from_proba(proba)

    return PredictResponse(
        decision=decision,
        probability=round(proba, 4),
        risk_level=risk_level
    )
