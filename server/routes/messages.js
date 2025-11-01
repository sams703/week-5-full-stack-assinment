const express = require('express');
const router = express.Router();
const Message = require('../models/Message');

router.get('/', async (req, res) => {
  const room = req.query.room || 'global';
  const limit = parseInt(req.query.limit) || 20;
  const skip = parseInt(req.query.skip) || 0;
  const msgs = await Message.find({ room }).sort({ createdAt: -1 }).skip(skip).limit(limit);
  res.json(msgs.reverse());
});

module.exports = router;
