from __future__ import annotations

from dataclasses import dataclass

import numpy as np

from database.schemas import RiskPredictionRequest


@dataclass
class FailureRiskPredictor:
    def __post_init__(self) -> None:
        self._fitted = False

    def predict(self, payload: RiskPredictionRequest) -> float:
        x = np.array(
            [
                payload.traffic_volume,
                payload.rainfall,
                payload.temperature,
                payload.road_age,
                payload.current_distress_score,
            ],
            dtype=float,
        )

        weights = np.array([0.12, 0.20, 0.05, 0.18, 0.45], dtype=float)
        score = float(np.dot(x, weights))

        scaled = 100.0 * (1.0 / (1.0 + np.exp(-0.01 * (score - 50.0))))
        return float(max(0.0, min(100.0, scaled)))
