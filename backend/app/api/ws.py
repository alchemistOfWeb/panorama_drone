from fastapi import APIRouter
from fastapi import WebSocket
from fastapi import WebSocketDisconnect

router = APIRouter()

connections = []


@router.websocket('/ws')
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()

    connections.append(websocket)

    try:
        while True:
            await websocket.receive_text()

    except WebSocketDisconnect:
        connections.remove(websocket)


async def broadcast(data: dict):
    dead = []

    for connection in connections:
        try:
            await connection.send_json(data)

        except Exception:
            dead.append(connection)

    for connection in dead:
        connections.remove(connection)