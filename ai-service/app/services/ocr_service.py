import pytesseract
import cv2

def extract_text(image_path):
    image = cv2.imread(image_path)
    if image is None:
        return ""
    return pytesseract.image_to_string(image)