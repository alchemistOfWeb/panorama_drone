from fastapi import APIRouter

from app.schemas import FlightPlanRequest
from app.schemas import FlightPlanResponse

from app.services.planner import build_flight_plan
from uuid import uuid4

from app.storage.missions import missions
from app.schemas import Mission

router = APIRouter(prefix="/planner", tags=["planner"])



@router.post("/build", response_model=FlightPlanResponse)
async def build_plan(
    data: FlightPlanRequest,
) -> FlightPlanResponse:
    return build_flight_plan(data)

# example:
# {
#   "flightArea": [
#     {
#       "lat": 40.177,
#       "lng": 44.512
#     },
#     {
#       "lat": 40.177,
#       "lng": 44.514
#     },
#     {
#       "lat": 40.178,
#       "lng": 44.514
#     },
#     {
#       "lat": 40.178,
#       "lng": 44.512
#     }
#   ],
#   "hfov": 84,
#   "vfov": 63,
#   "horizontalOverlap": 0.7,
#   "verticalOverlap": 0.6,
#   "height": 80
# }

# response:
# {
#   "waypoints": [
#     {
#       "lat": 40.177,
#       "lng": 44.512
#     },
#     {
#       "lat": 40.177,
#       "lng": 44.513
#     }
#   ],
#   "picturePoints": [
#     {
#       "lat": 40.177,
#       "lng": 44.512
#     }
#   ]
# }