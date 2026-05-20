from pydantic import BaseModel
from uuid import UUID

class Point(BaseModel):
    lat: float
    lng: float


class FlightPlanRequest(BaseModel):
    flightArea: list[Point]

    hfov: float
    vfov: float

    horizontalOverlap: float
    verticalOverlap: float

    height: float


class FlightPoint(BaseModel):
    lat: float
    lng: float


class FlightPlanResponse(BaseModel):
    waypoints: list[FlightPoint]
    picturePoints: list[FlightPoint]




class CreateMissionRequest(BaseModel):
    flightPlan: FlightPlanResponse


class Mission(BaseModel):
    id: UUID

    flightPlan: FlightPlanResponse

    status: str = 'created'
