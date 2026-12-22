from pathlib import Path
from contextlib import asynccontextmanager
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from starlette.concurrency import run_in_threadpool
from PIL import Image, UnidentifiedImageError
from paddleocr import PaddleOCR
import io
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"

ocr_engine = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global ocr_engine

    logger.info("Loading PaddleOCR model...")

    ocr_engine = PaddleOCR(
        use_doc_orientation_classify=False,
        use_doc_unwarping=False,
        use_textline_orientation=False,
        lang="en"
    )

    logger.info("PaddleOCR model loaded successfully!")

    yield

    ocr_engine = None


app = FastAPI(
    title="OCR Web Application",
    lifespan=lifespan
)

app.mount(
    "/static",
    StaticFiles(directory=FRONTEND_DIR),
    name="static"
)


@app.get("/")
async def home():
    return FileResponse(FRONTEND_DIR / "index.html")


def extract_text(image_path):
    results = ocr_engine.predict(image_path)

    extracted_lines = []

    for result in results:
        data = result.json

        # PaddleOCR 3.x returns structured OCR results.
        if isinstance(data, dict):
            data = data.get("res", data)

        if isinstance(data, dict):
            texts = data.get("rec_texts", [])
            extracted_lines.extend(texts)

    return "\n".join(extracted_lines)


@app.post("/api/ocr")
async def perform_ocr(file: UploadFile = File(...)):

    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid image."
        )

    contents = await file.read()

    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="Image must be smaller than 10 MB."
        )

    try:
        image = Image.open(io.BytesIO(contents))
        image.verify()

        image = Image.open(io.BytesIO(contents))
        image.load()

        if image.width * image.height > 25_000_000:
            raise HTTPException(
                status_code=413,
                detail="Image resolution is too large."
            )

    except (UnidentifiedImageError, OSError):
        raise HTTPException(
            status_code=400,
            detail="Invalid or corrupted image."
        )

    # Save image temporarily for PaddleOCR.
    import tempfile

    suffix = Path(file.filename or "").suffix.lower()

    if suffix not in [".jpg", ".jpeg", ".png", ".bmp", ".webp", ".tif", ".tiff"]:
        suffix = ".png"

    try:
        with tempfile.NamedTemporaryFile(
            suffix=suffix
        ) as temp_file:

            image_path = temp_file.name

            # Convert to RGB to normalize image input.
            image.convert("RGB").save(
                image_path,
                format="PNG"
            )

            extracted_text = await run_in_threadpool(
                extract_text,
                image_path
            )

        return {
            "success": True,
            "filename": file.filename,
            "text": extracted_text
        }

    except Exception:
        logger.exception("OCR processing failed")

        raise HTTPException(
            status_code=500,
            detail="Failed to process image."
        )
