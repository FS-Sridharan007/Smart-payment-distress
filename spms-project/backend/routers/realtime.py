from __future__ import annotations

import asyncio
import os
import time
from pathlib import Path

from fastapi import APIRouter, File, UploadFile
from fastapi.responses import JSONResponse, StreamingResponse

from database.schemas import DetectionResponse
from services.realtime_monitor import MonitorConfig, monitor
from services.hybrid_pipeline import DeteriorationContext

router = APIRouter()

_UPLOAD_DIR = Path(__file__).resolve().parent.parent / "datasets" / "uploads"


@router.post("/monitor/start")
async def start_monitoring(
    mode: str = "webcam",
    traffic_volume: float = 1000.0,
    rainfall: float = 100.0,
    temperature: float = 30.0,
    road_age: float = 8.0,
) -> dict:
    if mode not in {"webcam"}:
        return JSONResponse(status_code=400, content={"detail": "mode must be webcam"})

    ctx = DeteriorationContext(
        traffic_volume=traffic_volume,
        rainfall=rainfall,
        temperature=temperature,
        road_age=road_age,
    )
    monitor.start(MonitorConfig(source="webcam", ctx=ctx))
    return {"running": monitor.is_running(), "mode": mode}


@router.post("/monitor/start-video")
async def start_video_monitoring(
    file: UploadFile = File(...),
    traffic_volume: float = 1000.0,
    rainfall: float = 100.0,
    temperature: float = 30.0,
    road_age: float = 8.0,
) -> dict:
    _UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    suffix = Path(file.filename or "upload.mp4").suffix or ".mp4"
    out_path = _UPLOAD_DIR / f"video_{int(time.time())}{suffix}"

    content = await file.read()
    await asyncio.to_thread(out_path.write_bytes, content)

    ctx = DeteriorationContext(
        traffic_volume=traffic_volume,
        rainfall=rainfall,
        temperature=temperature,
        road_age=road_age,
    )
    monitor.start(MonitorConfig(source=str(out_path), ctx=ctx))
    return {"running": monitor.is_running(), "mode": "video", "path": str(out_path)}


@router.post("/monitor/stop")
async def stop_monitoring() -> dict:
    monitor.stop()
    return {"running": monitor.is_running()}


@router.get("/monitor/status")
async def status() -> dict:
    return {"running": monitor.is_running()}


@router.get("/monitor/latest", response_model=DetectionResponse)
async def latest() -> DetectionResponse:
    res = monitor.get_latest_results()
    if res is None:
        return DetectionResponse(detections=[], meta={"running": monitor.is_running()})
    return res


@router.get("/monitor/stream")
async def stream() -> StreamingResponse:
    async def gen():
        boundary = b"frame"
        while monitor.is_running():
            jpg = monitor.get_latest_jpeg()
            if jpg is None:
                await asyncio.sleep(0.03)
                continue

            yield b"--" + boundary + b"\r\n"
            yield b"Content-Type: image/jpeg\r\n"
            yield f"Content-Length: {len(jpg)}\r\n\r\n".encode("utf-8")
            yield jpg
            yield b"\r\n"

            await asyncio.sleep(0.03)

        yield b"--frame--\r\n"

    return StreamingResponse(gen(), media_type="multipart/x-mixed-replace; boundary=frame")
