from __future__ import annotations

import threading
import time
from dataclasses import dataclass
from typing import Optional

import cv2
import numpy as np

from database.schemas import DetectionResponse
from services.hybrid_pipeline import DeteriorationContext, pipeline


@dataclass
class MonitorConfig:
    source: str
    frame_width: int = 960
    jpeg_quality: int = 70
    infer_every_n_frames: int = 2
    ctx: Optional[DeteriorationContext] = None


class RealtimeMonitor:
    def __init__(self):
        self._lock = threading.Lock()
        self._running = False
        self._thread: Optional[threading.Thread] = None
        self._cap: Optional[cv2.VideoCapture] = None

        self._latest_jpeg: Optional[bytes] = None
        self._latest_results: Optional[DetectionResponse] = None
        self._frame_idx = 0

    def is_running(self) -> bool:
        with self._lock:
            return self._running

    def start(self, cfg: MonitorConfig) -> None:
        with self._lock:
            if self._running:
                return
            self._running = True
            self._frame_idx = 0

        self._open_capture(cfg.source)

        self._thread = threading.Thread(target=self._loop, args=(cfg,), daemon=True)
        self._thread.start()

    def stop(self) -> None:
        with self._lock:
            self._running = False

        if self._thread is not None:
            self._thread.join(timeout=2.0)
            self._thread = None

        if self._cap is not None:
            try:
                self._cap.release()
            except Exception:
                pass
            self._cap = None

    def get_latest_jpeg(self) -> Optional[bytes]:
        with self._lock:
            return self._latest_jpeg

    def get_latest_results(self) -> Optional[DetectionResponse]:
        with self._lock:
            return self._latest_results

    def _open_capture(self, source: str) -> None:
        if self._cap is not None:
            try:
                self._cap.release()
            except Exception:
                pass
            self._cap = None

        if source == "webcam":
            self._cap = cv2.VideoCapture(0)
        else:
            self._cap = cv2.VideoCapture(source)

        if self._cap is None or not self._cap.isOpened():
            with self._lock:
                self._running = False
            raise RuntimeError(f"Unable to open video source: {source}")

    def _loop(self, cfg: MonitorConfig) -> None:
        try:
            while True:
                with self._lock:
                    if not self._running:
                        break

                assert self._cap is not None
                ok, frame = self._cap.read()
                if not ok or frame is None:
                    time.sleep(0.02)
                    continue

                frame = self._resize_keep_aspect(frame, cfg.frame_width)

                do_infer = (self._frame_idx % max(1, cfg.infer_every_n_frames)) == 0
                if do_infer:
                    results = pipeline.analyze_image(frame, ctx=cfg.ctx)
                    results.meta.update({"mode": cfg.source, "realtime": True})

                    with self._lock:
                        self._latest_results = results
                else:
                    with self._lock:
                        results = self._latest_results

                annotated = self._annotate(frame, results)
                jpeg = self._encode_jpeg(annotated, quality=cfg.jpeg_quality)

                with self._lock:
                    self._latest_jpeg = jpeg

                self._frame_idx += 1

                time.sleep(0.001)
        finally:
            with self._lock:
                self._running = False

    def _resize_keep_aspect(self, frame: np.ndarray, target_w: int) -> np.ndarray:
        h, w = frame.shape[:2]
        if w <= target_w:
            return frame
        scale = float(target_w) / float(w)
        nh = int(h * scale)
        return cv2.resize(frame, (target_w, nh), interpolation=cv2.INTER_AREA)

    def _encode_jpeg(self, frame: np.ndarray, quality: int) -> bytes:
        q = int(max(30, min(95, quality)))
        ok, buf = cv2.imencode(".jpg", frame, [int(cv2.IMWRITE_JPEG_QUALITY), q])
        if not ok:
            raise RuntimeError("Failed to encode JPEG")
        return buf.tobytes()

    def _annotate(self, frame: np.ndarray, results: Optional[DetectionResponse]) -> np.ndarray:
        out = frame.copy()

        if results is None:
            cv2.putText(out, "SPMS Monitoring: waiting for inference", (14, 28), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
            return out

        severity_score = results.severity.severity_score if results.severity else 0.0
        cv2.putText(
            out,
            f"SPMS Monitoring | severity={severity_score:.3f}",
            (14, 28),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.7,
            (255, 255, 255),
            2,
        )

        for d in results.detections:
            x1 = int(d.bbox.x1)
            y1 = int(d.bbox.y1)
            x2 = int(d.bbox.x2)
            y2 = int(d.bbox.y2)

            cv2.rectangle(out, (x1, y1), (x2, y2), (56, 189, 248), 2)
            label = f"{d.distress_type} {d.confidence:.2f}"
            cv2.putText(out, label, (x1, max(18, y1 - 8)), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (56, 189, 248), 2)

        return out


monitor = RealtimeMonitor()
