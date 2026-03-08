from __future__ import annotations

from fastapi import APIRouter

from database.schemas import DetectionResponse, MaintenanceRecommendation, SegmentationMetrics
from services.maintenance_engine import MaintenanceEngine

router = APIRouter()

_engine = MaintenanceEngine()


@router.post("/maintenance/recommend", response_model=list[MaintenanceRecommendation])
async def recommend(payload: DetectionResponse) -> list[MaintenanceRecommendation]:
    segmentation = payload.segmentation or SegmentationMetrics(
        crack_density=0.0,
        crack_width_mm=0.0,
        affected_area_pct=0.0,
    )
    return _engine.recommend(   
        detections=payload.detections,
        segmentation=segmentation,
        depth_factor=1.0,
    )
