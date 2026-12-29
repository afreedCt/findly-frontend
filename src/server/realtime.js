import { io } from "socket.io-client";
import SERVER_URL from "./server";

let socket;
let activeToken;

export function getRealtimeSocket() {
  const token = sessionStorage.getItem("token");
  if (!token) return null;
  if (socket && activeToken !== token) {
    socket.disconnect();
    socket = undefined;
  }
  if (!socket) {
    activeToken = token;
    socket = io(SERVER_URL, {
      autoConnect: false,
      auth: { token },
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 500,
      reconnectionDelayMax: 5000,
      timeout: 10000,
    });
  }
  if (!socket.connected && !socket.active) socket.connect();
  return socket;
}

export function disconnectRealtimeSocket() {
  socket?.disconnect();
  socket = undefined;
  activeToken = undefined;
}
