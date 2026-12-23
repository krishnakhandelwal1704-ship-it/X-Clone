import type { Server } from "socket.io";

export function registerSocketHandlers(io: Server) {
  io.on("connection", (socket) => {
    const userId = socket.handshake.auth?.userId;
    if (typeof userId === "string" && userId.length > 0) {
      socket.join(`user:${userId}`);
    }

    socket.on("join:timeline", () => {
      socket.join("timeline:global");
    });
  });
}
