import { io } from "socket.io-client";

const role = location.pathname.startsWith("/host") ? "host" : location.pathname.startsWith("/display") ? "display" : "team";

export const socket = io("/", {
  query: { role },
  transports: ["websocket", "polling"]
});
