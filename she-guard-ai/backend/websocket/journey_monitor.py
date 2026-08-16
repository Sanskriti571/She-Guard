from typing import Dict, List
from fastapi import WebSocket, WebSocketDisconnect


class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, journey_id: str, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.setdefault(journey_id, []).append(websocket)

    def disconnect(self, journey_id: str, websocket: WebSocket):
        if journey_id in self.active_connections:
            if websocket in self.active_connections[journey_id]:
                self.active_connections[journey_id].remove(websocket)
            if not self.active_connections[journey_id]:
                del self.active_connections[journey_id]

    async def broadcast(self, journey_id: str, message: dict):
        for connection in self.active_connections.get(journey_id, []):
            try:
                await connection.send_json(message)
            except Exception:
                pass


manager = ConnectionManager()


async def journey_websocket_endpoint(websocket: WebSocket, journey_id: str):
    await manager.connect(journey_id, websocket)
    try:
        while True:
            data = await websocket.receive_json()
            # Echo the update back out to all listeners of this journey
            # (e.g. location pings, AI signal updates, demo events)
            await manager.broadcast(journey_id, {"journey_id": journey_id, **data})
    except WebSocketDisconnect:
        manager.disconnect(journey_id, websocket)
