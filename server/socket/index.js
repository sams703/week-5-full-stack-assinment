const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { handleSocket } = require('./handlers');

let io;
function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: { origin: process.env.FRONTEND_URL, methods: ['GET','POST'] },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (token) {
      try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        socket.user = payload;
      } catch (err) {
        socket.user = { id: socket.id, username: socket.handshake.auth?.username ?? 'Guest' };
      }
    } else {
      socket.user = { id: socket.id, username: socket.handshake.auth?.username ?? 'Guest' };
    }
    next();
  });

  io.on('connection', (socket) => {
    console.log('user connected', socket.user?.username || socket.id);
    handleSocket(io, socket);
  });
}

module.exports = { initSocket, getIO: () => io };
