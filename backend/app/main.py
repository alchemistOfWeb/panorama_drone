from fastapi import FastAPI

from app.api.planner import router as planner_router

app = FastAPI()

app.include_router(planner_router)


@app.get("/health")
async def health():
    return {"status": "ok"}