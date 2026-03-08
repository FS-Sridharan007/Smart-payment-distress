from __future__ import annotations

from datetime import datetime
from typing import Any, List, Literal, Optional

from pydantic import BaseModel, Field


DistressType = Literal[
    "pothole",
    "alligator_cracking",
    "longitudinal_crack",
    "transverse_crack",
    "block_cracking",
    "rutting",
    "edge_break",
    "raveling",
    "joint_spalling",
    "depression",
]


class BoundingBox(BaseModel):
    x1: float
    y1: float
    x2: float
    y2: float


class DistressDetection(BaseModel):
    distress_type: DistressType
    confidence: float = Field(ge=0.0, le=1.0)
    bbox: BoundingBox


class SegmentationMetrics(BaseModel):
    crack_density: float = Field(ge=0.0, le=1.0)
    crack_width_mm: float = Field(ge=0.0)
    affected_area_pct: float = Field(ge=0.0, le=100.0)


class SeverityResult(BaseModel):
    severity_score: float = Field(ge=0.0)
    severity_level: Literal["LOW", "MEDIUM", "HIGH"]


class PHIResult(BaseModel):
    phi: float = Field(ge=0.0, le=100.0)
    band: Literal["Good", "Moderate", "Critical"]


class CNNSeverityMetrics(BaseModel):
    crack_density: float = Field(ge=0.0, le=1.0)
    cnn_severity_score: float = Field(ge=0.0)
    cnn_severity_level: Literal["LOW", "MEDIUM", "HIGH"]


class DeteriorationPrediction(BaseModel):
    deterioration_risk: float = Field(ge=0.0, le=100.0)
    remaining_service_life_years: float = Field(ge=0.0)


class MaintenanceRecommendation(BaseModel):
    repair_type: str
    estimated_cost: float = Field(ge=0.0)
    priority: Literal["LOW", "MEDIUM", "HIGH"]
    rationale: str


class DetectionResponse(BaseModel):
    detections: List[DistressDetection]
    segmentation: Optional[SegmentationMetrics] = None
    severity: Optional[SeverityResult] = None
    phi: Optional[PHIResult] = None
    maintenance: Optional[List[MaintenanceRecommendation]] = None
    cnn: Optional[CNNSeverityMetrics] = None
    deterioration: Optional[DeteriorationPrediction] = None
    meta: dict[str, Any] = Field(default_factory=dict)


class CitizenReportCreate(BaseModel):
    image_base64: str
    lat: float
    lon: float
    comment: Optional[str] = None


class CitizenReportInDB(BaseModel):
    id: str = Field(alias="_id")
    created_at: datetime
    lat: float
    lon: float
    comment: Optional[str] = None
    verification: Optional[DetectionResponse] = None


class RiskPredictionRequest(BaseModel):
    traffic_volume: float
    rainfall: float
    temperature: float
    road_age: float
    current_distress_score: float


class RiskPredictionResponse(BaseModel):
    future_failure_risk: float = Field(ge=0.0, le=100.0)
