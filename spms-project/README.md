# AI-Powered Smart Pavement Management System (SPMS)

## Overview
Full-stack system to detect pavement distress, estimate severity, compute Pavement Health Index (PHI), recommend maintenance actions, predict future risk, and visualize results.

## Folder structure
- `backend/`: FastAPI + MongoDB + AI/ML placeholders
- `frontend/`: React (Vite) + Tailwind + Framer Motion + Leaflet dashboard

## Local run

### 1) Backend (FastAPI)

1. Create a virtual environment.
2. Install dependencies:

```bash
pip install -r backend/requirements.txt
```

3. (Optional) Create `backend/.env`:

```env
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB=spms
```

4. Run the API:

```bash
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

API docs:
- Swagger: `http://127.0.0.1:8000/docs`

Key endpoints:
- `POST /api/detect` (multipart file)
- `POST /api/predict-risk` (JSON)
- `POST /api/citizen-reports` (JSON)
- `GET /api/citizen-reports`
- Realtime monitoring:
  - `POST /api/monitor/start?mode=webcam`
  - `POST /api/monitor/start-video` (multipart file)
  - `POST /api/monitor/stop`
  - `GET /api/monitor/status`
  - `GET /api/monitor/latest`
  - `GET /api/monitor/stream` (MJPEG)
- Hardware integration placeholders:
  - `POST /api/drone-input`
  - `POST /api/vehicle-camera`
  - `POST /api/iot-sensor-data`

### 2) Frontend (React)

From `frontend/`:

```bash
npm install
npm run dev
```

Frontend URL:
- `http://127.0.0.1:5173`

To point the frontend to a different backend base URL, set:

```bash
set VITE_API_BASE=http://127.0.0.1:8000/api
```

(or create `frontend/.env` with `VITE_API_BASE=...`).

## Example dataset format
Place your raw samples in `backend/datasets/`.

Recommended formats:

### Detection labels (YOLO)
- Images: `backend/datasets/images/train/*.jpg`
- Labels: `backend/datasets/labels/train/*.txt`

Each `.txt` per image:

```
<class_id> <x_center> <y_center> <width> <height>
```

(normalized 0..1).

### Segmentation labels
- Images: `backend/datasets/seg/images/*.png`
- Masks: `backend/datasets/seg/masks/*.png`

Masks are binary (crack=1, background=0).

## Notes
- Current AI modules are **placeholders**: YOLO and segmentation can run once you place real weights into `backend/trained_models/` and wire paths into the model constructors.
- PHI formula implemented:
  - `PHI = 100 - (severity_weight × severity_score × distress_density)`
  - Bands: `Good` (80–100), `Moderate` (50–79), `Critical` (0–49)

## Realtime monitoring (OpenCV + YOLOv8)

The dashboard includes a **Live Monitoring** panel with two modes:

- **Dataset image testing**
  - Select an image
  - Click `Run dataset test`
  - This calls `POST /api/detect` and shows:
    - distress type
    - confidence
    - severity score

- **Live webcam monitoring**
  - (Optional) choose a video file to monitor
  - Click `Start monitoring`
  - Backend will capture frames (webcam or video), run per-frame detection, and stream annotated frames.

Streaming:
- Frontend displays `GET /api/monitor/stream` as an MJPEG feed.
- Live results are polled from `GET /api/monitor/latest`.

Performance knobs (backend defaults):
- Frame resize for faster inference
- Inference every N frames (frame skipping)
- JPEG quality (smaller frames = lower latency)
