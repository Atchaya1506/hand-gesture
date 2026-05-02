"""
Air Doodle — FastAPI Backend
Provides /ws WebSocket endpoint for real-time hand-landmark streaming
when the frontend cannot load MediaPipe directly via CDN (fallback server-side tracking).

Primary tracking path: Browser-side MediaPipe (CDN).
Fallback:              This server processes webcam frames sent as JPEG bytes
                       over WebSocket and returns JSON landmarks.
"""
from __future__ import annotations
import asyncio, base64, json, logging
from io import BytesIO
from typing import Optional

import cv2
import mediapipe as mp
import numpy as np
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ── Logging ──────────────────────────────────────────────────────────────────
logging.basicConfig(level=logging.INFO, format="%(asctime)s | %(levelname)s | %(message)s")
log = logging.getLogger("air-doodle")

# ── FastAPI app ───────────────────────────────────────────────────────────────
app = FastAPI(title="Air Doodle API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── MediaPipe Hands ───────────────────────────────────────────────────────────
mp_hands    = mp.solutions.hands
mp_drawing  = mp.solutions.drawing_utils

# Shared hands model (re-used across requests for performance)
_hands: Optional[mp_hands.Hands] = None

def get_hands_model() -> mp_hands.Hands:
    global _hands
    if _hands is None:
        _hands = mp_hands.Hands(
            static_image_mode=False,
            max_num_hands=1,
            model_complexity=1,
            min_detection_confidence=0.75,
            min_tracking_confidence=0.75,
        )
    return _hands


# ── Helper: decode base64/JPEG frame → landmarks JSON ────────────────────────
def process_frame(frame_bytes: bytes) -> dict:
    """
    Decode a JPEG frame and run MediaPipe hand detection.
    Returns dict with `landmarks` list or `error` key.
    """
    nparr  = np.frombuffer(frame_bytes, np.uint8)
    img    = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if img is None:
        return {"error": "Failed to decode image"}

    img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    hands   = get_hands_model()
    results = hands.process(img_rgb)

    if not results.multi_hand_landmarks:
        return {"landmarks": None, "handedness": None}

    lm_list = []
    for lm in results.multi_hand_landmarks[0].landmark:
        lm_list.append({"x": lm.x, "y": lm.y, "z": lm.z})

    handedness = None
    if results.multi_handedness:
        handedness = results.multi_handedness[0].classification[0].label

    return {"landmarks": lm_list, "handedness": handedness}


# ── REST endpoints ────────────────────────────────────────────────────────────
@app.get("/health")
async def health():
    return {"status": "ok", "model": "mediapipe-hands", "version": "1.0.0"}


class FrameRequest(BaseModel):
    image: str  # base64-encoded JPEG


@app.post("/process-frame")
async def process_frame_endpoint(req: FrameRequest):
    """
    REST fallback: POST a base64-encoded JPEG, get hand landmarks back.
    """
    try:
        img_bytes = base64.b64decode(req.image)
        result    = await asyncio.get_event_loop().run_in_executor(
            None, process_frame, img_bytes
        )
        return result
    except Exception as e:
        log.error("process_frame error: %s", e)
        return {"error": str(e)}


# ── WebSocket endpoint ────────────────────────────────────────────────────────
@app.websocket("/ws/hand-tracking")
async def ws_hand_tracking(ws: WebSocket):
    """
    WebSocket for low-latency frame streaming.
    Client sends binary JPEG frames; server responds with JSON landmarks.
    """
    await ws.accept()
    log.info("WebSocket client connected")
    loop = asyncio.get_event_loop()

    try:
        while True:
            data = await ws.receive()

            # Accept binary frames or base64 text
            if "bytes" in data and data["bytes"]:
                frame_bytes = data["bytes"]
            elif "text" in data and data["text"]:
                try:
                    frame_bytes = base64.b64decode(data["text"])
                except Exception:
                    await ws.send_text(json.dumps({"error": "invalid base64"}))
                    continue
            else:
                continue

            result = await loop.run_in_executor(None, process_frame, frame_bytes)
            await ws.send_text(json.dumps(result))

    except WebSocketDisconnect:
        log.info("WebSocket client disconnected")
    except Exception as e:
        log.error("WebSocket error: %s", e)
        try:
            await ws.send_text(json.dumps({"error": str(e)}))
        except Exception:
            pass


# ── Entry point ───────────────────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True, log_level="info")
