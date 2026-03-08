from __future__ import annotations

from fastapi import APIRouter

from database.schemas import RiskPredictionRequest, RiskPredictionResponse
from models.predictive_model import FailureRiskPredictor

router = APIRouter()

_predictor = FailureRiskPredictor()


@router.post("/predict-risk", response_model=RiskPredictionResponse)
async def predict_risk(payload: RiskPredictionRequest) -> RiskPredictionResponse:
    risk = _predictor.predict(payload)
    return RiskPredictionResponse(future_failure_risk=risk)
