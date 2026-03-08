from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Optional

import cv2
import numpy as np


@dataclass
class CNNSeverityOutput:
    crack_density: float
    severity_score: float
    severity_level: str


class CNNSeverityModel:
    def __init__(self, weights_path: str | None = None):
        self.weights_path = weights_path
        self._loaded = False

        if weights_path:
            if Path(weights_path).exists():
                self._loaded = True

    def analyze_crop(self, crop_bgr: np.ndarray) -> CNNSeverityOutput:
        gray = cv2.cvtColor(crop_bgr, cv2.COLOR_BGR2GRAY)
        gray = cv2.GaussianBlur(gray, (5, 5), 0)
        edges = cv2.Canny(gray, 50, 150)

        crack_pixels = float(np.count_nonzero(edges))
        total = float(edges.size) if edges.size else 1.0
        density = max(0.0, min(1.0, crack_pixels / total))

        severity_score = float(density * 5.0)
        if severity_score < 1.0:
            level = "LOW"
        elif severity_score < 2.5:
            level = "MEDIUM"
        else:
            level = "HIGH"

        return CNNSeverityOutput(crack_density=float(density), severity_score=severity_score, severity_level=level)
