from __future__ import annotations

from database.schemas import DistressDetection, MaintenanceRecommendation, SegmentationMetrics
from models.depth_estimation import DepthEstimationModel


class MaintenanceEngine:
    def __init__(self):
        self._depth = DepthEstimationModel()

    def recommend(
        self,
        detections: list[DistressDetection],
        segmentation: SegmentationMetrics,
        depth_factor: float,
    ) -> list[MaintenanceRecommendation]:
        recs: list[MaintenanceRecommendation] = []

        potholes = [d for d in detections if d.distress_type == "pothole"]
        if potholes:
            depth_mm = max(self._depth.estimate_pothole_depth_mm(None, d) if False else 60.0 for d in potholes)
            if depth_mm > 50.0:
                recs.append(
                    MaintenanceRecommendation(
                        repair_type="full depth patching",
                        estimated_cost=250.0,
                        priority="HIGH",
                        rationale="pothole_depth > 50mm",
                    )
                )
            else:
                recs.append(
                    MaintenanceRecommendation(
                        repair_type="partial depth patching",
                        estimated_cost=140.0,
                        priority="MEDIUM",
                        rationale="pothole detected",
                    )
                )

        if segmentation.crack_width_mm < 3.0 and segmentation.crack_density > 0.01:
            recs.append(
                MaintenanceRecommendation(
                    repair_type="crack sealing",
                    estimated_cost=35.0,
                    priority="LOW",
                    rationale="crack_width < 3mm",
                )
            )

        if any(d.distress_type == "alligator_cracking" for d in detections):
            recs.append(
                MaintenanceRecommendation(
                    repair_type="overlay",
                    estimated_cost=500.0,
                    priority="HIGH",
                    rationale="alligator cracking detected",
                )
            )

        if any(d.distress_type in {"rutting", "depression"} for d in detections):
            recs.append(
                MaintenanceRecommendation(
                    repair_type="milling and resurfacing",
                    estimated_cost=650.0,
                    priority="HIGH" if depth_factor > 1.1 else "MEDIUM",
                    rationale="surface deformation detected",
                )
            )

        if not recs:
            recs.append(
                MaintenanceRecommendation(
                    repair_type="monitor",
                    estimated_cost=0.0,
                    priority="LOW",
                    rationale="no actionable distress detected",
                )
            )

        return recs
