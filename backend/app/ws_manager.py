"""In-process WebSocket connection manager for document status updates."""

from __future__ import annotations

import asyncio
from collections import defaultdict

from fastapi import WebSocket


class StatusBroadcaster:
    def __init__(self) -> None:
        self._connections: dict[str, set[WebSocket]] = defaultdict(set)
        self._lock = asyncio.Lock()
        # Last event per document so a late subscriber gets current state.
        self._last: dict[str, dict] = {}

    async def connect(self, doc_id: str, ws: WebSocket) -> None:
        await ws.accept()
        async with self._lock:
            self._connections[doc_id].add(ws)
        if doc_id in self._last:
            await ws.send_json(self._last[doc_id])

    async def disconnect(self, doc_id: str, ws: WebSocket) -> None:
        async with self._lock:
            self._connections[doc_id].discard(ws)
            if not self._connections[doc_id]:
                self._connections.pop(doc_id, None)

    async def publish(self, doc_id: str, event: dict) -> None:
        self._last[doc_id] = event
        async with self._lock:
            targets = list(self._connections.get(doc_id, set()))
        dead: list[WebSocket] = []
        for ws in targets:
            try:
                await ws.send_json(event)
            except Exception:  # noqa: BLE001 - drop broken sockets
                dead.append(ws)
        if dead:
            async with self._lock:
                for ws in dead:
                    self._connections.get(doc_id, set()).discard(ws)


broadcaster = StatusBroadcaster()
