# 227302 DevOps - Docker Lab

## สิ่งที่ต้องติดตั้งก่อนเริ่มแลป
1. **Ubuntu (WSL)** เดิมจากคาบ 2 (ถ้ายังไม่มี: เปิด Command Prompt แบบ Admin แล้วรัน `wsl --install -d Ubuntu` จากนั้นรีสตาร์ตเครื่อง)
2. **Docker Desktop** สำหรับ Windows จาก [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop/) (ติ๊กเลือก Use WSL 2 แล้วรีสตาร์ตเครื่อง)
3. เปิด **Docker Desktop > Settings > Resources > WSL Integration** > เปิดสวิตช์ **Ubuntu** > กด **Apply & restart**
4. ทดสอบใน Ubuntu (WSL) ว่าพร้อมใช้งาน (ไม่ต้องติดตั้ง Python, FastAPI หรือ Redis บนเครื่องตัวเอง):
   ```bash
   docker --version
   docker compose version
   ```

## โครงสร้างโปรเจกต์
- `app/main.py` : FastAPI Web Service เชื่อมต่อ Redis (รองรับโหมด `degraded` เมื่อยังไม่มี Redis)
- `app/requirements.txt` : Python Dependencies (`fastapi`, `uvicorn`, `redis`, `pytest`, `httpx`)
- `tests/test_app.py` : Automated Test ด้วย Pytest (`/health` และ `/`)
- `Dockerfile` : คำสั่งสร้าง Docker Image (`python:3.12-slim`)
- `docker-compose.yml` : จัดการ Multi-container (`web` + `redis-cache` พร้อม Volume `redis_data`)

---

## Live Demo 1: สร้างและรัน Container เดี่ยว (ผู้สอนสาธิตบนจอ, ข้ามไปเริ่มที่ Demo 2 ได้เลย)

```bash
# 1. Build Image
docker build -t devops-lab-web:1.0 .

# 2. รัน Container เดี่ยวแบบ Background
docker run -d -p 8000:8000 --name myweb devops-lab-web:1.0
docker ps

# 3. ทดสอบเรียก API
curl http://localhost:8000
curl http://localhost:8000/health
```

**ผลลัพธ์ที่คาดหวัง:**
- `http://localhost:8000` (ยังไม่ได้ต่อ Redis แอปจะไม่ล่ม แต่แจ้งสถานะ degraded):
  ```json
  {"status":"degraded","message":"Running without Redis","visits":-1}
  ```
- `http://localhost:8000/health`:
  ```json
  {"status":"healthy"}
  ```

> **สำคัญ (ต้องทำก่อนขึ้น Demo 2):** หยุดและลบ Container เดิมเพื่อไม่ให้พอร์ต `8000` ชนกัน
> ```bash
> docker stop myweb
> docker rm myweb
> ```

---

## Live Demo 2: เริ่มลงมือทำพร้อมกันตรงนี้! (Docker Compose)

> **เช็กลิสต์ก่อนเริ่ม:**
> 1. เปิด **Docker Desktop** ให้ขึ้น Running
> 2. เปิด **Ubuntu (WSL)** เดิมจากคาบ 2 แล้ว `cd` เข้าโฟลเดอร์ `docker-devops-lab` (เช่น `cd ~/docker-devops-lab`)
> 3. ทดสอบพิมพ์ `docker --version` (ถ้า Ubuntu ไม่เจอคำสั่ง `docker` ให้เปิด Docker Desktop > Settings > Resources > WSL Integration แล้วเปิดสวิตช์ Ubuntu)
> 4. *หมายเหตุสำหรับ PowerShell:* หากใช้ Windows PowerShell ให้พิมพ์ `curl.exe` แทน `curl` หรือเปิดดูผ่านเบราว์เซอร์ได้เลย

```bash
# 1. เปิดระบบทั้งชุด (web + redis-cache)
docker compose up -d
docker compose ps

# 2. ทดสอบเรียก http://localhost:8000 ซ้ำ 3 ครั้ง
curl http://localhost:8000
curl http://localhost:8000
curl http://localhost:8000
```

**ผลลัพธ์ที่คาดหวัง:**
```json
{"status":"ok","message":"Hello Docker DevOps!","visits":1}
{"status":"ok","message":"Hello Docker DevOps!","visits":2}
{"status":"ok","message":"Hello Docker DevOps!","visits":3}
```

### คำสั่งช่วยตรวจและแก้ปัญหาเวลาทำแลป
```bash
# ดู log แบบเรียลไทม์ (เหมือน tail -f web.log, กด Ctrl+C เพื่อออก)
docker compose logs -f web

# ดูไฟล์ข้างใน Container (หรือเข้า shell ด้วย sh)
docker compose exec web ls

# ถ้าแก้โค้ดแล้วหน้าเว็บไม่เปลี่ยน ให้สั่ง build ใหม่ด้วย --build
docker compose up -d --build
```

---

## ใบงานปฏิบัติการท้ายคาบ (Mini Challenge)

### ภารกิจที่ 1: ปรับแต่ง Image (Custom Image Tagging)
1. แก้ข้อความ `"message"` ใน `app/main.py` เป็น **ชื่อ-นามสกุล และรหัสนักศึกษา**
2. Build Image ใหม่เป็น `devops-lab-web:2.0`
3. แก้ `image: devops-lab-web:1.0` ใน `docker-compose.yml` เป็น `image: devops-lab-web:2.0` แล้วอัปเดตระบบ

```bash
docker build -t devops-lab-web:2.0 .
docker images devops-lab-web
docker compose up -d
curl http://localhost:8000
```

**ผลลัพธ์ที่คาดหวัง:**
- `docker images devops-lab-web` แสดง Tag `2.0`
- `http://localhost:8000` แสดง `"message"` เป็นชื่อ-นามสกุลและรหัสนักศึกษาของตนเอง

### ภารกิจที่ 2: พิสูจน์ Data Persistence ด้วย Volume
```bash
# 1. เรียกซ้ำจน "visits" เป็น 5 (หรือจดตัวเลขล่าสุดไว้ เช่น N)
curl http://localhost:8000

# 2. ปิดและลบ Container (ห้ามใช้ flag -v)
docker compose down

# 3. เปิดระบบกลับมาใหม่และเรียกอีกครั้ง
docker compose up -d
curl http://localhost:8000
```

**ผลลัพธ์ที่คาดหวัง:**
- ก่อน `down`: `"visits": 5` (หรือเลข `N` ที่จดไว้)
- หลัง `down` แล้ว `up -d` ใหม่: `"visits": 6` (หรือ `N+1` นับต่อจากเดิม เพราะข้อมูลเก็บอยู่ใน Volume `redis_data`)

### ภารกิจที่ 3: รัน Automated Test ภายใน Container
```bash
docker compose run --rm web pytest -v
docker ps -a
```

**ผลลัพธ์ที่คาดหวัง:**
```text
tests/test_app.py::test_health_endpoint PASSED                    [ 50%]
tests/test_app.py::test_root_endpoint PASSED                      [100%]
========================== 2 passed in ...s ============================
```
- เมื่อตรวจด้วย `docker ps -a` ต้องไม่มี Container ทดสอบชั่วคราวค้างอยู่ (ลบอัตโนมัติด้วย `--rm`)

---

## ปิดระบบเมื่อใช้งานเสร็จ
```bash
docker compose down
```
