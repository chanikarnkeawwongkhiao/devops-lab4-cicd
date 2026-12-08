# ใช้ slim image เพื่อลดขนาดและช่องโหว่ความปลอดภัย
FROM python:3.12-slim

# ตั้งค่า working directory
WORKDIR /workspace

# คัดลอกเฉพาะ requirements.txt ก่อนเพื่อใช้ประโยชน์จาก Layer Caching
COPY app/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# คัดลอกโค้ดส่วนที่เหลือ
COPY app/ ./app/
COPY tests/ ./tests/

# เปิดพอร์ตมาตรฐานของแอป
EXPOSE 8000

# คำสั่งเริ่มต้นเมื่อ Container ทำงาน
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
