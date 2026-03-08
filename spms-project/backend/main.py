from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database.mongodb import close_mongo, connect_mongo
from routers import citizen_reports, detection, maintenance, prediction, realtime

app = FastAPI(title="AI-Powered Smart Pavement Management System (SPMS)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def _startup() -> None:
    await connect_mongo()


@app.on_event("shutdown")
async def _shutdown() -> None:
    await close_mongo()


app.include_router(detection.router, prefix="/api", tags=["Detection"])
app.include_router(prediction.router, prefix="/api", tags=["Prediction"])
app.include_router(maintenance.router, prefix="/api", tags=["Maintenance"])
app.include_router(citizen_reports.router, prefix="/api", tags=["CitizenReports"])
app.include_router(realtime.router, prefix="/api", tags=["RealtimeMonitoring"])


@app.post("/api/drone-input")
async def drone_input(payload: dict) -> dict:
    return {"status": "accepted", "source": "drone", "payload": payload}


@app.post("/api/vehicle-camera")
async def vehicle_camera(payload: dict) -> dict:
    return {"status": "accepted", "source": "vehicle_camera", "payload": payload}


@app.post("/api/iot-sensor-data")
async def iot_sensor_data(payload: dict) -> dict:
    return {"status": "accepted", "source": "iot_sensor", "payload": payload}
