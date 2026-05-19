from fastapi import APIRouter
from fastapi import WebSocket
from fastapi import WebSocketDisconnect

router = APIRouter(prefix="/ws")


@router.websocket("/planner")
async def planner_socket(websocket: WebSocket):
    await websocket.accept()

    try:
        while True:
            data = await websocket.receive_json()

            print(data)

            await websocket.send_json({
                "type": "planner_result",
                "waypoints": [
                    {"lat": 40.0, "lng": 44.0},
                    {"lat": 40.1, "lng": 44.1},
                ]
            })

    except WebSocketDisconnect:
        print("client disconnected")