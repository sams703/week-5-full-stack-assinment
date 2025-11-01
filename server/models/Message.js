const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  room: { type: String, default: 'global' },
  senderId: String,
  senderName: String,
  toUserId: String,
  text: String,
  attachments: [{ filename: String, url: String, mimeType: String }],
  readBy: [String],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Message', messageSchema);
