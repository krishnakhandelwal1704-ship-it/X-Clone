import "dotenv/config";
import http from "node:http";
import next from "next";
import { Server } from "socket.io";
import { registerSocketHandlers } from "./socket";
import { startBackgroundWorker } from "./worker";

const dev = process.env.NODE_ENV !== "production";
const port = Number(process.env.PORT || 3000);

async function main() {
  const app = next({ dev });
  const handle = app.getRequestHandler();
  await app.prepare();

  const server = http.createServer((req, res) => {
    handle(req, res);
  });

  const io = new Server(server, {
    path: "/api/socketio",
    cors: { origin: "*" },
  });
  registerSocketHandlers(io);

  const stopWorker = startBackgroundWorker();

  const shutdown = () => {
    stopWorker();
    server.close(() => process.exit(0));
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);

  server.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
