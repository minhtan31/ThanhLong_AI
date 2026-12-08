# ============================================================
# main.py - FastAPI Backend cho nhận diện chất lượng thanh long
# Model: YOLO11s
# Classes: defective, fresh, immature
# ============================================================

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware

from ultralytics import YOLO

import cv2
import numpy as np
import os
import re
import uuid
import time
import base64
import asyncio
import logging
from contextlib import asynccontextmanager
from concurrent.futures import ThreadPoolExecutor
from typing import Dict, List, Optional
import uvicorn


# ============================================================
# 1. LOGGING
# ============================================================

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# ============================================================
# 2. CONFIG
# ============================================================

MODEL_PATH = "best.pt"

UPLOAD_DIR = "uploads"
OUTPUT_DIR = "outputs"

CONF_THRESHOLD = 0.48
IOU_THRESHOLD = 0.7
IMG_SIZE = 640

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB

# Lọc box nhỏ quá để giảm nhận nhầm vật thể lạ
MIN_BOX_AREA_RATIO = 0.003

# Lọc box quá méo bất thường
MIN_ASPECT_RATIO = 0.3
MAX_ASPECT_RATIO = 3.5

ALLOWED_IMAGE_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp"
}

VALID_CLASSES = {
    "defective",
    "fresh",
    "immature"
}

CLASS_INFO = {
    "defective": {
        "label_vi": "Thanh long hư/lỗi",
        "emoji": "⚠️",
        "color": (68, 68, 239)  # #EF4444 - BGR
    },
    "fresh": {
        "label_vi": "Thanh long tươi",
        "emoji": "✅",
        "color": (94, 197, 34)  # #22C55E - BGR
    },
    "immature": {
        "label_vi": "Thanh long non",
        "emoji": "🟡",
        "color": (11, 158, 245)  # #F59E0B - BGR
    }
}


# ============================================================
# 3. GLOBAL MODEL
# ============================================================

model = None
model_loaded = False

# Với demo đồ án, max_workers=1 ổn định hơn
executor = ThreadPoolExecutor(max_workers=1)


# ============================================================
# 4. LOAD MODEL
# ============================================================

async def load_model():
    """
    Load YOLO model một lần khi server khởi động.
    """
    global model, model_loaded

    try:
        logger.info("🚀 Đang load YOLO11s model...")

        if not os.path.exists(MODEL_PATH):
            logger.error(f"❌ Không tìm thấy model tại: {MODEL_PATH}")
            model_loaded = False
            return

        loop = asyncio.get_event_loop()

        model = await loop.run_in_executor(
            executor,
            YOLO,
            MODEL_PATH
        )

        logger.info(f"✅ Model names: {model.names}")

        # Warm-up model để lần predict đầu không bị chậm
        dummy_img = np.zeros((640, 640, 3), dtype=np.uint8)

        await loop.run_in_executor(
            executor,
            lambda: model.predict(
                source=dummy_img,
                conf=CONF_THRESHOLD,
                iou=IOU_THRESHOLD,
                imgsz=IMG_SIZE,
                verbose=False
            )
        )

        model_loaded = True
        logger.info("✅ Model đã load và warm-up thành công.")

    except Exception as e:
        logger.error(f"❌ Lỗi load model: {str(e)}")
        model_loaded = False


# ============================================================
# 5. APP LIFESPAN
# ============================================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("🚀 Starting Dragon Fruit FastAPI...")

    os.makedirs(UPLOAD_DIR, exist_ok=True)
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    await load_model()

    yield

    logger.info("🛑 Shutting down API...")
    executor.shutdown(wait=True)


# ============================================================
# 6. INIT FASTAPI APP
# ============================================================

app = FastAPI(
    title="Dragon Fruit Quality Detection API",
    description="FastAPI backend sử dụng YOLO11s để nhận diện và phân loại chất lượng quả thanh long.",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# 7. HELPER FUNCTIONS
# ============================================================

def validate_upload_file(file: UploadFile):
    """
    Kiểm tra định dạng file upload.
    """
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=400,
            detail="File phải là ảnh JPG, JPEG, PNG hoặc WEBP."
        )


def validate_file_size(file_bytes: bytes):
    """
    Giới hạn dung lượng file upload.
    """
    if len(file_bytes) == 0:
        raise HTTPException(
            status_code=400,
            detail="File ảnh rỗng."
        )

    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="Ảnh quá lớn. Vui lòng upload ảnh nhỏ hơn 10MB."
        )


def decode_image(file_bytes: bytes) -> np.ndarray:
    """
    Chuyển bytes ảnh upload thành ảnh OpenCV.
    """
    nparr = np.frombuffer(file_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if img is None:
        raise HTTPException(
            status_code=400,
            detail="Không thể đọc ảnh. File ảnh không hợp lệ."
        )

    return img


def is_valid_box(
    x1: int,
    y1: int,
    x2: int,
    y2: int,
    img_w: int,
    img_h: int
) -> bool:
    """
    Lọc bounding box quá nhỏ hoặc quá méo.
    Mục tiêu: giảm nhận nhầm tay, vật thể nhỏ, nền.
    """
    box_w = max(0, x2 - x1)
    box_h = max(0, y2 - y1)

    if box_w <= 0 or box_h <= 0:
        return False

    box_area = box_w * box_h
    img_area = img_w * img_h

    area_ratio = box_area / max(img_area, 1)

    if area_ratio < MIN_BOX_AREA_RATIO:
        return False

    aspect_ratio = box_w / max(box_h, 1)

    if aspect_ratio < MIN_ASPECT_RATIO or aspect_ratio > MAX_ASPECT_RATIO:
        return False

    return True


def get_class_color(class_name: str):
    return CLASS_INFO.get(class_name, {}).get("color", (255, 255, 255))


def get_class_vi(class_name: str):
    return CLASS_INFO.get(class_name, {}).get("label_vi", class_name)


def get_class_emoji(class_name: str):
    return CLASS_INFO.get(class_name, {}).get("emoji", "")


def draw_label(
    image: np.ndarray,
    text: str,
    x: int,
    y: int,
    color
):
    """
    Vẽ label có nền phía sau cho dễ nhìn.
    """
    image_h, image_w = image.shape[:2]
    font = cv2.FONT_HERSHEY_SIMPLEX
    font_scale = max(0.5, min(0.8, min(image_h, image_w) / 900))
    thickness = max(1, round(min(image_h, image_w) / 500))

    text_size, _ = cv2.getTextSize(text, font, font_scale, thickness)
    text_w, text_h = text_size

    label_padding = 6
    x = max(0, min(x, image_w - text_w - label_padding * 2))
    y = max(y, text_h + label_padding * 2)

    cv2.rectangle(
        image,
        (x, y - text_h - label_padding * 2),
        (x + text_w + label_padding * 2, y),
        color,
        -1
    )

    cv2.putText(
        image,
        text,
        (x + label_padding, y - label_padding),
        font,
        font_scale,
        (255, 255, 255),
        thickness
    )


def save_upload_image(img: np.ndarray) -> str:
    """
    Lưu ảnh gốc upload.
    """
    filename = f"{uuid.uuid4().hex}.jpg"
    path = os.path.join(UPLOAD_DIR, filename)
    if not cv2.imwrite(path, img):
        raise RuntimeError("Không thể lưu ảnh tải lên.")
    return filename


def save_output_image(img: np.ndarray) -> str:
    """
    Lưu ảnh kết quả đã vẽ bounding box.
    """
    filename = f"{uuid.uuid4().hex}.jpg"
    path = os.path.join(OUTPUT_DIR, filename)
    cv2.imwrite(path, img)
    return filename


def process_image_sync(
    img: np.ndarray,
    save_result: bool = True
) -> Dict:
    """
    Hàm predict chính.
    - Nhận ảnh OpenCV
    - Chạy YOLO11s
    - Lọc box
    - Vẽ box
    - Trả summary, detections, ảnh kết quả
    """
    if model is None:
        raise RuntimeError("Model chưa được load.")

    results = model.predict(
        source=img,
        conf=CONF_THRESHOLD,
        iou=IOU_THRESHOLD,
        imgsz=IMG_SIZE,
        verbose=False
    )

    if len(results) == 0:
        raise RuntimeError("Không có kết quả trả về từ model.")

    result = results[0]
    boxes = result.boxes

    annotated_img = img.copy()
    img_h, img_w = annotated_img.shape[:2]

    detections: List[Dict] = []

    summary = {
        "total": 0,
        "defective": 0,
        "fresh": 0,
        "immature": 0
    }

    for box in boxes:
        cls_id = int(box.cls[0].item())
        conf = float(box.conf[0].item())

        class_name = model.names[cls_id] if hasattr(model, "names") else f"class_{cls_id}"

        # Chỉ nhận đúng 3 class của bài thanh long
        if class_name not in VALID_CLASSES:
            logger.warning(f"⚠️ Bỏ qua class không hợp lệ: {class_name}")
            continue

        x1, y1, x2, y2 = map(int, box.xyxy[0].tolist())

        # Đảm bảo tọa độ không vượt khỏi ảnh
        x1 = max(0, min(x1, img_w - 1))
        y1 = max(0, min(y1, img_h - 1))
        x2 = max(0, min(x2, img_w - 1))
        y2 = max(0, min(y2, img_h - 1))

        # Lọc box quá nhỏ hoặc quá méo
        if not is_valid_box(x1, y1, x2, y2, img_w, img_h):
            continue

        summary["total"] += 1
        summary[class_name] += 1

        label_vi = get_class_vi(class_name)
        emoji = get_class_emoji(class_name)
        color = get_class_color(class_name)

        detection = {
            "class_id": cls_id,
            "class_name": class_name,
            "label_vi": label_vi,
            "confidence": round(conf, 4),
            "confidence_percent": round(conf * 100, 2),
            "bbox": {
                "x1": x1,
                "y1": y1,
                "x2": x2,
                "y2": y2
            },
            "emoji": emoji,
            "message": f"{label_vi} - độ tin cậy {round(conf * 100, 2)}%"
        }

        detections.append(detection)

        # Vẽ bounding box với độ dày thích ứng theo kích thước ảnh.
        box_thickness = max(2, round(min(img_h, img_w) / 300))
        cv2.rectangle(
            annotated_img,
            (x1, y1),
            (x2, y2),
            color,
            box_thickness
        )

        text = f"{class_name} {conf:.2f}"
        draw_label(
            annotated_img,
            text,
            x1,
            y1,
            color
        )

    output_filename: Optional[str] = None

    if save_result:
        output_filename = save_output_image(annotated_img)

    return {
        "summary": summary,
        "detections": detections,
        "output_filename": output_filename,
        "annotated_img": annotated_img
    }


def encode_image_to_base64(img: np.ndarray) -> str:
    """
    Encode ảnh OpenCV sang base64 cho realtime frame.
    """
    success, buffer = cv2.imencode(
        ".jpg",
        img,
        [cv2.IMWRITE_JPEG_QUALITY, 80]
    )

    if not success:
        raise RuntimeError("Không thể encode ảnh kết quả.")

    return base64.b64encode(buffer).decode("utf-8")


# ============================================================
# 8. API ROUTES
# ============================================================

@app.get("/")
async def root():
    return {
        "message": "Dragon Fruit Quality Detection API",
        "model": "YOLO11s",
        "classes": ["defective", "fresh", "immature"],
        "model_loaded": model_loaded,
        "docs": "/docs",
        "endpoints": {
            "health": "/health",
            "predict_image": "/predict/image",
            "predict_frame": "/predict/frame",
            "download": "/download/{filename}"
        }
    }


@app.get("/health")
async def health_check():
    return {
        "status": "healthy" if model_loaded else "loading",
        "model_loaded": model_loaded,
        "model_path": MODEL_PATH,
        "conf_threshold": CONF_THRESHOLD,
        "iou_threshold": IOU_THRESHOLD,
        "image_size": IMG_SIZE,
        "max_file_size_mb": MAX_FILE_SIZE / 1024 / 1024,
        "timestamp": time.time()
    }


@app.post("/predict/image")
async def predict_image(file: UploadFile = File(...)):
    """
    Upload ảnh thanh long và nhận kết quả detect.
    API này dùng để test trong /docs hoặc Postman.
    """
    if not model_loaded:
        raise HTTPException(
            status_code=503,
            detail="Model đang load. Vui lòng chờ vài giây rồi thử lại."
        )

    validate_upload_file(file)

    try:
        contents = await file.read()
        validate_file_size(contents)

        img = decode_image(contents)

        uploaded_image = save_upload_image(img)

        loop = asyncio.get_event_loop()

        result = await loop.run_in_executor(
            executor,
            lambda: process_image_sync(img, save_result=True)
        )

        return {
            "success": True,
            "message": "Predict ảnh thành công.",
            "summary": result["summary"],
            "detections": result["detections"],
            "image_url": f"/download/{result['output_filename']}",
            "uploaded_image": uploaded_image,
            "result_image": result["output_filename"]
        }

    except HTTPException:
        raise

    except Exception as e:
        logger.error(f"Predict image error: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Lỗi server khi predict ảnh: {str(e)}"
        )


@app.post("/predict/frame")
async def predict_frame(file: UploadFile = File(...)):
    """
    API dự phòng cho realtime camera.
    Trả ảnh đã vẽ box dạng base64.
    API này không lưu ảnh xuống ổ cứng để tránh sinh nhiều file rác.
    """
    if not model_loaded:
        raise HTTPException(
            status_code=503,
            detail="Model đang load. Vui lòng chờ vài giây rồi thử lại."
        )

    validate_upload_file(file)

    try:
        contents = await file.read()
        validate_file_size(contents)

        img = decode_image(contents)

        loop = asyncio.get_event_loop()

        result = await loop.run_in_executor(
            executor,
            lambda: process_image_sync(img, save_result=False)
        )

        frame_base64 = encode_image_to_base64(result["annotated_img"])

        return {
            "success": True,
            "summary": result["summary"],
            "detections": result["detections"],
            "frame_base64": frame_base64,
            "timestamp": time.time()
        }

    except HTTPException:
        raise

    except Exception as e:
        logger.error(f"Predict frame error: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Lỗi server khi predict frame: {str(e)}"
        )


@app.get("/uploads/{filename}")
async def get_uploaded_image(filename: str):
    if not re.fullmatch(r"[0-9a-f]{32}\.jpg", filename):
        raise HTTPException(status_code=404, detail="Không tìm thấy ảnh đã tải lên.")

    file_path = os.path.join(UPLOAD_DIR, filename)
    if not os.path.isfile(file_path):
        raise HTTPException(status_code=404, detail="Không tìm thấy ảnh đã tải lên.")

    return FileResponse(path=file_path, media_type="image/jpeg")


@app.get("/download/{filename}")
async def download_file(filename: str):
    """
    Trả ảnh kết quả đã vẽ bounding box.
    """
    safe_filename = os.path.basename(filename)
    file_path = os.path.join(OUTPUT_DIR, safe_filename)

    if not os.path.exists(file_path):
        raise HTTPException(
            status_code=404,
            detail="Không tìm thấy file kết quả."
        )

    return FileResponse(
        path=file_path,
        media_type="image/jpeg",
        filename=safe_filename
    )


# ============================================================
# 9. RUN APP
# ============================================================

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="127.0.0.1",
        port=8000,
        reload=False
    )
