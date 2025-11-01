import React, { useEffect, useState } from 'react';
import useSocket from '../hooks/useSocket';
import axios from 'axios';

export default function Chat({ token, username }) {
  const { socket, onlineUsers } = useSocket({ token, username });
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const room = 'global';

  useEffect(() => {
    const onNew = (e) => setMessages(m => [...m, e.detail]);
    window.addEventListener('message:new', onNew);
    return () => window.removeEventListener('message:new', onNew);
  }, []);

  useEffect(() => {
    axios.get((import.meta.env.VITE_SERVER_URL || 'http://localhost:5000') + `/api/messages?room=${room}&limit=50`)
      .then(r => setMessages(r.data))
      .catch(console.error);
    if (socket) socket.emit('join:room', room);
    return () => { if (socket) socket.emit('leave:room', room); };
  }, [socket]);

  const send = () => {
    if (!text.trim()) return;
    const tempId = `t-${Date.now()}`;
    socket.emit('message:send', { roomId: room, text, tempId }, (ack) => {
      if (ack?.success) {
        console.log('delivered id', ack.id);
      }
    });
    setText('');
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Room: {room}</h2>
      <div style={{ height: 400, overflow: 'auto', border: '1px solid #ccc', padding: 10 }}>
        {messages.map(m => (
          <div key={m._id || m.tempId} style={{ marginBottom: 8 }}>
            <strong>{m.senderName}:</strong> {m.text}
            <div style={{ fontSize: 12 }}>{new Date(m.createdAt).toLocaleTimeString()}</div>
            <div style={{ fontSize: 11 }}>{m.readBy?.length ? `Read by ${m.readBy.length}` : ''}</div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 10 }}>
        <input value={text} onChange={(e) => {
          setText(e.target.value);
          if (socket) socket.emit('typing', { roomId: room });
        }} placeholder="Type a message" style={{ width: '70%' }} />
        <button onClick={send} style={{ marginLeft: 8 }}>Send</button>
      </div>

      <div style={{ marginTop: 12 }}>
        <h4>Online</h4>
        <ul>{onlineUsers.map(u => <li key={u.id}>{u.username}</li>)}</ul>
      </div>
    </div>
  );
}
