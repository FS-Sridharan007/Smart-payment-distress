from __future__ import annotations

from pathlib import Path
from typing import Any, Optional

import numpy as np

from database.schemas import BoundingBox, DistressDetection


class DistressDetectionModel:
    def __init__(self, weights_path: str | None = None):
        self.weights_path = weights_path
        self._model: Optional[Any] = None

        if weights_path:
            weights = Path(weights_path)
            if weights.exists():
                from ultralytics import YOLO

                self._model = YOLO(str(weights))

    def predict(self, image_bgr: np.ndarray) -> list[DistressDetection]:
        if self._model is None:
            return []

        results = self._model.predict(image_bgr, verbose=False)
        if not results:
            return []

        r0 = results[0]
        names = getattr(r0, "names", {})
        boxes = getattr(r0, "boxes", None)
        if boxes is None:
            return []

        out: list[DistressDetection] = []
        for b in boxes:
            cls = int(b.cls.item())
            conf = float(b.conf.item())
            xyxy = b.xyxy[0].tolist()
            label = names.get(cls, "pothole")
            out.append(
                DistressDetection(
                    distress_type=self._normalize_label(label),
                    confidence=conf,
                    bbox=BoundingBox(x1=xyxy[0], y1=xyxy[1], x2=xyxy[2], y2=xyxy[3]),
                )
            )
        return out

    def _normalize_label(self, label: str) -> str:
        m = {
            "pothole": "pothole",
            "alligator": "alligator_cracking",
            "alligator_cracking": "alligator_cracking",
            "longitudinal_crack": "longitudinal_crack",
            "transverse_crack": "transverse_crack",
            "block_cracking": "block_cracking",
            "rutting": "rutting",
            "edge_break": "edge_break",
            "raveling": "raveling",
            "joint_spalling": "joint_spalling",
            "depression": "depression",
        }
        key = label.strip().lower()
        return m.get(key, "pothole")
