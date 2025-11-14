# # ================================
# # Improved Medicine Verification System
# # Robust OCR + Fuzzy Matching + Soft Validation
# # ================================

# import cv2
# import numpy as np
# import re
# from pymongo import MongoClient
# from fuzzywuzzy import fuzz
# from paddleocr import PaddleOCR

# # ------------------------------------
# # MongoDB Connection
# # ------------------------------------
# client = MongoClient("mongodb://localhost:27017/")
# db = client["medicineDB"]
# med_collection = db["medicines"]
# batch_collection = db["batches"]

# # ------------------------------------
# # Load PaddleOCR (only once)
# # ------------------------------------
# paddle_reader = PaddleOCR(use_angle_cls=True, lang="en")


# # ------------------------------------
# # PREPROCESSING + OCR
# # ------------------------------------
# def extract_text(image):
#     # 1. Convert to grayscale
#     gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

#     # 2. Blur to reduce sharp noise
#     blur = cv2.GaussianBlur(gray, (3, 3), 0)

#     # 3. Contrast boost (CLAHE)
#     clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
#     enhanced = clahe.apply(blur)

#     # 4. OCR
#     result = paddle_reader.ocr(enhanced)

#     # 5. Extract clean lines
#     lines = []
#     for block in result:
#         for line in block:
#             text = line[1][0]
#             conf = line[1][1]

#             # Drop low confidence text
#             if conf < 0.45:
#                 continue

#             # Remove nonsense characters
#             text = re.sub(r"[^A-Za-z0-9:/().\- ]+", "", text).strip()

#             if len(text) > 1:
#                 lines.append(text)

#     return " ".join(lines)


# # ------------------------------------
# # FUZZY MEDICINE MATCHING
# # ------------------------------------
# def identify_medicine(text):
#     text = text.lower()
#     best_score = 0
#     best_med = None

#     for med in med_collection.find():
#         name = med["name"].lower()

#         score = fuzz.partial_ratio(name, text)

#         if score > best_score:
#             best_score = score
#             best_med = med

#     return best_med if best_score > 55 else None


# # ------------------------------------
# # BATCH + EXPIRY EXTRACTION
# # ------------------------------------
# def extract_batch_expiry(text):
#     batch_no = None
#     expiry = None

#     batch_match = re.search(r"(BATCH|LOT)[^A-Za-z0-9]*([A-Za-z0-9]+)", text, re.I)
#     if batch_match:
#         batch_no = batch_match.group(2)

#     exp_match = re.search(r"(EXP|EXPIRY|USE BY)[^0-9]*([0-9]{2}/[0-9]{2})", text, re.I)
#     if exp_match:
#         expiry = exp_match.group(2)

#     return batch_no, expiry


# # ------------------------------------
# # SOFT BATCH VALIDATION
# # ------------------------------------
# def validate_batch(medicine_name, batch_no, expiry):
#     if not medicine_name:
#         return False

#     # Missing batch does NOT mean fake
#     if not batch_no:
#         return True

#     record = batch_collection.find_one({
#         "medicine_name": medicine_name,
#         "batch_no": batch_no
#     })

#     if not record:
#         return False

#     # Expiry mismatch only matters if both exist
#     if expiry and record.get("expiry") and record["expiry"] != expiry:
#         return False

#     return True


# # ------------------------------------
# # DOMINANT COLOR MATCHING (Tolerant)
# # ------------------------------------
# def get_dominant_color(image):
#     small = cv2.resize(image, (64, 64))
#     data = small.reshape((-1, 3)).astype(np.float32)

#     _, _, centers = cv2.kmeans(
#         data,
#         1,
#         None,
#         (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1.0),
#         10,
#         cv2.KMEANS_RANDOM_CENTERS
#     )
#     return centers[0].astype(int)


# # ------------------------------------
# # FINAL SCORING LOGIC
# # ------------------------------------
# def evaluate_authenticity(med_found, batch_valid, color_match):
#     score = 0

#     if med_found:
#         score += 50
#     if batch_valid:
#         score += 30
#     if color_match:
#         score += 20

#     if score >= 80:
#         return "Authentic"
#     if score >= 50:
#         return "Possibly Authentic"
#     return "Likely Fake"


# # ------------------------------------
# # MAIN VERIFICATION LOGIC
# # ------------------------------------
# def verify_medicine(image):
#     # Extract OCR text
#     extracted = extract_text(image)

#     # Identify medicine via fuzzy search
#     med = identify_medicine(extracted)
#     med_name = med["name"] if med else None

#     # Extract batch / expiry
#     batch_no, expiry = extract_batch_expiry(extracted)

#     # Batch validation
#     batch_valid = validate_batch(med_name, batch_no, expiry)

#     # Dominant color check
#     dom = get_dominant_color(image)
#     color_match = True

#     if med and "color_hex" in med:
#         hexval = med["color_hex"].lstrip("#")
#         target_rgb = np.array([
#             int(hexval[0:2], 16),
#             int(hexval[2:4], 16),
#             int(hexval[4:6], 16)
#         ])
#         target_bgr = target_rgb[::-1]

#         if np.linalg.norm(dom - target_bgr) > 110:
#             color_match = False

#     # Final authenticity
#     authenticity = evaluate_authenticity(med, batch_valid, color_match)

#     return {
#         "ocr_text": extracted,
#         "medicine_identified": med_name,
#         "batch_no": batch_no,
#         "expiry": expiry,
#         "batch_valid": batch_valid,
#         "color_match": color_match,
#         "authenticity": authenticity
#     }




# ================================
# Improved Medicine Verification System
# Crash-Proof OCR + Fuzzy Matching + Soft Validation
# ================================

import cv2
import numpy as np
import re
from pymongo import MongoClient
from fuzzywuzzy import fuzz
from paddleocr import PaddleOCR


# ------------------------------------
# MongoDB
# ------------------------------------
client = MongoClient("mongodb://localhost:27017/")
db = client["medicineDB"]
med_collection = db["medicines"]
batch_collection = db["batches"]


# ------------------------------------
# Load PaddleOCR safely
# ------------------------------------
paddle_reader = PaddleOCR(use_angle_cls=False, lang="en")


# ------------------------------------
# SAFE OCR PARSER (never crashes)
# ------------------------------------

def extract_text(image):
    # Preprocess
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    blur = cv2.GaussianBlur(gray, (3, 3), 0)
    clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
    enhanced = clahe.apply(blur)

    # Your OCR version accepts NO arguments
    try:
        ocr_raw = paddle_reader.ocr(enhanced)
    except Exception as e:
        return ""

    # Flatten everything into text
    def flatten(x):
        items = []
        if isinstance(x, str):
            items.append(x)
        elif isinstance(x, (list, tuple)):
            for item in x:
                items.extend(flatten(item))
        elif isinstance(x, dict):
            for v in x.values():
                items.extend(flatten(v))
        return items

    raw_text_list = flatten(ocr_raw)

    clean_list = []
    for t in raw_text_list:
        if not isinstance(t, str):
            continue
        t = t.strip()
        if len(t) < 2:
            continue
        cleaned = re.sub(r"[^A-Za-z0-9:/().\- ]+", "", t)
        if len(cleaned) > 1:
            clean_list.append(cleaned)

    return " ".join(clean_list)


# ------------------------------------
# FUZZY MED NAME MATCH
# ------------------------------------
def identify_medicine(text):
    text = text.lower()
    best_score = 0
    best_med = None

    for med in med_collection.find():
        name = med["name"].lower()
        score = fuzz.partial_ratio(name, text)
        if score > best_score:
            best_score = score
            best_med = med

    return best_med if best_score > 55 else None


# ------------------------------------
# BATCH + EXPIRY
# ------------------------------------
def extract_batch_expiry(text):
    batch_no = None
    expiry = None

    batch_match = re.search(r"(BATCH|LOT)[^A-Za-z0-9]*([A-Za-z0-9]+)", text, re.I)
    if batch_match:
        batch_no = batch_match.group(2)

    exp_match = re.search(r"(EXP|EXPIRY|USE BY)[^0-9]*([0-9]{2}/[0-9]{2})", text, re.I)
    if exp_match:
        expiry = exp_match.group(2)

    return batch_no, expiry


# ------------------------------------
# BATCH VALIDATION
# ------------------------------------
def validate_batch(medicine_name, batch_no, expiry):
    if not medicine_name:
        return False

    if not batch_no:
        return True

    record = batch_collection.find_one({
        "medicine_name": medicine_name,
        "batch_no": batch_no
    })

    if not record:
        return False

    if expiry and record.get("expiry") and record["expiry"] != expiry:
        return False

    return True


# ------------------------------------
# DOMINANT COLOR
# ------------------------------------
def get_dominant_color(image):
    small = cv2.resize(image, (64, 64))
    data = small.reshape((-1, 3)).astype(np.float32)

    _, _, centers = cv2.kmeans(
        data, 1, None,
        (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1.0),
        10, cv2.KMEANS_RANDOM_CENTERS
    )
    return centers[0].astype(int)


# ------------------------------------
# AUTH SCORE
# ------------------------------------
def evaluate_authenticity(med_found, batch_valid, color_match):
    score = 0
    if med_found:
        score += 50
    if batch_valid:
        score += 30
    if color_match:
        score += 20

    if score >= 80:
        return "Authentic"
    if score >= 50:
        return "Possibly Authentic"
    return "Likely Fake"


# ------------------------------------
# MAIN PIPELINE
# ------------------------------------
def verify_medicine(image):
    extracted = extract_text(image)

    med = identify_medicine(extracted)
    med_name = med["name"] if med else None

    batch_no, expiry = extract_batch_expiry(extracted)
    batch_valid = validate_batch(med_name, batch_no, expiry)

    dom = get_dominant_color(image)
    color_match = True

    if med and "color_hex" in med:
        hexval = med["color_hex"].lstrip("#")
        target_rgb = np.array([
            int(hexval[0:2], 16),
            int(hexval[2:4], 16),
            int(hexval[4:6], 16)
        ])
        target_bgr = target_rgb[::-1]

        if np.linalg.norm(dom - target_bgr) > 110:
            color_match = False

    authenticity = evaluate_authenticity(med, batch_valid, color_match)

    return {
        "ocr_text": extracted,
        "medicine_identified": med_name,
        "batch_no": batch_no,
        "expiry": expiry,
        "batch_valid": batch_valid,
        "color_match": color_match,
        "authenticity": authenticity
    }
