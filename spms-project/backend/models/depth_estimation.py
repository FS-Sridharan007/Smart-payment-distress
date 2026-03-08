from __future__ import annotations

import numpy as np

from database.schemas import DistressDetection


class DepthEstimationModel:
    def estimate_depth_factor(self, image_bgr: np.ndarray, detections: list[DistressDetection]) -> float:
        if not detections:
            return 1.0
        return 1.2

    def estimate_pothole_depth_mm(self, image_bgr: np.ndarray, detection: DistressDetection) -> float:
        h, w = image_bgr.shape[:2]
        area = max(1.0, (detection.bbox.x2 - detection.bbox.x1) * (detection.bbox.y2 - detection.bbox.y1))
        norm = area / float(max(1, h * w))
        return float(20.0 + 80.0 * min(1.0, norm))
