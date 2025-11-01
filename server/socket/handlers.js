const Message = require('../models/Message');
const { getIO } = require('./index');

const onlineUsers = new Map();

function handleSocket(io, socket) {
  const user = socket.user || { id: socket.id, username: 'Guest' };

  onlineUsers.set(socket.id, user);
  io.emit('users:online', Array.from(onlineUsers.values()));

  socket.on('join:room', (roomId) => {
    socket.join(roomId);
    socket.to(roomId).emit('room:notification', { text: `${user.username} joined`, room: roomId });
  });

  socket.on('leave:room', (roomId) => {
    socket.leave(roomId);
    socket.to(roomId).emit('room:notification', { text: `${user.username} left`, room: roomId });
  });

  socket.on('message:send', async (payload, ack) => {
    try {
      const msg = new Message({
        room: payload.roomId || 'global',
        senderId: user.id,
        senderName: user.username,
        text: payload.text,
        toUserId: payload.toUserId || null,
        attachments: payload.attachments || [],
        readBy: payload.toUserId ? [] : [user.id]
      });
      await msg.save();

      if (payload.roomId) {
        io.to(payload.roomId).emit('message:new', msg);
      } else if (payload.toUserId) {
        io.emit('message:new', msg);
      } else {
        io.emit('message:new', msg);
      }

      if (ack) ack({ success: true, id: msg._id });
    } catch (err) {
      console.error(err);
      if (ack) ack({ success: false, error: err.message });
    }
  });

  socket.on('typing', ({ roomId, toUserId }) => {
    if (roomId) socket.to(roomId).emit('typing', { user: user, roomId });
    else if (toUserId) socket.emit('typing', { user, toUserId });
  });

  socket.on('message:read', async ({ messageId }) => {
    const msg = await Message.findById(messageId);
    if (!msg) return;
    if (!msg.readBy.includes(user.id)) {
      msg.readBy.push(user.id);
      await msg.save();
      io.emit('message:read', { messageId, userId: user.id });
    }
  });

  socket.on('disconnect', () => {
    onlineUsers.delete(socket.id);
    io.emit('users:online', Array.from(onlineUsers.values()));
    console.log('user disconnected', user?.username);
  });
}

module.exports = { handleSocket };
