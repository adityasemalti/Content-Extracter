import fitz  # PyMuPDF
import base64
import io


def extract_text_and_images_from_pdf(file_bytes: bytes) -> dict:
    """
    Extract all text content (page-by-page) and all embedded images
    from a PDF file. Images are returned as base64-encoded data URIs
    so the frontend can display them directly without needing a file server.
    """
    pdf = fitz.open(stream=file_bytes, filetype="pdf")

    pages = []
    images = []
    total_text_length = 0
    total_images = 0

    for page_num in range(len(pdf)):
        page = pdf[page_num]

        # ── Extract text ──────────────────────────────────────────────
        text = page.get_text("text")
        total_text_length += len(text)
        pages.append({
            "page": page_num + 1,
            "text": text,
            "char_count": len(text),
        })

        # ── Extract images ────────────────────────────────────────────
        image_list = page.get_images(full=True)
        for img_index, img_info in enumerate(image_list):
            xref = img_info[0]
            try:
                base_image = pdf.extract_image(xref)
                img_bytes = base_image["image"]
                ext = base_image["ext"]
                width = base_image.get("width", 0)
                height = base_image.get("height", 0)
                colorspace = base_image.get("colorspace", 0)

                # Convert to base64 data URI
                mime = f"image/{ext}" if ext != "jpeg" else "image/jpeg"
                b64 = base64.b64encode(img_bytes).decode("utf-8")
                data_uri = f"data:{mime};base64,{b64}"

                total_images += 1
                images.append({
                    "id": f"page{page_num + 1}_img{img_index + 1}",
                    "page": page_num + 1,
                    "width": width,
                    "height": height,
                    "format": ext,
                    "size_bytes": len(img_bytes),
                    "data_uri": data_uri,
                })
            except Exception:
                # Skip images that can't be extracted (corrupted, etc.)
                continue

    pdf.close()

    return {
        "filename": "uploaded.pdf",
        "total_pages": len(pages),
        "total_images": total_images,
        "total_characters": total_text_length,
        "pages": pages,
        "images": images,
    }