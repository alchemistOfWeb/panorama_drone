from fastapi import FastAPI
from app.api.ws import router as ws_router

app = FastAPI()

app.include_router(ws_router)


@app.get("/health")
async def health():
    return {"status": "ok"}