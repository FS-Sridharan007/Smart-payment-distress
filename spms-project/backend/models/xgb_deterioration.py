from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Optional

import numpy as np


@dataclass
class DeteriorationOutput:
    deterioration_risk: float
    remaining_service_life_years: float


class XGBoostDeteriorationModel:
    def __init__(self, model_path: str | None = None):
        self.model_path = model_path
        self._booster = None

        if model_path:
            p = Path(model_path)
            if p.exists():
                try:
                    import xgboost as xgb

                    booster = xgb.Booster()
                    booster.load_model(str(p))
                    self._booster = booster
                except Exception:
                    self._booster = None

    def predict(
        self,
        traffic_volume: float,
        rainfall: float,
        temperature: float,
        road_age: float,
        distress_score: float,
    ) -> DeteriorationOutput:
        x = np.array([[traffic_volume, rainfall, temperature, road_age, distress_score]], dtype=float)

        if self._booster is not None:
            import xgboost as xgb

            d = xgb.DMatrix(x)
            y = self._booster.predict(d)
            risk = float(y[0])
            risk = max(0.0, min(100.0, risk))
        else:
            w = np.array([0.10, 0.18, 0.05, 0.22, 0.45], dtype=float)
            raw = float(np.dot(x[0], w))
            risk = 100.0 * (1.0 / (1.0 + np.exp(-0.01 * (raw - 50.0))))
            risk = float(max(0.0, min(100.0, risk)))

        remaining = float(max(0.5, 15.0 - (risk / 10.0) - (road_age * 0.25)))
        return DeteriorationOutput(deterioration_risk=risk, remaining_service_life_years=remaining)
