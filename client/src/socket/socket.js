import { io } from "socket.io-client";

let socket;
export function initSocket({ token, username }) {
  socket = io(import.meta.env.VITE_SERVER_URL || 'http://localhost:5000', {
    auth: { token, username },
  });
  return socket;
}

export function getSocket() { return socket; }
