"""
MindGuard ML Model Trainer
--------------------------
Generates synthetic student mental health data and trains a Random Forest
classifier to predict risk levels (Low, Medium, High, Critical).

Run once before starting the FastAPI server:
    python train_model.py
"""

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score
from sklearn.preprocessing import LabelEncoder
import joblib
import os

# ── Reproducibility ──────────────────────────────────────────────────────────
np.random.seed(42)
N = 2000  # number of synthetic student records

# ── Generate synthetic data ───────────────────────────────────────────────────
def generate_data(n):
    stress       = np.random.beta(2, 2, n) * 10          # 0-10
    anxiety      = np.random.beta(2, 2, n) * 10
    depression   = np.random.beta(1.8, 2.2, n) * 10
    work_life    = np.random.beta(2.5, 2, n) * 10        # higher = better
    social       = np.random.beta(2.5, 2, n) * 10        # higher = better
    sleep        = np.random.beta(2.5, 2, n) * 10        # higher = better
    work_hours   = np.random.normal(42, 8, n).clip(20, 80)
    age          = np.random.randint(18, 35, n).astype(float)

    # Composite risk score (ground truth for labelling)
    raw_risk = (
        stress      * 0.25 +
        anxiety     * 0.25 +
        depression  * 0.30 +
        (10 - work_life) * 0.10 +
        (10 - social)    * 0.05 +
        (10 - sleep)     * 0.05 +
        np.where(work_hours > 50, (work_hours - 50) * 0.05, 0)
    )

    # Add realistic noise
    raw_risk += np.random.normal(0, 0.4, n)
    raw_risk  = raw_risk.clip(0, 10)

    # Label
    def label(score):
        if score >= 7.5: return "Critical"
        if score >= 5.5: return "High"
        if score >= 3.5: return "Medium"
        return "Low"

    risk_level = np.array([label(s) for s in raw_risk])

    df = pd.DataFrame({
        "stress_level":      stress.round(2),
        "anxiety_score":     anxiety.round(2),
        "depression_score":  depression.round(2),
        "work_life_balance": work_life.round(2),
        "social_support":    social.round(2),
        "sleep_quality":     sleep.round(2),
        "work_hours_per_week": work_hours.round(0),
        "age":               age,
        "risk_score":        raw_risk.round(2),
        "risk_level":        risk_level
    })
    return df

# ── Build & train ─────────────────────────────────────────────────────────────
print("Generating synthetic student dataset...")
df = generate_data(N)
print(f"  Dataset shape : {df.shape}")
print(f"  Label distribution:\n{df['risk_level'].value_counts()}\n")

FEATURES = [
    "stress_level", "anxiety_score", "depression_score",
    "work_life_balance", "social_support", "sleep_quality",
    "work_hours_per_week", "age"
]

X = df[FEATURES]
y = df["risk_level"]

le = LabelEncoder()
y_enc = le.fit_transform(y)

X_train, X_test, y_train, y_test = train_test_split(
    X, y_enc, test_size=0.2, random_state=42, stratify=y_enc
)

print("Training Random Forest model...")
model = RandomForestClassifier(
    n_estimators=200,
    max_depth=12,
    min_samples_split=5,
    min_samples_leaf=2,
    class_weight="balanced",
    random_state=42,
    n_jobs=-1
)
model.fit(X_train, y_train)

# ── Evaluate ──────────────────────────────────────────────────────────────────
y_pred = model.predict(X_test)
acc = accuracy_score(y_test, y_pred)
print(f"\nModel Accuracy: {acc * 100:.2f}%")
print("\nClassification Report:")
print(classification_report(y_test, y_pred, target_names=le.classes_))

# ── Feature importance ────────────────────────────────────────────────────────
importances = dict(zip(FEATURES, model.feature_importances_.round(4)))
print("Feature Importances:")
for feat, imp in sorted(importances.items(), key=lambda x: -x[1]):
    bar = "█" * int(imp * 40)
    print(f"  {feat:<25} {imp:.4f}  {bar}")

# ── Save ──────────────────────────────────────────────────────────────────────
joblib.dump(model, "model.pkl")
joblib.dump(le,    "label_encoder.pkl")
joblib.dump(importances, "feature_importances.pkl")
print("\nModel saved to model.pkl")
print("Label encoder saved to label_encoder.pkl")
print("Feature importances saved to feature_importances.pkl")
print("\nDone! You can now start the API with:  uvicorn main:app --reload --port 8000")
