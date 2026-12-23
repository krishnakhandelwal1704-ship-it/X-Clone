"use client";

import { io, type Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getRealtimeSocket(): Socket | null {
  if (typeof window === "undefined") return null;
  if (socket) return socket;

  const url = process.env.NEXT_PUBLIC_SOCKET_URL || window.location.origin;
  socket = io(url, {
    path: "/api/socketio",
    autoConnect: true,
    reconnectionAttempts: 3,
    transports: ["websocket", "polling"],
  });
  return socket;
}
