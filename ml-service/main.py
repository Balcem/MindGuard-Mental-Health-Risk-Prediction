"""
MindGuard ML Prediction API
----------------------------
FastAPI server that loads the trained Random Forest model and exposes:

  POST /predict          → predict risk for a single patient
  POST /predict/batch    → predict for a list of patients
  GET  /feature-importance → return model feature weights
  GET  /health           → health check

Start with:
    uvicorn main:app --reload --port 8000
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List
import joblib
import numpy as np
import os

# ── Load model artifacts ──────────────────────────────────────────────────────
MODEL_PATH   = "model.pkl"
ENCODER_PATH = "label_encoder.pkl"
IMPORTANCE_PATH = "feature_importances.pkl"

if not os.path.exists(MODEL_PATH):
    raise RuntimeError(
        "model.pkl not found. Please run  python train_model.py  first."
    )

model    = joblib.load(MODEL_PATH)
encoder  = joblib.load(ENCODER_PATH)
feat_imp = joblib.load(IMPORTANCE_PATH)

FEATURES = [
    "stress_level", "anxiety_score", "depression_score",
    "work_life_balance", "social_support", "sleep_quality",
    "work_hours_per_week", "age"
]

# ── Risk score helper ─────────────────────────────────────────────────────────
def compute_risk_score(data: dict) -> float:
    """Weighted formula used as the continuous risk score (0-10)."""
    score = (
        data["stress_level"]      * 0.25 +
        data["anxiety_score"]     * 0.25 +
        data["depression_score"]  * 0.30 +
        (10 - data["work_life_balance"]) * 0.10 +
        (10 - data["social_support"])    * 0.05 +
        (10 - data["sleep_quality"])     * 0.05
    )
    if data["work_hours_per_week"] > 50:
        score += (data["work_hours_per_week"] - 50) * 0.03
    return round(min(max(score, 0), 10), 2)

# ── Schemas ───────────────────────────────────────────────────────────────────
class PatientInput(BaseModel):
    stress_level:        float = Field(..., ge=0, le=10)
    anxiety_score:       float = Field(..., ge=0, le=10)
    depression_score:    float = Field(..., ge=0, le=10)
    work_life_balance:   float = Field(..., ge=0, le=10)
    social_support:      float = Field(..., ge=0, le=10)
    sleep_quality:       float = Field(..., ge=0, le=10)
    work_hours_per_week: float = Field(..., ge=0, le=100)
    age:                 float = Field(..., ge=10, le=100)

class PredictionResult(BaseModel):
    risk_level:   str
    risk_score:   float
    confidence:   float
    probabilities: dict

class BatchInput(BaseModel):
    patients: List[PatientInput]

# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="MindGuard ML API",
    description="Random Forest mental health risk prediction service",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/health")
def health():
    return {
        "status": "ok",
        "model": "RandomForestClassifier",
        "classes": list(encoder.classes_)
    }

@app.post("/predict", response_model=PredictionResult)
def predict(patient: PatientInput):
    data = patient.model_dump()
    X = np.array([[data[f] for f in FEATURES]])

    pred_enc   = model.predict(X)[0]
    proba      = model.predict_proba(X)[0]
    risk_level = encoder.inverse_transform([pred_enc])[0]
    confidence = round(float(proba.max()) * 100, 1)
    risk_score = compute_risk_score(data)

    probabilities = {
        cls: round(float(p) * 100, 1)
        for cls, p in zip(encoder.classes_, proba)
    }

    return PredictionResult(
        risk_level=risk_level,
        risk_score=risk_score,
        confidence=confidence,
        probabilities=probabilities
    )

@app.post("/predict/batch")
def predict_batch(batch: BatchInput):
    results = []
    for patient in batch.patients:
        results.append(predict(patient))
    return {"predictions": results, "count": len(results)}

@app.get("/feature-importance")
def feature_importance():
    total = sum(feat_imp.values())
    return {
        "features": [
            {
                "feature": feat,
                "importance": round(imp * 100 / total, 2),
                "raw": imp
            }
            for feat, imp in sorted(feat_imp.items(), key=lambda x: -x[1])
        ]
    }
