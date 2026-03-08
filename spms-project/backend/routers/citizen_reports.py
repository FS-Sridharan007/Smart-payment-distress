from __future__ import annotations

from datetime import datetime
from typing import Any

from fastapi import APIRouter
from bson import ObjectId

from database.mongodb import get_db
from database.schemas import CitizenReportCreate, CitizenReportInDB, DetectionResponse
from models.crack_segmentation import CrackSegmentationModel
from models.depth_estimation import DepthEstimationModel
from models.distress_detection import DistressDetectionModel
from services.maintenance_engine import MaintenanceEngine
from services.phi_calculator import PHICalculator, SeverityEstimator
from utils.image_preprocessing import decode_base64_image

router = APIRouter()

_detector = DistressDetectionModel()
_segmenter = CrackSegmentationModel()
_depth = DepthEstimationModel()
_severity = SeverityEstimator()
_phi = PHICalculator()
_maint = MaintenanceEngine()


@router.post("/citizen-reports", response_model=CitizenReportInDB)
async def create_report(payload: CitizenReportCreate) -> CitizenReportInDB:
    image = decode_base64_image(payload.image_base64)

    detections = _detector.predict(image)
    seg = _segmenter.segment(image)
    depth_factor = _depth.estimate_depth_factor(image, detections)

    severity = _severity.estimate(segmentation=seg, depth_factor=depth_factor)
    phi = _phi.compute(severity_score=severity.severity_score, distress_density=seg.crack_density)
    recs = _maint.recommend(detections=detections, segmentation=seg, depth_factor=depth_factor)

    verification = DetectionResponse(
        detections=detections,
        segmentation=seg,
        severity=severity,
        phi=phi,
        maintenance=recs,
        meta={"source": "citizen_report"},
    )

    doc: dict[str, Any] = {
        "created_at": datetime.utcnow(),
        "lat": payload.lat,
        "lon": payload.lon,
        "comment": payload.comment,
        "verification": verification.model_dump(by_alias=True),
    }

    db = get_db()
    result = await db["citizen_reports"].insert_one(doc)
    doc["_id"] = str(result.inserted_id)

    return CitizenReportInDB(**doc)


@router.get("/citizen-reports", response_model=list[CitizenReportInDB])
async def list_reports(limit: int = 50) -> list[CitizenReportInDB]:
    db = get_db()
    cursor = db["citizen_reports"].find({}).sort("created_at", -1).limit(limit)
    out: list[CitizenReportInDB] = []
    async for doc in cursor:
        doc["_id"] = str(doc["_id"]) if isinstance(doc.get("_id"), ObjectId) else doc.get("_id")
        out.append(CitizenReportInDB(**doc))
    return out
