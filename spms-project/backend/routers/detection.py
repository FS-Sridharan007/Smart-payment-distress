from __future__ import annotations

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from database.schemas import DetectionResponse
from services.hybrid_pipeline import DeteriorationContext, pipeline
from utils.image_preprocessing import decode_image_bytes

router = APIRouter()


@router.post("/detect", response_model=DetectionResponse)
async def detect_distress(
    file: UploadFile = File(...),
    traffic_volume: float = Form(1000.0),
    rainfall: float = Form(100.0),
    temperature: float = Form(30.0),
    road_age: float = Form(8.0),
) -> DetectionResponse:
    content = await file.read()
    try:
        image = decode_image_bytes(content)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    ctx = DeteriorationContext(
        traffic_volume=traffic_volume,
        rainfall=rainfall,
        temperature=temperature,
        road_age=road_age,
    )
    res = pipeline.analyze_image(image, ctx=ctx, filename=file.filename)
    res.meta.update({"filename": file.filename, "content_type": file.content_type})
    return res
