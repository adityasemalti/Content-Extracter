from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.services.pdf_extractor import extract_text_and_images_from_pdf
import traceback

app = FastAPI(title="PDF AI Agent", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "PDF AI Agent Service Running 🚀", "status": "healthy"}


@app.post("/process-pdf")
async def process_pdf(file: UploadFile = File(...)):
    """
    Accepts a PDF file upload and extracts all text (page-by-page)
    and all embedded images (as base64 data URIs).
    """
    try:
        if not file.filename.lower().endswith(".pdf"):
            return JSONResponse(
                status_code=400,
                content={"error": "Only PDF files are accepted."},
            )

        contents = await file.read()
        result = extract_text_and_images_from_pdf(contents)
        return result

    except Exception as e:
        traceback.print_exc()
        return JSONResponse(
            status_code=500,
            content={"error": f"Failed to process PDF: {str(e)}"},
        )