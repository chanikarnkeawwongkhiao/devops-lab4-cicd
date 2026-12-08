import os
from fastapi import FastAPI
import redis

app = FastAPI(title="DevOps Docker Lab")

REDIS_HOST = os.getenv("REDIS_HOST", "localhost")
REDIS_PORT = int(os.getenv("REDIS_PORT", 6379))

r = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, decode_responses=True)

@app.get("/")
def read_root():
    try:
        visits = r.incr("page_visits")
        return {"status": "ok", "message": "Hello Docker DevOps!", "visits": visits}
    except redis.ConnectionError:
        return {"status": "degraded", "message": "Running without Redis", "visits": -1}

@app.get("/health")
def health_check():
    return {"status": "healthy"}
