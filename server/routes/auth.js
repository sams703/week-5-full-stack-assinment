const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();

router.post('/login', (req,res) => {
  const { username } = req.body;
  if (!username) return res.status(400).json({ error: 'username required' });
  const token = jwt.sign({ id: username, username }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: username, username }});
});

module.exports = router;
