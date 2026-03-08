from __future__ import annotations

from database.schemas import PHIResult, SegmentationMetrics, SeverityResult


class SeverityEstimator:
    def estimate(self, segmentation: SegmentationMetrics, depth_factor: float) -> SeverityResult:
        area_percentage = segmentation.affected_area_pct / 100.0
        crack_width = segmentation.crack_width_mm
        severity_score = float(area_percentage * crack_width * float(depth_factor))

        if severity_score < 0.75:
            level = "LOW"
        elif severity_score < 2.0:
            level = "MEDIUM"
        else:
            level = "HIGH"

        return SeverityResult(severity_score=severity_score, severity_level=level)


class PHICalculator:
    def __init__(self, severity_weight: float = 30.0):
        self.severity_weight = float(severity_weight)

    def compute(self, severity_score: float, distress_density: float) -> PHIResult:
        phi = 100.0 - (self.severity_weight * float(severity_score) * float(distress_density))
        phi = float(max(0.0, min(100.0, phi)))

        if phi >= 80.0:
            band = "Good"
        elif phi >= 50.0:
            band = "Moderate"
        else:
            band = "Critical"

        return PHIResult(phi=phi, band=band)
