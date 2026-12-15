# DEMO ONLY: backend image for Render's free plan. NOT built or run yet (Docker is not installed on the author's computer).
# On the free plan the disk is erased at every restart, so every account and report disappears. Do not put real reports in it.
FROM python:3.12-slim

# Tesseract reads photographed reports; libgl1 and libglib2.0-0 are needed by the second OCR engine (RapidOCR / OpenCV).
RUN apt-get update \
 && apt-get install -y --no-install-recommends tesseract-ocr libgl1 libglib2.0-0 \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY backend/requirements.txt backend/requirements-prod.txt ./
RUN pip install --no-cache-dir -r requirements-prod.txt
COPY backend/mediqora ./mediqora

ENV MEDIQORA_DATA=/data
RUN mkdir -p /data
# Render gives the port in $PORT. One worker: the data is one SQLite file.
CMD ["sh", "-c", "gunicorn -b 0.0.0.0:${PORT:-8787} -w 1 --threads 4 --timeout 120 'mediqora.wsgi:create_app()'"]
