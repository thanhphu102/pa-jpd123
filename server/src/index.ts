import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { getLanUrl } from "./game/gameState";
import { registerHostEvents } from "./sockets/hostEvents";
import { registerTeamEvents } from "./sockets/teamEvents";
import { emitStateToSocket } from "./sockets/broadcast";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT ?? 3000);
const clientDist = path.resolve(__dirname, "../../client/dist");
const app = express();
const server = createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const lanUrl = process.env.PUBLIC_URL ?? getLanUrl(port);

app.get("/health", (_req, res) => res.json({ ok: true }));
app.use(express.static(clientDist));
app.get(["/", "/host", "/display", "/team"], (_req, res) => {
  res.sendFile(path.join(clientDist, "index.html"));
});

io.on("connection", (socket) => {
  socket.data.role = socket.handshake.query.role;
  emitStateToSocket(socket, lanUrl);
  registerHostEvents(io, socket, lanUrl);
  registerTeamEvents(io, socket, lanUrl);
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Vocabulary Hunt server: ${lanUrl}`);
  console.log(`Host: ${lanUrl}/host`);
  console.log(`Display: ${lanUrl}/display`);
  console.log(`Team: ${lanUrl}/team`);
});
