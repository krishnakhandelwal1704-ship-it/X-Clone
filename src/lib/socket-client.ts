"use client";

import { io, type Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getSocket(userId?: string): Socket {
  if (!socket) {
    socket = io({
      path: "/api/socketio",
      auth: userId ? { userId } : undefined,
      autoConnect: false,
    });
  }
  if (userId) {
    socket.auth = { userId };
  }
  if (!socket.connected) {
    socket.connect();
  }
  return socket;
}
