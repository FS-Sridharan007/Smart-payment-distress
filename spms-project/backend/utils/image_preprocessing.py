from __future__ import annotations

import base64

import cv2
import numpy as np


def decode_image_bytes(content: bytes) -> np.ndarray:
    arr = np.frombuffer(content, dtype=np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError("Invalid image bytes")
    return img


def decode_base64_image(image_base64: str) -> np.ndarray:
    raw = base64.b64decode(image_base64)
    return decode_image_bytes(raw)
