FROM python:3.11-slim
WORKDIR /app
COPY . .
# Install CPU-only PyTorch wheels to avoid downloading large CUDA dependencies.
# Use headless OpenCV and increase pip timeout/retries to reduce timeout errors.
RUN python -m pip install --upgrade pip && \
    pip install --no-cache-dir --retries 5 --timeout 120 \
      --extra-index-url https://download.pytorch.org/whl/cpu \
      torch==2.4.1+cpu torchvision==0.19.1+cpu && \
    pip install --no-cache-dir --retries 5 --timeout 120 \
      fastapi uvicorn sqlalchemy psycopg2-binary easyocr opencv-python-headless
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
