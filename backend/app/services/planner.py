import math

from app.schemas import FlightPlanRequest
from app.schemas import FlightPoint
from app.schemas import FlightPlanResponse


METERS_PER_DEGREE = 111320


def meters_to_lat(meters: float) -> float:
    return meters / METERS_PER_DEGREE


def meters_to_lng(meters: float, lat: float) -> float:
    return meters / (METERS_PER_DEGREE * math.cos(math.radians(lat)))


def build_flight_plan(data: FlightPlanRequest) -> FlightPlanResponse:
    rectangle = data.flightArea

    min_lat = min(p.lat for p in rectangle)
    max_lat = max(p.lat for p in rectangle)

    min_lng = min(p.lng for p in rectangle)
    max_lng = max(p.lng for p in rectangle)

    hfov_rad = math.radians(data.hfov)
    vfov_rad = math.radians(data.vfov)

    footprint_width = 2 * data.height * math.tan(hfov_rad / 2)
    footprint_height = 2 * data.height * math.tan(vfov_rad / 2)

    step_x = footprint_width * (1 - data.horizontalOverlap)
    step_y = footprint_height * (1 - data.verticalOverlap)

    lat_step = meters_to_lat(step_y)

    center_lat = (min_lat + max_lat) / 2
    lng_step = meters_to_lng(step_x, center_lat)

    picture_points = []
    waypoints = []

    current_lat = min_lat
    direction = 1

    while current_lat <= max_lat:
        row = []

        current_lng = min_lng

        while current_lng <= max_lng:
            row.append(
                FlightPoint(
                    lat=current_lat,
                    lng=current_lng,
                )
            )

            current_lng += lng_step

        if direction == -1:
            row.reverse()

        picture_points.extend(row)

        if row:
            waypoints.append(row[0])
            waypoints.append(row[-1])

        direction *= -1
        current_lat += lat_step

    return FlightPlanResponse(
        waypoints=waypoints,
        picturePoints=picture_points,
    )