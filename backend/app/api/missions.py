from uuid import uuid4
import asyncio

from fastapi import APIRouter
from fastapi import HTTPException

from app.schemas import (
    Mission,
    CreateMissionRequest,
)

from app.storage.missions import missions

from app.services.drone_stub import (
    execute_mission,
)

router = APIRouter(
    prefix='/missions',
    tags=['missions'],
)


@router.post(
    '',
    response_model=Mission,
)
async def create_mission(
    data: CreateMissionRequest,
):
    mission = Mission(
        id=uuid4(),
        flightPlan=data.flightPlan,
    )

    missions[str(mission.id)] = mission

    return mission


@router.post(
    '/{mission_id}/start',
)
async def start_mission(
    mission_id: str,
):
    mission = missions.get(mission_id)

    if mission is None:
        raise HTTPException(
            status_code=404,
            detail='Mission not found',
        )

    mission.status = 'running'

    asyncio.create_task(
        execute_mission(mission_id)
    )

    return {
        'status': 'started',
    }