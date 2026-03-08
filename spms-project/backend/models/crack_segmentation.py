from __future__ import annotations

from pathlib import Path
from typing import Optional

import cv2
import numpy as np

from database.schemas import SegmentationMetrics


class CrackSegmentationModel:
    def __init__(self, weights_path: str | None = None):
        self.weights_path = weights_path
        self._loaded = False

        if weights_path:
            if Path(weights_path).exists():
                self._loaded = True

    def segment(self, image_bgr: np.ndarray) -> SegmentationMetrics:
        gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)
        blur = cv2.GaussianBlur(gray, (5, 5), 0)
        edges = cv2.Canny(blur, 50, 150)

        crack_pixels = float(np.count_nonzero(edges))
        total_pixels = float(edges.size)

        crack_density = 0.0 if total_pixels == 0 else min(1.0, crack_pixels / total_pixels)
        affected_area_pct = min(100.0, crack_density * 100.0)
        crack_width_mm = 1.0 + (crack_density * 5.0)

        return SegmentationMetrics(
            crack_density=float(crack_density),
            crack_width_mm=float(crack_width_mm),
            affected_area_pct=float(affected_area_pct),
        )
